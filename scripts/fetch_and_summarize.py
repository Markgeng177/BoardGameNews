#!/usr/bin/env python3
"""Fetch board game RSS feeds, filter, summarize in Thai via Gemini API, and update dashboard data."""

from __future__ import annotations

import argparse
import base64
import email.utils
import hashlib
import html
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from config import (
    BATCH_SIZE,
    CATEGORIES,
    DASHBOARD_URL,
    DATA_DIR,
    DOCS_DATA_DIR,
    DOCS_NEWS_FILE,
    EDITORIAL_SYSTEM_PROMPT,
    GEMINI_MODEL,
    HIGH_SIGNAL_KEYWORDS,
    HTTP_TIMEOUT,
    MAX_ITEMS_PER_SOURCE,
    MAX_NEW_PER_RUN,
    MAX_STORED_ARTICLES,
    NEWS_FILE,
    NOTIFY_MIN_SCORE,
    RAW_QUEUE_FILE,
    SEEN_FILE,
    SKIP_TITLE_PATTERNS,
    SOURCES_FILE,
    USER_AGENT,
)

TAG_RE = re.compile(r"<[^>]+>")
WS_RE = re.compile(r"\s+")
SKIP_REGEXES = [re.compile(p, re.IGNORECASE) for p in SKIP_TITLE_PATTERNS]


def clean_html(raw: str | None, max_chars: int = 1800) -> str:
    if not raw:
        return ""
    text = html.unescape(raw)
    text = TAG_RE.sub(" ", text)
    text = html.unescape(text)
    text = WS_RE.sub(" ", text).strip()
    if len(text) > max_chars:
        text = text[:max_chars].rsplit(" ", 1)[0] + "..."
    return text


def make_id(url: str) -> str:
    return hashlib.sha256(url.strip().encode("utf-8")).hexdigest()[:12]


def parse_date(raw: str | None) -> str:
    now_iso = datetime.now(timezone.utc).isoformat()
    if not raw:
        return now_iso
    raw = raw.strip()
    # Try ISO 8601 (Atom)
    try:
        dt = datetime.fromisoformat(raw.replace("Z", "+00:00"))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc).isoformat()
    except ValueError:
        pass
    # Try RFC 2822 (RSS)
    try:
        dt = email.utils.parsedate_to_datetime(raw)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc).isoformat()
    except (TypeError, ValueError):
        return now_iso


def local_tag(tag: str) -> str:
    return tag.rsplit("}", 1)[-1].lower()


IMG_SRC_RX = re.compile(r'<img[^>]+src=["\'](https?://[^"\']+)["\']', re.IGNORECASE)
OG_IMAGE_RX = re.compile(
    r'<meta[^>]+(?:property|name)=["\'](?:og:image|twitter:image)["\'][^>]+content=["\'](https?://[^"\']+)["\']|'
    r'<meta[^>]+content=["\'](https?://[^"\']+)["\'][^>]+(?:property|name)=["\'](?:og:image|twitter:image)["\']',
    re.IGNORECASE,
)
BAD_IMG_PATTERNS = (
    "pixel", "1x1", "gravatar", "emoji", "favicon", "sprite", "doubleclick",
    "scorecardresearch", "ads.", "/ads/", "avatar", "logo-small", ".svg", "data:image",
)


def is_valid_image_url(url: str) -> bool:
    u = (url or "").strip()
    if not u.startswith(("http://", "https://")):
        return False
    low = u.lower()
    return not any(bad in low for bad in BAD_IMG_PATTERNS)


def dedupe_images(urls: list[str], limit: int = 6) -> list[str]:
    out: list[str] = []
    seen_u: set[str] = set()
    for raw in urls:
        u = html.unescape((raw or "").strip())
        if not is_valid_image_url(u) or u in seen_u:
            continue
        seen_u.add(u)
        out.append(u)
        if len(out) >= limit:
            break
    return out


def extract_images_from_html(html_text: str, limit: int = 6) -> list[str]:
    if not html_text:
        return []
    found = IMG_SRC_RX.findall(html_text)
    return dedupe_images(found, limit=limit)


def fetch_page_images(url: str, limit: int = 6) -> list[str]:
    if not url or not url.startswith("http"):
        return []
    try:
        req = urllib.request.Request(
            url,
            headers={"User-Agent": USER_AGENT, "Accept": "text/html,*/*;q=0.8"},
        )
        with urllib.request.urlopen(req, timeout=8) as resp:
            head_bytes = resp.read(160000)
        text = head_bytes.decode("utf-8", errors="ignore")
        found: list[str] = []
        for m in OG_IMAGE_RX.finditer(text):
            u = (m.group(1) or m.group(2) or "").strip()
            if u:
                found.append(u)
        found.extend(IMG_SRC_RX.findall(text))
        return dedupe_images(found, limit=limit)
    except Exception:  # noqa: BLE001
        return []


def fetch_url(url: str) -> bytes:
    header_profiles = [
        {
            "User-Agent": USER_AGENT,
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
        },
        {
            "User-Agent": (
                "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
                "AppleWebKit/537.36 (KHTML, like Gecko) BoardGameNewsIntel/1.0"
            ),
            "Accept": "application/rss+xml, application/atom+xml, application/xml, text/xml, */*",
        },
    ]
    last_exc: Exception | None = None
    for idx, headers in enumerate(header_profiles):
        req = urllib.request.Request(url, headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=HTTP_TIMEOUT) as resp:
                return resp.read()
        except urllib.error.HTTPError as exc:
            last_exc = exc
            if exc.code in (403, 406, 415) and idx < len(header_profiles) - 1:
                continue
            raise
    if last_exc is not None:
        raise last_exc
    raise RuntimeError(f"Failed to fetch {url}")


REDDIT_OAUTH_UA = "python:boardgamenews-intel:v1.0 (by /u/Markgeng177)"


def get_reddit_oauth_token() -> str | None:
    client_id = os.environ.get("REDDIT_CLIENT_ID", "").strip()
    client_secret = os.environ.get("REDDIT_CLIENT_SECRET", "").strip()
    if not client_id or not client_secret:
        return None
    auth = base64.b64encode(f"{client_id}:{client_secret}".encode("utf-8")).decode("ascii")
    data = urllib.parse.urlencode({"grant_type": "client_credentials"}).encode("utf-8")
    req = urllib.request.Request(
        "https://www.reddit.com/api/v1/access_token",
        data=data,
        headers={
            "Authorization": f"Basic {auth}",
            "User-Agent": REDDIT_OAUTH_UA,
            "Content-Type": "application/x-www-form-urlencoded",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=HTTP_TIMEOUT) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
    return payload.get("access_token")


def reddit_api_get(url: str, token: str) -> Any:
    req = urllib.request.Request(
        url,
        headers={
            "Authorization": f"Bearer {token}",
            "User-Agent": REDDIT_OAUTH_UA,
            "Accept": "application/json",
        },
    )
    with urllib.request.urlopen(req, timeout=HTTP_TIMEOUT) as resp:
        return json.loads(resp.read().decode("utf-8"))


def fetch_reddit_top_comments(post_id: str, token: str, limit: int = 4) -> list[str]:
    try:
        url = f"https://oauth.reddit.com/r/boardgames/comments/{post_id}?sort=top&limit=8&depth=1"
        data = reddit_api_get(url, token)
        if not isinstance(data, list) or len(data) < 2:
            return []
        children = data[1].get("data", {}).get("children", [])
        comments: list[str] = []
        for ch in children:
            if ch.get("kind") != "t1":
                continue
            cdata = ch.get("data", {})
            author = cdata.get("author", "")
            body = clean_html(cdata.get("body", ""), 260)
            if not body or author in ("AutoModerator", "[deleted]") or body in ("[removed]", "[deleted]"):
                continue
            cscore = cdata.get("score", 0)
            comments.append(f"({cscore}↑) {body}")
            if len(comments) >= limit:
                break
        return comments
    except Exception:  # noqa: BLE001
        return []


def fetch_reddit_oauth_source(source: dict[str, Any], seen: dict[str, str]) -> list[dict[str, Any]]:
    token = get_reddit_oauth_token()
    if not token:
        print(f"  [SKIP] {source['name']}: REDDIT_CLIENT_ID or REDDIT_CLIENT_SECRET not set")
        return []

    base_url = source["url"].rstrip("/")
    endpoints = [
        ("hot", f"{base_url}/hot?limit=20"),
        ("top", f"{base_url}/top?t=day&limit=20"),
        ("controversial", f"{base_url}/controversial?t=day&limit=15"),
    ]
    posts_by_id: dict[str, tuple[dict[str, Any], set[str]]] = {}
    for feed_kind, url in endpoints:
        try:
            payload = reddit_api_get(url, token)
            for child in payload.get("data", {}).get("children", []):
                if child.get("kind") != "t3":
                    continue
                p = child.get("data", {})
                pid = p.get("id")
                if not pid or p.get("stickied"):
                    continue
                if pid not in posts_by_id:
                    posts_by_id[pid] = (p, {feed_kind})
                else:
                    posts_by_id[pid][1].add(feed_kind)
        except Exception as exc:  # noqa: BLE001
            print(f"  [WARN] Reddit {feed_kind} failed: {exc}", file=sys.stderr)

    qualified: list[tuple[float, dict[str, Any], set[str]]] = []
    for p, kinds in posts_by_id.values():
        title = clean_html(p.get("title"), 300)
        if not title or should_skip(title):
            continue
        score = int(p.get("score") or 0)
        comments = int(p.get("num_comments") or 0)
        ratio = float(p.get("upvote_ratio") or 1.0)
        is_drama = (ratio <= 0.78 and comments >= 20) or ("controversial" in kinds and comments >= 25)
        is_hot_discussion = comments >= 35 or score >= 150
        if not (is_drama or is_hot_discussion):
            continue
        rank = comments * 2 + score * 0.3 + (80 if is_drama else 0)
        qualified.append((rank, p, kinds))

    qualified.sort(key=lambda x: x[0], reverse=True)
    items: list[dict[str, Any]] = []
    comments_fetched = 0
    for _, p, kinds in qualified[:MAX_ITEMS_PER_SOURCE]:
        permalink = p.get("permalink") or ""
        link = f"https://www.reddit.com{permalink}" if permalink else (p.get("url") or "")
        if not link:
            continue
        item_id = make_id(link)
        title = clean_html(p.get("title"), 300)
        selftext = p.get("selftext") or ""
        if selftext in ("[removed]", "[deleted]"):
            selftext = ""
        score = int(p.get("score") or 0)
        comments = int(p.get("num_comments") or 0)
        ratio = float(p.get("upvote_ratio") or 1.0)
        is_drama = (ratio <= 0.78 and comments >= 20) or ("controversial" in kinds and comments >= 25)
        flair = p.get("link_flair_text") or ""
        created_utc = p.get("created_utc")
        pub_iso = (
            datetime.fromtimestamp(float(created_utc), tz=timezone.utc).isoformat()
            if created_utc
            else datetime.now(timezone.utc).isoformat()
        )

        header_parts = [f"Reddit Score: {score}", f"Comments: {comments}", f"Upvote Ratio: {int(ratio * 100)}%"]
        if flair:
            header_parts.append(f"Flair: {flair}")
        if is_drama:
            header_parts.append("DRAMA SIGNAL")
        snippet_parts = [f"[{', '.join(header_parts)}]"]
        body_clean = clean_html(selftext, 900)
        if body_clean:
            snippet_parts.append(body_clean)

        if item_id not in seen and comments_fetched < 6 and p.get("id"):
            top_comments = fetch_reddit_top_comments(p["id"], token)
            comments_fetched += 1
            if top_comments:
                snippet_parts.append("Top Comments: " + " | ".join(top_comments))

        items.append(
            {
                "id": item_id,
                "original_title": title,
                "url": link.strip(),
                "source_id": source["id"],
                "source_name": source["name"],
                "source_type": source.get("type", "community"),
                "source_priority": int(source.get("priority", 10)),
                "published_at": pub_iso,
                "content_snippet": " ".join(snippet_parts)[:1800],
            }
        )
    return items


def parse_pullpush_json(raw_bytes: bytes, source: dict[str, Any]) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    try:
        payload = json.loads(raw_bytes.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
        print(f"  [WARN] JSON parse failed for {source['name']}: {exc}", file=sys.stderr)
        return items

    for post in payload.get("data", []):
        title = clean_html(post.get("title"), 300)
        permalink = post.get("permalink") or ""
        link = f"https://www.reddit.com{permalink}" if permalink else (post.get("url") or "")
        selftext = post.get("selftext") or ""
        if selftext in ("[removed]", "[deleted]"):
            selftext = ""
        created_utc = post.get("created_utc")
        pub_iso = (
            datetime.fromtimestamp(float(created_utc), tz=timezone.utc).isoformat()
            if created_utc
            else datetime.now(timezone.utc).isoformat()
        )
        score = post.get("score", 0)
        num_comments = post.get("num_comments", 0)
        snippet = clean_html(selftext, 1600)
        if snippet:
            snippet = f"[Reddit Score: {score}, Comments: {num_comments}] {snippet}"
        else:
            snippet = f"[Reddit Score: {score}, Comments: {num_comments}] {title}"
        if title and link:
            items.append(
                {
                    "id": make_id(link),
                    "original_title": title,
                    "url": link.strip(),
                    "source_id": source["id"],
                    "source_name": source["name"],
                    "source_type": source.get("type", "community"),
                    "source_priority": int(source.get("priority", 8)),
                    "published_at": pub_iso,
                    "content_snippet": snippet,
                }
            )
        if len(items) >= MAX_ITEMS_PER_SOURCE:
            break
    return items


def parse_feed(xml_bytes: bytes, source: dict[str, Any]) -> list[dict[str, Any]]:
    if source.get("format") == "pullpush_json":
        return parse_pullpush_json(xml_bytes, source)
    items: list[dict[str, Any]] = []
    try:
        root = ET.fromstring(xml_bytes)
    except ET.ParseError as exc:
        print(f"  [WARN] XML parse failed for {source['name']}: {exc}", file=sys.stderr)
        return items

    root_name = local_tag(root.tag)

    # Atom feed (e.g., Reddit)
    if root_name == "feed":
        for entry in root:
            if local_tag(entry.tag) != "entry":
                continue
            title = ""
            link = ""
            content = ""
            published = ""
            raw_images: list[str] = []
            for child in entry:
                cname = local_tag(child.tag)
                if cname == "title" and child.text:
                    title = clean_html(child.text, 300)
                elif cname == "link":
                    href = child.attrib.get("href", "")
                    rel = child.attrib.get("rel", "alternate")
                    if href and (not link or rel == "alternate"):
                        link = href
                elif cname in ("content", "summary") and child.text:
                    if len(child.text) > len(content):
                        content = child.text
                elif cname == "group":
                    for sub in child:
                        sub_name = local_tag(sub.tag)
                        if sub_name == "description" and sub.text and len(sub.text) > len(content):
                            content = sub.text
                        elif sub_name in ("thumbnail", "content") and sub.attrib.get("url"):
                            raw_images.append(sub.attrib.get("url", "").strip())
                elif cname in ("thumbnail", "content") and child.attrib.get("url"):
                    raw_images.append(child.attrib.get("url", "").strip())
                elif cname in ("published", "updated") and child.text and not published:
                    published = child.text
            raw_images.extend(extract_images_from_html(content))
            image_urls = dedupe_images(raw_images, limit=6)
            if title and link:
                items.append(
                    {
                        "id": make_id(link),
                        "original_title": title,
                        "url": link.strip(),
                        "source_id": source["id"],
                        "source_name": source["name"],
                        "source_type": source.get("type", "news"),
                        "source_priority": int(source.get("priority", 5)),
                        "published_at": parse_date(published),
                        "content_snippet": clean_html(content, 1800),
                        "image_url": image_urls[0] if image_urls else "",
                        "image_urls": image_urls,
                    }
                )
            if len(items) >= MAX_ITEMS_PER_SOURCE:
                break
        return items

    # RSS 2.0 / RDF
    channel = None
    for child in root:
        if local_tag(child.tag) == "channel":
            channel = child
            break
    container = channel if channel is not None else root

    for elem in container:
        if local_tag(elem.tag) != "item":
            continue
        title = ""
        link = ""
        description = ""
        encoded = ""
        pub_date = ""
        raw_images: list[str] = []
        for child in elem:
            cname = local_tag(child.tag)
            if cname == "title" and child.text:
                title = clean_html(child.text, 300)
            elif cname == "link" and child.text:
                link = child.text.strip()
            elif cname == "description" and child.text:
                description = child.text
            elif cname == "encoded" and child.text:
                encoded = child.text
            elif cname in ("pubdate", "date", "published") and child.text:
                pub_date = child.text
            elif cname in ("thumbnail", "content", "enclosure"):
                u = child.attrib.get("url", "").strip()
                t = child.attrib.get("type", "").lower()
                if u and (not t or t.startswith("image/") or cname == "thumbnail"):
                    raw_images.append(u)
        body = encoded if len(encoded) > len(description) else description
        raw_images.extend(extract_images_from_html(body))
        image_urls = dedupe_images(raw_images, limit=6)
        if title and link:
            items.append(
                {
                    "id": make_id(link),
                    "original_title": title,
                    "url": link,
                    "source_id": source["id"],
                    "source_name": source["name"],
                    "source_type": source.get("type", "news"),
                    "source_priority": int(source.get("priority", 5)),
                    "published_at": parse_date(pub_date),
                    "content_snippet": clean_html(body, 1800),
                    "image_url": image_urls[0] if image_urls else "",
                    "image_urls": image_urls,
                }
            )
        if len(items) >= MAX_ITEMS_PER_SOURCE:
            break

    return items


def should_skip(title: str) -> bool:
    for rx in SKIP_REGEXES:
        if rx.search(title):
            return True
    return False


def pre_rank_score(item: dict[str, Any]) -> int:
    score = item.get("source_priority", 5) * 2
    haystack = f"{item['original_title']} {item['content_snippet'][:400]}".lower()
    for kw in HIGH_SIGNAL_KEYWORDS:
        if kw in haystack:
            score += 3
    if "DRAMA SIGNAL" in item.get("content_snippet", ""):
        score += 12
    if len(item.get("content_snippet", "")) >= 300:
        score += 2
    return score


def load_json(path: Path, default: Any) -> Any:
    if not path.exists():
        return default
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError):
        return default


def save_json(path: Path, data: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def call_gemini_batch(batch: list[dict[str, Any]], api_key: str) -> list[dict[str, Any]]:
    payload_items = [
        {
            "id": item["id"],
            "source": item["source_name"],
            "title": item["original_title"],
            "content": item["content_snippet"] or item["original_title"],
        }
        for item in batch
    ]
    user_prompt = (
        "วิเคราะห์และสรุปบทความวงการบอร์ดเกมต่อไปนี้เป็น JSON Array ตามโครงสร้างที่กำหนด:\n\n"
        + json.dumps(payload_items, ensure_ascii=False, indent=2)
    )

    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{GEMINI_MODEL}:generateContent?key={api_key}"
    )
    body = {
        "systemInstruction": {"parts": [{"text": EDITORIAL_SYSTEM_PROMPT}]},
        "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
        "generationConfig": {
            "temperature": 0.3,
            "responseMimeType": "application/json",
        },
    }

    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    for attempt in range(1, 4):
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                result = json.loads(resp.read().decode("utf-8"))
            text = result["candidates"][0]["content"]["parts"][0]["text"].strip()
            if text.startswith("```"):
                text = re.sub(r"^```(?:json)?\s*|\s*```$", "", text, flags=re.IGNORECASE).strip()
            parsed = json.loads(text)
            if isinstance(parsed, dict) and "items" in parsed:
                parsed = parsed["items"]
            if isinstance(parsed, list):
                return parsed
            raise ValueError("Gemini did not return a JSON array")
        except (urllib.error.HTTPError, urllib.error.URLError, KeyError, ValueError, json.JSONDecodeError) as exc:
            print(f"  [WARN] Gemini batch attempt {attempt}/3 failed: {exc}", file=sys.stderr)
            if attempt < 3:
                time.sleep(5 * attempt)
    return []


def normalize_category(cat: str | None) -> str:
    if not cat:
        return "Design & Culture"
    for valid in CATEGORIES:
        if valid.lower() in cat.lower():
            return valid
    return "Design & Culture"


def merge_ai_results(
    raw_items: list[dict[str, Any]], ai_items: list[dict[str, Any]]
) -> list[dict[str, Any]]:
    by_id = {str(a.get("id", "")): a for a in ai_items if isinstance(a, dict)}
    merged: list[dict[str, Any]] = []
    fetched_at = datetime.now(timezone.utc).isoformat()

    for raw in raw_items:
        ai = by_id.get(raw["id"])
        if not ai:
            continue
        score = ai.get("score", 6)
        try:
            score = max(1, min(10, int(score)))
        except (TypeError, ValueError):
            score = 6

        bullets = ai.get("summary_bullets") or []
        if not isinstance(bullets, list):
            bullets = [str(bullets)]
        talking = ai.get("talking_points") or []
        if not isinstance(talking, list):
            talking = [str(talking)]
        tags = ai.get("tags") or []
        if not isinstance(tags, list):
            tags = []

        image_urls = list(raw.get("image_urls") or [])
        if raw.get("image_url") and raw["image_url"] not in image_urls:
            image_urls.insert(0, raw["image_url"])
        if score >= 7 and len(image_urls) < 2:
            image_urls = dedupe_images(image_urls + fetch_page_images(raw["url"], limit=6), limit=6)
        image_url = image_urls[0] if image_urls else ""

        merged.append(
            {
                "id": raw["id"],
                "title_th": str(ai.get("title_th") or raw["original_title"]).strip(),
                "original_title": raw["original_title"],
                "category": normalize_category(ai.get("category")),
                "score": score,
                "score_reason": str(ai.get("score_reason") or "").strip(),
                "summary_bullets": [str(b).strip() for b in bullets if str(b).strip()],
                "talking_points": [str(t).strip() for t in talking if str(t).strip()],
                "tags": [str(t).strip() for t in tags[:4] if str(t).strip()],
                "source_id": raw["source_id"],
                "source_name": raw["source_name"],
                "url": raw["url"],
                "image_url": image_url,
                "image_urls": image_urls,
                "published_at": raw["published_at"],
                "fetched_at": fetched_at,
            }
        )
    return merged


def build_line_message(hot_articles: list[dict[str, Any]], min_score: int) -> str:
    sorted_items = sorted(
        hot_articles,
        key=lambda a: (a.get("score", 0), a.get("published_at", "")),
        reverse=True,
    )
    shown = sorted_items[:8]
    lines = [f"🔥 ข่าวบอร์ดเกมเด็ด Score >= {min_score} (พบ {len(sorted_items)} เรื่อง)", ""]
    for idx, art in enumerate(shown, start=1):
        lines.append(f"{idx}. [{art.get('score', 0)}/10 · {art.get('category', '')}] {art.get('title_th', '')}")
        reason = art.get("score_reason", "")
        if reason:
            lines.append(f"   {reason}")
        if art.get("url"):
            lines.append(f"   {art['url']}")
        lines.append("")

    remaining = len(sorted_items) - len(shown)
    if remaining > 0:
        lines.append(f"...และอีก {remaining} เรื่อง ดูทั้งหมดได้ที่ Dashboard")
        lines.append("")

    lines.append(f"📊 เปิด Dashboard: {DASHBOARD_URL}")
    text = "\n".join(lines).strip()
    if len(text) > 4900:
        text = text[:4897] + "..."
    return text


def send_line_notification(
    articles: list[dict[str, Any]],
    min_score: int = NOTIFY_MIN_SCORE,
    force_message: str | None = None,
) -> bool:
    token = os.environ.get("LINE_CHANNEL_ACCESS_TOKEN", "").strip()
    user_id = os.environ.get("LINE_USER_ID", "").strip()
    if not token or not user_id:
        print("LINE notification skipped (LINE_CHANNEL_ACCESS_TOKEN or LINE_USER_ID not set).")
        return False

    if force_message is not None:
        text = force_message
    else:
        hot = [a for a in articles if int(a.get("score", 0)) >= min_score]
        if not hot:
            print(f"LINE notification skipped (no new articles with score >= {min_score}).")
            return False
        text = build_line_message(hot, min_score)

    body = {
        "to": user_id,
        "messages": [{"type": "text", "text": text}],
    }
    req = urllib.request.Request(
        "https://api.line.me/v2/bot/message/push",
        data=json.dumps(body).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {token}",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            print(f"LINE notification sent (HTTP {resp.status}).")
            return True
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="replace")[:300]
        print(f"  [WARN] LINE push failed (HTTP {exc.code}): {err_body}", file=sys.stderr)
    except Exception as exc:  # noqa: BLE001
        print(f"  [WARN] LINE push failed: {exc}", file=sys.stderr)
    return False


def main() -> int:
    parser = argparse.ArgumentParser(description="Board Game News Intelligence pipeline")
    parser.add_argument("--raw-only", action="store_true", help="Fetch and save raw queue without calling Gemini API")
    parser.add_argument("--limit", type=int, default=MAX_NEW_PER_RUN, help="Max new articles to process per run")
    parser.add_argument("--test-line", action="store_true", help="Send a test LINE push message and exit")
    args = parser.parse_args()

    if args.test_line:
        ok = send_line_notification(
            [],
            force_message=(
                "✅ ทดสอบการแจ้งเตือน Board Game News Intelligence สำเร็จ!\n"
                f"ระบบจะส่งสรุปเมื่อมีข่าวใหม่ Score >= {NOTIFY_MIN_SCORE}\n\n"
                f"📊 Dashboard: {DASHBOARD_URL}"
            ),
        )
        return 0 if ok else 1

    sources_cfg = load_json(SOURCES_FILE, {"sources": []})
    sources = [s for s in sources_cfg.get("sources", []) if s.get("enabled", True)]

    seen: dict[str, str] = load_json(SEEN_FILE, {})
    existing_payload = load_json(NEWS_FILE, {"updated_at": None, "articles": []})
    existing_articles: list[dict[str, Any]] = existing_payload.get("articles", [])

    print(f"Fetching {len(sources)} RSS sources...")
    candidates: list[dict[str, Any]] = []
    batch_seen_ids: set[str] = set()

    for src in sources:
        try:
            if src.get("format") == "reddit_oauth":
                parsed = fetch_reddit_oauth_source(src, seen)
            else:
                xml_bytes = fetch_url(src["url"])
                parsed = parse_feed(xml_bytes, src)
            new_count = 0
            for item in parsed:
                if item["id"] in seen or item["id"] in batch_seen_ids:
                    continue
                if should_skip(item["original_title"]):
                    continue
                batch_seen_ids.add(item["id"])
                candidates.append(item)
                new_count += 1
            print(f"  [OK] {src['name']}: {len(parsed)} fetched, {new_count} new")
        except Exception as exc:  # noqa: BLE001
            print(f"  [ERR] {src['name']}: {exc}", file=sys.stderr)

    if not candidates:
        print("No new articles found.")
        return 0

    candidates.sort(key=lambda x: (pre_rank_score(x), x["published_at"]), reverse=True)
    selected = candidates[: args.limit]
    print(f"Selected top {len(selected)} of {len(candidates)} new candidates.")

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if args.raw_only or not api_key:
        save_json(
            RAW_QUEUE_FILE,
            {
                "generated_at": datetime.now(timezone.utc).isoformat(),
                "count": len(selected),
                "items": selected,
            },
        )
        mode_note = "--raw-only enabled" if args.raw_only else "GEMINI_API_KEY not set"
        print(f"Saved {len(selected)} raw candidates to {RAW_QUEUE_FILE} ({mode_note}).")
        return 0

    summarized: list[dict[str, Any]] = []
    for i in range(0, len(selected), BATCH_SIZE):
        batch = selected[i : i + BATCH_SIZE]
        print(f"Summarizing batch {i // BATCH_SIZE + 1} ({len(batch)} items) via {GEMINI_MODEL}...")
        ai_results = call_gemini_batch(batch, api_key)
        merged = merge_ai_results(batch, ai_results)
        summarized.extend(merged)
        if i + BATCH_SIZE < len(selected):
            time.sleep(2)

    if not summarized:
        print(
            "No articles were summarized (likely temporary Gemini outage). "
            "Keeping existing data unchanged so next run retries automatically.",
            file=sys.stderr,
        )
        return 0

    now_iso = datetime.now(timezone.utc).isoformat()
    for art in summarized:
        seen[art["id"]] = now_iso

    # Merge with existing articles, dedupe by id, sort newest/highest
    by_id: dict[str, dict[str, Any]] = {a["id"]: a for a in existing_articles}
    for art in summarized:
        by_id[art["id"]] = art

    all_articles = sorted(
        by_id.values(),
        key=lambda a: (a.get("published_at", ""), a.get("score", 0)),
        reverse=True,
    )[:MAX_STORED_ARTICLES]

    payload = {
        "updated_at": now_iso,
        "total_sources": len(sources),
        "articles": all_articles,
    }

    save_json(SEEN_FILE, seen)
    save_json(NEWS_FILE, payload)
    save_json(DOCS_NEWS_FILE, payload)
    print(f"Updated {NEWS_FILE} and {DOCS_NEWS_FILE} (+{len(summarized)} new, {len(all_articles)} total).")
    send_line_notification(summarized, min_score=NOTIFY_MIN_SCORE)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
