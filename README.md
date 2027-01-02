# FHCRC 社團介紹網站（預覽版）

國立鳳新高中電腦研究社介紹網站。封面是使用者提供的 SVG 動畫（鳳新校徽 → FHCRC 字標，約 10 秒，播放一次），之後是社團介紹內容。純 HTML／CSS／JS，沒有建置步驟。

## 檔案結構

| 路徑 | 用途 |
|---|---|
| `index.html` | 首頁：封面 SVG（樣式內嵌在 `<style>`）與各內容段落 |
| `lessons.html` | 歷屆社課：光碟架選片，開啟 Canva 簡報、展開照片牆 |
| `slides.html` | 歷史簡報：版型同上，目前內容與歷屆社課相同（5 份簡報） |
| `css/main.css` | 版面、光碟播放機、照片牆與大圖樣式 |
| `js/cover.js` | 封面動畫 |
| `js/main.js` | 捲動效果、光碟機互動、照片牆與大圖 |
| `assets/photos/` | 社團活動照片（JPEG） |
| `check.cjs` | 部署前檢查 |
| `vercel.json` | 快取設定 |

## 本機預覽

```bash
python3 -m http.server 8000
```

開啟 <http://localhost:8000>。

## 部署前檢查

```bash
node check.cjs
```

會檢查版本號、重複 ID、必要元素、歷史簡報入口，以及照片是否為 JPEG。照片清單中缺少的檔案只會警告。

## 修改注意事項

- **版本號：** `/css`、`/js` 設了一年的長快取。改過檔案後，要更新三個 HTML 的 `?v=`（`cover.js` 還有首頁的 preload），`check.cjs` 裡的版本號也要一起改。
- **照片：** 放進 `assets/photos/`，並把檔名加到 `js/main.js` 的 `photoNames`。用 `git add` 上傳二進位檔，不要存成 Base64 文字。上傳前移除 GPS 等中繼資料。
- **簡報：** 在 `lessons.html`、`slides.html` 的 `.disc-item` 修改 `data-title`、`data-desc`、`data-link`。
- **個資：** 網站和 repo 是公開的，放姓名和照片前先取得當事人同意。

## 待完成

- 首頁的「待填」：關於社團、社課與活動、作品展示、幹部負責事項、加入我們、FAQ。
- 總務的姓名。
- 歷屆社課與歷史簡報頁的前言。
- 照片清單有 35 張，repo 目前只有 5 張。
- 決定歷屆社課與歷史簡報是否合併。

## 部署

Vercel 專案 `fhcrc-club-preview`（團隊 brian-2422，Hobby）。靜態站，檔案 inline 部署。

封面起播前會先暖機預渲染定格畫面，再開始計時，以改善冷啟動表現。
