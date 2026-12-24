# boardgame_simulator
非 TCG 桌遊的線上模擬器／輔助工具集合。

入口頁 `index.html` 列出全部桌遊，可安裝成 App（PWA）：https://relax100002000.github.io/boardgame_simulator/

| 資料夾 | 遊戲 | 開啟 |
| --- | --- | --- |
| [TRAGEDY_LOOPER_sim](TRAGEDY_LOOPER_sim/README.md) | 惨劇RoopeR | [模擬器](TRAGEDY_LOOPER_sim/index.html) |
| [blade_rondo](blade_rondo/README.md) | Blade Rondo | [線上對戰](blade_rondo/index.html) |
| [ARKHAM_LCG_deckeditor](ARKHAM_LCG_deckeditor/README.md) | 詭鎮奇談 卡牌版 | [組牌器](ARKHAM_LCG_deckeditor/index.html)、[模擬器](ARKHAM_LCG_deckeditor/simulator.html) |
| [Bloodcall_sim](Bloodcall_sim/README.md) | Blood Recall | [模擬器](Bloodcall_sim/index.html) |
| [Shinobi_sim](Shinobi_sim/README.md) | 忍尾將棋 | [模擬器](Shinobi_sim/index.html) |
| [ShinobiNoGi_sim](ShinobiNoGi_sim/README.md) | 忍者之儀 | [線上對戰](ShinobiNoGi_sim/index.html) |

各遊戲的說明與 Release note 在各自資料夾的 README。

## 新增桌遊
1. 把遊戲放進新的子資料夾
2. 在 `index.html` 的 `GAMES` 加一筆
3. 更新上面的表格；要出現在 App 圖示的捷徑（最多約 4 個）就改 `manifest.webmanifest`

## Release note
20261224 v1.04
1. 安裝說明補上瀏覽器選單的步驟：已裝 Card Search（deckeditor_portal）時，瀏覽器不會自動跳出安裝視窗，要從選單安裝

20261224 v1.03
1. 入口頁可安裝成 App。開過的遊戲會存在裝置上，離線也能開啟（連線對戰與外連圖片仍需要網路）

20261224 v1.02
1. 新增忍者之儀

20261222 v1.01
1. 新增 Blood Recall、忍尾將棋

20261222 v1.00
1. 新增入口頁：列出支援的桌遊、人數與模式
