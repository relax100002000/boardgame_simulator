# Blood Recall 對戰模擬器

BLOOD RECALL（シエラゲームズ／幻想遊戯団）的非官方對戰模擬器，收錄基本版與擴充「最期の詩」。

## 使用

直接用瀏覽器開啟 `index.html`，不需要安裝或建置。

- 對電腦、同機雙人：可離線使用（離線時改用系統字型）。
- 連線對戰：一方建立房間，把 5 碼房號或邀請連結給對手。

## 連線方式

開啟 GitHub Pages 或本機檔案時，兩個瀏覽器用 WebRTC 直接對連，不需要帳號或自己的伺服器。

- 由 PeerJS 的免費公用伺服器（0.peerjs.com）負責牽線，它停擺時無法建立新連線。
- 建房的人是主機。他關掉頁面時對局會暫停，重新開啟後會自動接回。
- 部分公司網路或行動網路會擋住直接連線，這時請換網路。
- 雙方可能看得到對方的 IP 位址。
- 要改用自己的 PeerServer，在載入 `net.js` 前設定 `window.PEER_OPTIONS`。

在 claude.ai 的 artifact 內開啟時，會自動改用 Claude 提供的資料庫。

## 放上 GitHub Pages

推上 GitHub 後，在 Settings → Pages 選擇分支。如果整個 `boardgame_simulator` 是一個 repo，網址結尾會是 `/boardgame_simulator/Bloodcall_sim/`。

## 檔案

| 檔案 | 內容 |
|---|---|
| `index.html` | 介面、樣式、連線與規則說明 |
| `engine.js` | 卡片資料（`DB`）、規則引擎與電腦對手（`BR`） |
| `net.js` | 瀏覽器對連 |
| `vendor/peerjs.min.js` | PeerJS 1.5.4（MIT 授權） |
| `tests/card_effects.js` | 特定卡片效果的測試 |
| `tests/random_games.js` | 4000 局隨機對局，以及 14 局電腦對弈（需數分鐘） |

卡片數值與說明文字在 `engine.js` 開頭的 `DB`，效果的處理在 `run()`。

## 測試

需要 Node.js：

```
node tests/card_effects.js
node tests/random_games.js
```

## Release note
20261222 v1.00
1. 首版：收錄基本版與擴充「最期の詩」
2. 可對電腦、同機雙人、瀏覽器連線對戰
