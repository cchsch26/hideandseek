# 赤柱捉迷藏 8-Bit PWA

這是一套多 HTML 檔案的像素風格 PWA 遊戲網站，專為赤柱旅行日（11:00–15:15）實景捉迷藏設計。

## 檔案結構
- `index.html`：主持人開局設定頁（設定局數時間、定位間隔、玩家名單、角色、讀取各玩家 GPS 定位、選用即時同步方式）
- `game.html`：即時赤柱地圖主頁（顯示邊界多邊形、地標、自己位置與圈內／圈外提示、每 5 分鐘自動公布躲藏者定位快照、詳細情報與前往路線）
- `capture.html`：拍照驗相與出局記錄頁（上傳正面照判定、標記出局／無效）
- `rules.html`：遊戲規則、邊界說明與 11:00–15:15 行程表
- `css/pixel.css`：像素風格樣式與 `DotGothic16` 中文像素字體
- `js/config.js`：赤柱地標真實座標、邊界多邊形、距離／方位／圈內外判定工具
- `js/store.js`：`localStorage` + `BroadcastChannel` + 可選 Firebase Realtime Database 同步模組
- `manifest.json` / `sw.js`：PWA 安裝與離線快取設定

## 快速部署到手機（3 分鐘）
1. 將整個資料夾上載到 **GitHub Pages**、**Netlify** 或 **Vercel**（必須是 HTTPS，手機瀏覽器才允許讀取 GPS 定位）。
2. 用手機瀏覽器打開網址 → 點選「加到主畫面」即可當 App 使用。
3. **跨手機即時同步（可選）**：
   - 免費開一個 Firebase Realtime Database（測試模式），把網址（例如 `https://your-app-default-rtdb.asia-southeast1.firebasedatabase.app`）貼到 `index.html` 的「即時同步設定」欄位，所有朋友輸入相同房間碼即可即時同步位置！
   - 沒有設定 Firebase 也可以直接使用「**手動複製／匯入座標碼**」或開啟「**模擬模式**」測試。
