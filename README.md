# SkyStack ☁️

[เล่น SkyStack บนเว็บ · Play now](https://skystack-sora.sunlitcomet1024.chatgpt.site)

ต่อชั้นตึกให้สูงที่สุดโดยเล็งให้ตรงกับชั้นบนสุด เลือกบรรยากาศได้ทั้งญี่ปุ่น ยุโรป อเมริกา จีน และไทย เกมใช้ Canvas 2D วาดอาคารแบบ 2.5D พร้อมเสียงจาก Web Audio และเมนู 8 ภาษา

## วิธีเล่น

- กด Space คลิกซ้าย หรือแตะพื้นที่เล่นเพื่อวางหนึ่งชั้น
- ยิ่งวางเร็ว พลังยิ่งเพิ่ม วางตรงกลางได้พลังพิเศษ
- คลิกขวา กด Shift หรือแตะปุ่มนาฬิกาเพื่อเปิดหรือปิดการชะลอเวลา
- กด Esc หรือปุ่มพักเพื่อหยุดเกมชั่วคราว
- รอให้ลมหรือแผ่นดินไหวผ่านไปได้โดยไม่เสียคะแนน เกมจบเมื่อวางเลยขอบมากเกินไป

นับคะแนนจากจำนวนชั้นที่วางสำเร็จ ไม่รวมฐาน เก็บ 10 อันดับสูงสุดของแต่ละเบราว์เซอร์ใน localStorage พร้อมธีม ภาษา และการตั้งค่าเสียง ไม่มีการส่งคะแนนขึ้นเซิร์ฟเวอร์

## Run locally

Open `dist/index.html` directly, or run `python3 -m http.server 8080 --directory dist` and visit [localhost](http://localhost:8080). The static site has no build step and no remote dependencies. Serve the contents of `dist/` on any static web host. Browser storage works most reliably over HTTP or HTTPS.

Run `node --test` with Node.js 20+ for gameplay and translation checks.

## Files

- `dist/mechanics.js` controls the pendulum, timing bonus, weather and collapse rules.
- `dist/game.js` handles input, animation, sound, menus and browser storage.
- `dist/art.js` draws the crane and caches the illustrated floors.
- `dist/locales.js` contains Thai, English, Simplified Chinese, Korean, Japanese, Spanish, Vietnamese and Indonesian strings.
- [ART.md](ART.md) records the prompts for the five original city backgrounds generated with OpenAI Imagegen.
- The [MIT license](LICENSE) covers the code. Lilita One and Mitr are bundled under the SIL Open Font License in `dist/assets/`.
