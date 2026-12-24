# 忍尾將棋模擬器

忍尾将棋（遊陽ゲームズ）的非官方模擬器，收錄基本、光芒一閃、奇策妙計、神機縱橫四套駒。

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

推上 GitHub 後，在 Settings → Pages 選擇分支。如果整個 `boardgame_simulator` 是一個 repo，網址結尾會是 `/boardgame_simulator/Shinobi_sim/`。

## 檔案

| 檔案 | 內容 |
|---|---|
| `index.html` | 介面、樣式與規則說明 |
| `engine.js` | 駒的走法、規則引擎與電腦對手（`E`） |
| `net.js` | 瀏覽器對連 |
| `vendor/peerjs.min.js` | PeerJS 1.5.4（MIT 授權） |
| `tests/rules.js` | 走法、特殊能力與隨機對局測試（需數分鐘） |

## 測試

需要 Node.js：

```
node tests/rules.js
```

## Release note
20261222 v1.00
1. 首版：收錄基本、光芒一閃、奇策妙計、神機縱橫
2. 可對電腦、同機雙人、瀏覽器連線對戰
