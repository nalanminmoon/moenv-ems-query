# 環境部列管事業單位查詢系統 (EMS)

本系統串接環境部環境資料開放平臺的 `EMS_S_01`、`EMS_P_46`、`STAT_P_96`、`STAT_P_97` API，提供臺北市列管事業基本資料、噪音與廢棄物裁罰查詢、B值計算、Excel 匯出與欄位篩選功能。

## 本機使用方式

1. **直接開啟網頁**：用瀏覽器開啟 `環境部列管事業單位查詢系統.html` 即可使用。
2. **本機伺服器啟動**：執行 `node server.js` 後前往 `http://127.0.0.1:3000`。

## 雲端自動打包 Android APK（GitHub Actions）

本專案已配置 Capacitor（`capacitor.config.json`、`package.json`）、環保署風格圖示（`assets/icon.svg`）與自動打包工作流程（`.github/workflows/build-apk.yml`）：

1. 將本資料夾推送至您的 GitHub Repository（`main` 或 `master` 分支）。
2. 前往 GitHub 專案頁面的 **Actions** 分頁，等待 **Build Android APK** 工作流程執行完成（約 2～3 分鐘）。
3. 在該次執行結果底部的 **Artifacts** 區塊下載 **`環境部列管事業查詢-APK`**，解壓後即可將 `app-debug.apk` 安裝至 Android 手機使用。

> 若想替換為您指定的官方環保署／環境部 PNG 圖示，可將圖片覆蓋 `assets/icon.svg`（或修改 `.github/workflows/build-apk.yml` 中的圖示來源）。
