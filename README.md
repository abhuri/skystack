# SkyStack ☁️

[เล่น SkyStack บนเว็บ · Play now](https://skystack-sora.sunlitcomet1024.chatgpt.site)

ต่อชั้นตึกให้สูงที่สุดโดยเล็งให้ตรงกับชั้นบนสุด เลือกบรรยากาศได้ทั้งญี่ปุ่น ยุโรป อเมริกา จีน และไทย เกมใช้ Canvas 2D วาดอาคารแบบ 2.5D พร้อมเสียงจาก Web Audio และเมนู 8 ภาษา

## วิธีเล่น

- กด Space คลิกซ้าย หรือแตะพื้นที่เล่นเพื่อวางหนึ่งชั้น
- ยิ่งวางเร็ว พลังยิ่งเพิ่ม วางตรงกลางได้พลังพิเศษ
- คลิกขวา กด Shift หรือแตะปุ่มนาฬิกาเพื่อเปิดหรือปิดการชะลอเวลา
- กด Esc หรือปุ่มพักเพื่อหยุดเกมชั่วคราว
- รอให้ลมหรือแผ่นดินไหวผ่านไปได้โดยไม่เสียคะแนน เกมจบเมื่อวางเลยขอบมากเกินไป

บล็อกแกว่งเป็นลูกตุ้ม สายสลิงยืดแล้วเด้งกลับในจังหวะรับน้ำหนัก ตอนปล่อยบล็อกจะมีแรงส่งไปในทิศที่กำลังแกว่ง ตึกจะโยกมากขึ้นเมื่อวางเยื้องกันหลายชั้น วางให้ตรงต่อเนื่องเพื่อคืนสมดุล ระหว่างเล่นฉากเมืองจะเลื่อนผ่านชั้นเมฆจนเห็นโลกและดาวเคราะห์

## เพลงและเอฟเฟกต์

เพลงต้นฉบับ **Cloud Hop** ยาว 64 วินาที วนซ้ำที่ 120 BPM เริ่มเมื่อกดเล่นหรือแตะเมนูครั้งแรก ปุ่มโน้ตควบคุมเพลง ปุ่มลำโพงควบคุมเอฟเฟกต์ เปลี่ยนได้ที่หน้าหลักหรือเมนูพักเกม เบราว์เซอร์จะจำค่าทั้งสองแยกกัน เพลงเบาลงเมื่อพักและหยุดเมื่อซ่อนแท็บ

## อันดับคะแนน

นับชั้นที่วางสำเร็จโดยไม่รวมฐาน แท็บเครื่องนี้เก็บ 10 รอบที่ดีที่สุดในเบราว์เซอร์ หลังจบรอบที่ได้อย่างน้อย 1 ชั้น ให้ใส่ชื่อเล่นและกดส่งคะแนนเพื่อเข้าอันดับออนไลน์ ระบบแสดง 10 ชื่อที่สูงที่สุด ถ้าคะแนนเท่ากันผู้ที่ทำได้ก่อนจะมาก่อน

ชื่อเล่น ธีม และสถิติสูงสุดที่ส่งจะแสดงต่อสาธารณะ ชื่อผูกกับเบราว์เซอร์ที่ส่งครั้งแรก หากล้างข้อมูลหรือเปลี่ยนเครื่องจะใช้ชื่อเดิมไม่ได้ ลบชื่อและสถิติออนไลน์ของตัวเองได้จากหน้าอันดับก่อนย้ายเครื่อง

## Run locally

Use Node.js 24 or newer. No additional packages are required.

- Run `node scripts/preview.mjs` and open [the local game](http://127.0.0.1:8492/). Local scores use a separate `preview.sqlite` file.
- Run `node --test` to check physics, localization, input replay and ranking behavior.
- Open `dist/index.html` for offline play with local scores only.
- For a Cloudflare deployment, run `node scripts/build.mjs` to bundle the Worker and client in `dist/server/index.js`, bind D1 as `DB`, and apply the SQL files in `drizzle/` in order. The hosted game uses the same origin for the UI and `/api/scores`.

The server replays the run from its seed and input timings before accepting a score. This is a casual scoreboard, not an identity service or a guarantee against automated play. The replay is discarded after checking. Verification accepts up to 3 hours of active play and 24,000 inputs per submission. Local play is unlimited.

## Files

- `dist/mechanics.js` controls the pendulum, timing bonus, weather and collapse rules.
- `dist/chiptune.js` synthesizes the score and `dist/audio.js` controls two independent Web Audio channels.
- `dist/sky.js` draws the climb from city to orbit.
- `dist/ranking.js` and `worker/scores.mjs` handle the shared leaderboard.
- `dist/game.js` handles input, animation, sound, menus and browser storage.
- `dist/art.js` draws the crane and caches the illustrated floors.
- `dist/locales.js` contains Thai, English, Simplified Chinese, Korean, Japanese, Spanish, Vietnamese and Indonesian strings.
- [ART.md](ART.md) records the prompts for the five cities and two sky backgrounds generated with OpenAI Imagegen.
- The [MIT license](LICENSE) covers the code. Lilita One and Mitr are bundled under the SIL Open Font License in `dist/assets/`.
