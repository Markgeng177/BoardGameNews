# Board Game News Intelligence

ระบบรวบรวม แปล สรุป จัดหมวดหมู่ และคัดกรองประเด็นเด็ดวงการบอร์ดเกม สำหรับทำคอนเทนต์และไลฟ์ชวนคุย

## ฟีเจอร์หลัก
- ดึงข่าวอัตโนมัติจาก 10 แหล่ง RSS (BoardGameGeek News/Forums, Reddit `r/boardgames`, BoardGameWire, Space-Biff!, Shut Up & Sit Down ฯลฯ)
- ตัดข่าวซ้ำและกรองโพสต์ขยะอัตโนมัติ (ใช้ Python stdlib ล้วน ไม่ต้อง `pip install`)
- แปล สรุป จัดหมวดหมู่ 5 หมวด ให้คะแนนความน่าทำคอนเทนต์ (1–10) และคิดมุมชวนคุยในไลฟ์ด้วย **Gemini API (Free Tier)**
- **Web Dashboard** กรองหมวดหมู่/แหล่งข่าว/คะแนน ปักหมุดข่าวทำไลฟ์ และกดคัดลอก Prompt ไปแตกสคริปต์ต่อใน AGY ได้ในคลิกเดียว
- รันอัตโนมัติบน **GitHub Actions** วันละ 2 รอบ (08:00 น. และ 18:00 น. เวลาไทย) พร้อมเปิดดูผ่าน **GitHub Pages** โดยไม่ต้องเปิดคอมทิ้งไว้

---

## วิธีใช้งานบนเครื่อง (MacBook)

### 1. ดึงข่าวและสรุปด้วย Gemini API
ขอ API Key ฟรีได้ที่ [Google AI Studio](https://aistudio.google.com/apikey) จากนั้นรัน:

```bash
export GEMINI_API_KEY="YOUR_API_KEY"
python3 scripts/fetch_and_summarize.py
```

*(ถ้ายังไม่มี API Key สามารถรัน `python3 scripts/fetch_and_summarize.py --raw-only` เพื่อดึงข่าวดิบลง `data/raw_queue.json` แล้วให้ AGY ช่วยสรุปได้เลย)*

### 2. เปิดดู Web Dashboard ในเครื่อง
```bash
python3 -m http.server 8000 --directory docs
```
แล้วเปิดเบราว์เซอร์ไปที่ `http://localhost:8000`

---

## วิธี Deploy ขึ้น GitHub (ฟรี 100% ไม่ต้องเปิดคอมทิ้งไว้)

1. สร้าง Repository ใหม่บน GitHub (Public หรือ Private ก็ได้; ถ้าใช้ GitHub Pages ฟรีแนะนำ Public)
2. Push โฟลเดอร์นี้ขึ้น GitHub:
   ```bash
   git init
   git add .
   git commit -m "feat: initial board game news intelligence"
   git branch -M main
   git remote add origin https://github.com/<username>/<repo-name>.git
   git push -u origin main
   ```
3. ใส่ Gemini API Key:
   - ไปที่ **Settings → Secrets and variables → Actions → New repository secret**
   - Name: `GEMINI_API_KEY`
   - Secret: วางคีย์จาก Google AI Studio
4. เปิด GitHub Pages:
   - ไปที่ **Settings → Pages**
   - Source: **Deploy from a branch**
   - Branch: `main` / Folder: `/docs` → กด **Save**
5. ทดสอบรันทันที:
   - ไปที่แท็บ **Actions → Update Board Game News → Run workflow**
   - หลังจากนั้นระบบจะอัปเดตอัตโนมัติทุกวันเวลา **08:00 น.** และ **18:00 น.** (เวลาไทย)

---

## การเพิ่ม/ลดแหล่งข่าว
แก้ไขไฟล์ `sources.json` โดยเพิ่ม object ที่มี `id`, `name`, `url` (ลิงก์ RSS/Atom), `type`, `priority` (1–10), และ `enabled: true`
