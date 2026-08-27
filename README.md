# travel-trip-site

靜態旅遊行程網站（新加坡 2026）

包含每日行程卡片、每日預算計算、離線儲存、匯出/匯入與 PWA 支援（離線快取）。

## 本地測試

1. 在本機下載或 clone 此 repo。
2. 使用瀏覽器直接打開 `index.html` 或使用 VSCode Live Server 開啟。

## 已包含檔案

- index.html
- assets/style.css
- assets/style.min.css
- assets/app.js
- manifest.json
- service-worker.js
- icons/icon-192.svg
- icons/icon-512.svg

## 部署 (GitHub Pages)

1. 若使用 GitHub Pages，已設定為從 `main` 分支根目錄發佈。
2. 網站公開網址通常為 `https://<your-username>.github.io/travel-trip-site/`。

## PWA

已加入 manifest.json 與 service-worker.js。首次部署後，使用者可選擇「加入主畫面」以離線瀏覽。若需要更進階的快取策略或離線頁面，可提出需求。

## License

MIT
