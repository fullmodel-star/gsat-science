# 702 學測自然複習 → 已併入 705「學測衝刺本」（搬家頁）

2026-12-22 老闆決定同一種考試的 App 合一：本 App 的三個子站全部併進 **705 學測衝刺本**（https://gsat-review.pages.dev/），這個儲存庫只剩「搬家頁」。

| 舊網址（github.io/gsat-science 與 ridgeline-english.pages.dev/gsat-science 兩處） | 內容去處 |
|---|---|
| `/`（總入口） | 學測衝刺本今天頁 |
| `/biology/`（學測生物 78 題） | 學測衝刺本自然科＋「生物／地科分章練習」（`#/chap/bio`） |
| `/earth/`（學測地科 70 題） | 學測衝刺本自然科＋「生物／地科分章練習」（`#/chap/earth`） |
| `/advanced-bio/`（分科生物 242 題） | 學測衝刺本獨立「分科生物」區（`#/fenke`，不算學測） |

## 搬家頁怎麼運作
- 每個網址的 `index.html` 都是搬家頁，共用根目錄 `move.js`：讀這台裝置本網域的舊紀錄（localStorage `biogsat_qb_v1`、`escgsat_qb_v1`、`fenke_qb_v1`，格式 `{rec:{題號:{correct,n}}, wrong:[], fav:[], daily:{日期:true}}`），列出筆數，按鈕連到 `https://gsat-review.pages.dev/#import=<base64url JSON>&go=<畫面>`，由學測衝刺本確認後匯入（轉換與合併規則見 705 README「702 學測自然複習整併」）。
- 舊紀錄不刪；可以再搬一次，705 會辨認同一份資料不重複加。沒有紀錄就直接連過去。
- 同一份檔案放在 github.io 與合併站都能用（只讀本網域，不寫死來源網域）。本機測試可加 `?to=http://127.0.0.1:<埠>/…`（只接受本機位址）。
- `sw.js`（四處各一）換成搬家版：安裝就接手、清掉舊版快取（`natscihub-*`／`biogsatqb-*`／`escgsatqb-*`／`fenkeqb-*`，以及 `rl-fresh` 裡本範圍的項目；同網域其他 App 的快取不動），之後網頁一律先拿線上最新的。已安裝成桌面 App 的也會換成搬家頁。
- 保留：各處 manifest 與圖示（已安裝的桌面圖示還能開）、山形 PNG。題庫、解析、工具、字型、3D 圖、分享卡都已刪除——題庫與解析帳本已搬到 705 `_pipeline/merge702/`（見該處 `extract_702.py`，抽自本儲存庫 commit 0c47a28＝分科 112–114 已改用大考中心官方原卷（009a954）並補白題組附圖的版本）。

## 上線
- **學測考期凍結**：在分支 `retire-702`，2027-01-25（學測 1/22–1/24 考完隔天）以後、705 v2.9.0 已上線，才合併到 `main` 並 push（GitHub Pages 只從 main 發布）。步驟見 705 `_docs/學測後上線步驟_702整併.md`。
- 合併站 `ridgeline-english.pages.dev/gsat-science/` 由主控統一部署（上傳／移除清單同上述文件）。
- 舊版完整程式與題庫：git 歷史 `main` 的 0c47a28（2026-12-22 分科 112–114 官方原卷重裁版；更早的 7740921 以前 112–114 是翰林來源，不要再用）。
- 合併 main 前先 `git fetch`：若 main 在 0c47a28 之後又有新提交（改題庫或解析），要先讓 705 重跑 `extract_702.py` 抽新版，再合併本分支。
