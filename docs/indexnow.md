# 發布後的 IndexNow 通知

每個站點都在 HTTPS 根目錄提供 `/indexnow.txt`，其中是公開驗證值。主站用 GitHub Pages，其餘主機由 0x6-robots 的精確路由提供。新增主機時須同步設定公開驗證值、路由及該站的公開檔案存取範圍。不要使用帳號密碼或 Cloudflare API token 作驗證值。

## 主站

GitHub Pages 成功發布後，`.github/workflows/indexnow.yml` 比對最近兩次成功上線的版本。只取 HTML 內容變更，核對正式頁後才送到 IndexNow。重跑、未上線、沒有基準、驗證失敗或僅有 Sitemap、驗證檔、CSS 和程式變更時不送。不要另外對主站手動重送。

若單次部署不應通知，請在該次發布的 commit 訊息最後一行單獨寫入 `IndexNow: skip`。該版本仍會正常發布，後續部署只比較當次差異。

## 作品網站

每次發布使用一份新的本機紀錄，只指定本次確實要修改的正規網址。先安裝 lockfile 內的依賴，從本 repo 執行以下命令。下例以月引為例。

```sh
export TMPDIR=$HOME/Downloads/tmp
release_dir=$(mktemp -d "$TMPDIR/indexnow.XXXXXXXX")
state="$release_dir/deployment.json"
node scripts/indexnow.mjs capture "$state" https://game.0x6.ai/games/moon-magnet/
# 進行原有的測試、部署與正式驗證，確認頁面已經發布後才繼續
node scripts/indexnow.mjs plan "$state"
# 僅在預覽與本次發布內容完全相符時執行
node scripts/indexnow.mjs send "$state"
```

- 用同一份紀錄，部署前後各取一次正式頁。只比對標題、說明、正文與其中的連結。候選網址須事先由本次內容差異選出，排除純動態統計、廣告或即時動態變化。
- 新頁先取得 404 或 410，發布後須回傳 200。刪除則相反。未確認的重新導向、存取挑戰、非規範或 noindex 頁面都停止處理，不從 Sitemap 推斷有更新。缺少部署前證據時不要補送。
- 一站一批，先讀取同一主機的公開驗證檔。收據寫入紀錄旁的 `.receipts` 目錄，200 是已接收，202 是等待驗證，都不代表已索引。逾時或不明結果要保留收據並人工核對，不重送。紀錄超過一天失效。不要提交本機紀錄到 Git。
- 只呼叫 IndexNow，沒有 Google 索引或 Sitemap 提交。新列入網站地圖的既有文章、人物頁不會因此通知。

## 網站地圖

五個公開網站提供固定的 HTML 頁面。GalaXy 從公開目錄讀取已收錄且有名稱、至少八個字元的簡介和至少三篇貼文的人物，排除範例、停用與待同步帳號，正常快取十五分鐘。目錄失敗時回傳較短快取的已驗證清單。更新 `worker/robots/profiles.json` 前須核對正式頁 200、canonical 及索引狀態。不可把目錄同步時間當成頁面修改日期。

執行 `npm test` 可離線測試。測試使用模擬回應，不通知搜尋引擎。

## 正常瀏覽器驗證

若網站對命令列發出 Cloudflare 挑戰，禁止冒充 Bingbot，也不要把 403 視為頁面刪除。可改用內建瀏覽器配合正式公開請求紀錄核對狀態，部署前後均採用相同的檢查方式。每次記錄一個 JSON 陣列，逐頁記下以下資料，保留在本機暫存目錄。

- `url` 和 `finalURL` 為原網址和實際到達的完整 HTTPS 網址，兩者須相同。`status` 是對應公開請求的 HTTP 狀態碼，`checkedAt` 為含時區的 ISO 8601 時間，`challenge` 只有在確認沒有挑戰時才填 false。
- 對 200 頁面記錄 `canonical`（無宣告時為 null）、`robots`（含 Bingbot 與 X-Robots-Tag 相關指令）、`title`、`description`、`content`（實際可讀的穩定正文）、`links`（正文內依順序排列的文字、目的網址配對陣列）。不放入使用者資料、個人化區塊或即時統計。缺少可查證的資料就略過該頁。
- 先執行 `capture "$state" --verified "$release_dir/before.json" URL...`，正式發布完成後以 `plan "$state" --verified "$release_dir/after.json"` 預覽，確認後用相同的 after.json 執行 `send "$state" --verified "$release_dir/after.json"`。以上均接在 `node scripts/indexnow.mjs` 之後。只接受一小時內的現場證據，預覽與正式通知的差異必須一致。
