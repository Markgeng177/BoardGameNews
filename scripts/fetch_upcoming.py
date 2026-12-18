#!/usr/bin/env python3
"""Fetch upcoming board game releases, crowdfunding launches, and publisher announcements (zero AI cost)."""

from __future__ import annotations

import sys
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from config import DATA_DIR, DOCS_DATA_DIR, ROOT_DIR
from fetch_and_summarize import clean_html, fetch_url, load_json, local_tag, make_id, parse_date, save_json

UPCOMING_SOURCES_FILE = ROOT_DIR / "upcoming_sources.json"
UPCOMING_FILE = DATA_DIR / "upcoming.json"
DOCS_UPCOMING_FILE = DOCS_DATA_DIR / "upcoming.json"

MAX_ITEMS_PER_UPCOMING_SOURCE = 25
MAX_STORED_UPCOMING = 500


def parse_upcoming_feed(xml_bytes: bytes, source: dict[str, Any]) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    try:
        root = ET.fromstring(xml_bytes)
    except ET.ParseError as exc:
        print(f"  [WARN] XML parse failed for {source['name']}: {exc}", file=sys.stderr)
        return items

    root_name = local_tag(root.tag)
    channel_tag = source.get("channel", "Release News")

    if root_name == "feed":
        for entry in root:
            if local_tag(entry.tag) != "entry":
                continue
            title = ""
            link = ""
            content = ""
            published = ""
            for child in entry:
                cname = local_tag(child.tag)
                if cname == "title" and child.text:
                    title = clean_html(child.text, 240)
                elif cname == "link":
                    href = child.attrib.get("href", "")
                    rel = child.attrib.get("rel", "alternate")
                    if href and (not link or rel == "alternate"):
                        link = href
                elif cname in ("content", "summary") and child.text:
                    if len(child.text) > len(content):
                        content = child.text
                elif cname in ("published", "updated") and child.text and not published:
                    published = child.text
            if title and link:
                items.append(
                    {
                        "id": make_id(link),
                        "title": title,
                        "url": link.strip(),
                        "source_id": source["id"],
                        "source_name": source["name"],
                        "channel": channel_tag,
                        "published_at": parse_date(published),
                        "snippet": clean_html(content, 360),
                    }
                )
            if len(items) >= MAX_ITEMS_PER_UPCOMING_SOURCE:
                break
        return items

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
        for child in elem:
            cname = local_tag(child.tag)
            if cname == "title" and child.text:
                title = clean_html(child.text, 240)
            elif cname == "link" and child.text:
                link = child.text.strip()
            elif cname == "description" and child.text:
                description = child.text
            elif cname == "encoded" and child.text:
                encoded = child.text
            elif cname in ("pubdate", "date", "published") and child.text:
                pub_date = child.text
        body = encoded if len(encoded) > len(description) else description
        if title and link:
            items.append(
                {
                    "id": make_id(link),
                    "title": title,
                    "url": link,
                    "source_id": source["id"],
                    "source_name": source["name"],
                    "channel": channel_tag,
                    "published_at": parse_date(pub_date),
                    "snippet": clean_html(body, 360),
                }
            )
        if len(items) >= MAX_ITEMS_PER_UPCOMING_SOURCE:
            break
    return items


def main() -> int:
    cfg = load_json(UPCOMING_SOURCES_FILE, {"sources": []})
    sources = [s for s in cfg.get("sources", []) if s.get("enabled", True)]

    existing = load_json(UPCOMING_FILE, {"updated_at": None, "items": []})
    by_id: dict[str, dict[str, Any]] = {
        item["id"]: item for item in existing.get("items", []) if isinstance(item, dict) and "id" in item
    }

    print(f"Fetching {len(sources)} upcoming release sources...")
    added = 0
    for src in sources:
        try:
            raw_bytes = fetch_url(src["url"])
            parsed = parse_upcoming_feed(raw_bytes, src)
            new_cnt = 0
            for item in parsed:
                if item["id"] not in by_id:
                    new_cnt += 1
                    added += 1
                by_id[item["id"]] = item
            print(f"  [OK] {src['name']}: {len(parsed)} fetched, {new_cnt} new")
        except Exception as exc:  # noqa: BLE001
            print(f"  [ERR] {src['name']}: {exc}", file=sys.stderr)

    all_items = sorted(
        by_id.values(),
        key=lambda x: x.get("published_at", ""),
        reverse=True,
    )[:MAX_STORED_UPCOMING]

    payload = {
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "total_sources": len(sources),
        "items": all_items,
    }
    save_json(UPCOMING_FILE, payload)
    save_json(DOCS_UPCOMING_FILE, payload)
    print(f"Updated {UPCOMING_FILE} and {DOCS_UPCOMING_FILE} (+{added} new, {len(all_items)} total).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
