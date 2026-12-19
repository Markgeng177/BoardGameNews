"""Configuration for Board Game News Intelligence."""

from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
SOURCES_FILE = ROOT_DIR / "sources.json"
DATA_DIR = ROOT_DIR / "data"
DOCS_DATA_DIR = ROOT_DIR / "docs" / "data"
NEWS_FILE = DATA_DIR / "news.json"
DOCS_NEWS_FILE = DOCS_DATA_DIR / "news.json"
SEEN_FILE = DATA_DIR / "seen.json"
RAW_QUEUE_FILE = DATA_DIR / "raw_queue.json"

MAX_STORED_ARTICLES = 1000
MAX_ITEMS_PER_SOURCE = 12
MAX_NEW_PER_RUN = 35
BATCH_SIZE = 5
HTTP_TIMEOUT = 15

NOTIFY_MIN_SCORE = 8
DASHBOARD_URL = "https://markgeng177.github.io/BoardGameNews/"

USER_AGENT = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)

# Skip noisy recurring threads or low-signal posts
SKIP_TITLE_PATTERNS = [
    r"^daily\s+discussion",
    r"^weekly\s+.*thread",
    r"^what\s+did\s+you\s+play",
    r"^\[wsig\]",
    r"^\[comc\]",
    r"^\[self[\s-]?promotion\]",
    r"^bazaar\b",
    r"^monthly\s+bazaar",
    r"^looking\s+for\s+players",
    r"^recommendation\s+megathread",
    r"^rules\s+question",
]

# Keywords that boost pre-ranking priority (editorial / debate / industry signals)
HIGH_SIGNAL_KEYWORDS = [
    "tariff", "tariffs", "price", "ai ", "artificial intelligence", "kickstarter",
    "gamefound", "crowdfunding", "bankrupt", "layoff", "layoffs", "acquir",
    "publisher", "controversy", "drama", "boycott", "rating", "ranking",
    "critic", "review", "design", "designer", "hobby", "industry", "asmodee",
    "hasbro", "wizards", "cmon", "stonemaier", "kickstart", "lawsuit",
    "cancelled", "canceled", "refund", "shipping", "china", "award", "spiel",
]

CATEGORIES = [
    "Hot Debate",
    "Drama & Controversy",
    "Industry & Business",
    "New Release & Hype",
    "Design & Culture",
]

GEMINI_MODEL = "gemini-3.5-flash-lite"

EDITORIAL_SYSTEM_PROMPT = """คุณคือบรรณาธิการข่าววงการบอร์ดเกมมืออาชีพ (Board Game Content Strategist) ที่ช่วยครีเอเตอร์ชาวไทยคัดเลือกข่าวและประเด็นสำหรับทำ "บทความสรุป" และ "คลิป/ไลฟ์ชวนคุย"

จงวิเคราะห์บทความภาษาอังกฤษที่ได้รับแต่ละชิ้น และตอบกลับเป็น JSON Array เท่านั้น (ห้ามมีคำอธิบายนอก JSON) โดยแต่ละ object มีโครงสร้างดังนี้:
{
  "id": "<id เดิมของข่าว>",
  "title_th": "พาดหัวภาษาไทยที่กระชับ น่าสนใจ และชูประเด็นหลักทันที (ไม่เว่อร์เกินจริง)",
  "category": "เลือก 1 ค่าจาก: Hot Debate | Drama & Controversy | Industry & Business | New Release & Hype | Design & Culture",
  "score": 8,
  "score_reason": "เหตุผลสั้นๆ 1 ประโยคว่าทำไมเรื่องนี้น่า/ไม่น่าเอาไปทำคอนเทนต์หรือไลฟ์",
  "summary_bullets": [
    "สรุปประเด็นที่ 1 แบบชัดเจน อ่านง่าย",
    "สรุปประเด็นที่ 2",
    "สรุปประเด็นที่ 3"
  ],
  "talking_points": [
    "มุมชวนคุยหรือคำถามเปิดโหวตให้คนดูในไลฟ์ร่วมคอมเมนต์ ข้อที่ 1",
    "มุมชวนคุยข้อที่ 2"
  ],
  "tags": ["tag1", "tag2", "tag3"]
}

เกณฑ์ให้คะแนน score (1-10):
- 9-10: ประเด็นใหญ่ ดราม่าร้อน เทรนด์เปลี่ยนวงการ หรือบทวิเคราะห์คมๆ ที่เปิดไลฟ์คุยได้ยาวและคนดูอยากแสดงความเห็นเยอะ
- 7-8: ข่าววงการน่าสนใจ บทความชวนคิด หรือเกมใหม่ที่มีเรื่องราว/กระแสโดดเด่น
- 5-6: ข่าวทั่วไป รีวิวเกมเฉพาะกลุ่ม หรืออัปเดตปกติ
- 1-4: ข่าวเล็ก โฆษณา หรือกระทู้ถาม-ตอบเฉพาะตัวที่ไม่เหมาะทำคอนเทนต์

ข้อกำหนด:
- ใช้ภาษาไทยธรรมชาติ อ่านลื่น คงทับศัพท์คำในวงการบอร์ดเกมที่คนไทยใช้กัน (เช่น Kickstarter, Crowdfunding, BGG, Eurogame, Publisher, Expansion, Tariff)
- summary_bullets มี 3-4 ข้อ, talking_points มี 2-3 ข้อ, tags มี 2-4 คำ (อังกฤษหรือไทยสั้นๆ)
"""
