# GoCheck — 隨行備忘（CarryCheck）

一款協助使用者在出門前依據**地點**與**行事曆排程**檢查必帶物品的 React 網頁應用，資料儲存在瀏覽器 `localStorage`，支援手機版底部導覽與桌面版側邊欄響應式介面。

## 技術棧

- **框架**：React 19 + TypeScript
- **建置工具**：Vite 8
- **樣式**：Tailwind CSS v4（`@tailwindcss/vite`）
- **圖示與字型**：Google Material Symbols Outlined、Alata / Instrument Sans / Noto Sans TC
- **部署**：GitHub Actions + GitHub Pages

## 專案結構

```text
GoCheck/
├── .github/
│   └── workflows/
│       └── deploy.yml        # GitHub Pages 自動建置與部署流程
├── design/                   # 原始介面設計參考稿
├── public/
│   ├── icon.svg              # 向量 App 圖示與瀏覽器 Favicon
│   ├── icon-maskable.svg     # 滿版安全區向量圖示來源
│   ├── manifest.webmanifest  # PWA 安裝設定檔
│   └── icons/                # 各尺寸 PNG App 圖示（180 / 192 / 512 / maskable）
├── src/
│   ├── components/           # 各畫面元件（啟動畫面、清單、地點設定、編輯器、行事曆、出發提醒、導覽列）
│   ├── data/defaults.ts      # 預設資料與 localStorage 讀寫工具
│   ├── types/carrycheck.ts   # TypeScript 型別定義
│   ├── App.tsx               # 主應用程式與狀態管理
│   ├── index.css             # Tailwind CSS 主題色票與動畫樣式
│   └── main.tsx              # React 進入點
├── .env.example              # 環境變數範例檔（不含真實金鑰）
├── .gitignore                # Git 忽略規則
├── index.html                # HTML 進入點
├── package.json              # 套件依賴與 npm 指令
├── tsconfig.json             # TypeScript 設定
└── vite.config.ts            # Vite 建置與子路徑（base）設定
```

## 環境需求

- **Node.js**：建議 v22 或以上（本機開發環境為 `v24.22.0`）
- **npm**：建議 v10 或以上（本機開發環境為 `11.19.1`）

> **Windows PowerShell 提醒**：若執行 `npm` 時出現「因為這個系統上已停用指令碼執行」錯誤，請在 PowerShell 執行一次以下指令即可：
>
> ```powershell
> Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
> ```

## 本機開發與常用指令

```bash
# 1. 安裝依賴套件
npm install

# 2. 啟動開發伺服器（預設 http://localhost:3000）
npm run dev

# 3. TypeScript 型別檢查
npm run lint
# 或使用別名
npm run typecheck

# 4. 打包正式環境檔案（輸出至 dist/）
npm run build

# 5. 本機預覽正式版打包結果（預設 http://localhost:4173）
npm run preview

# 6. 清除打包輸出目錄 dist/（跨平台指令，相容 Windows / macOS / Linux）
npm run clean
```

## 工程設定紀錄

本次已完成以下專案設定與驗證：

### 1. `package.json` 與套件安裝

- 將專案名稱更新為 `gocheck`、版本設為 `1.0.0`，並補上專案說明。
- 精簡未使用的範本依賴（移除目前前端程式碼未引用到的 `@google/genai`、`express`、`dotenv`、`lucide-react`、`motion`、`autoprefixer`、`esbuild`、`tsx`、`@types/express`），並將建置工具（`vite`、`@vitejs/plugin-react`、`@tailwindcss/vite`）移至 `devDependencies`。
- 將 `clean` 腳本改為 Node.js 跨平台寫法，避免 Windows PowerShell 無法使用 `rm -rf`。
- 新增 `typecheck` 指令，與 `lint` 一樣執行 `tsc --noEmit`。
- 執行 `npm install` 完成依賴安裝並產生 `package-lock.json`（請一併提交至 Git，讓 GitHub Actions 能透過 `npm ci` 穩定還原相同版本）。
- 已通過驗證：`npm run lint` 無型別錯誤、`npm run build` 打包成功、開發伺服器啟動後 `http://localhost:3000/` 正常回應 HTTP 200。

### 2. GitHub Actions 自動部署（`.github/workflows/deploy.yml`）

- 採用 GitHub 官方 Pages 部署流程（`actions/configure-pages`、`actions/upload-pages-artifact`、`actions/deploy-pages`），無須額外設定 Personal Access Token 或手動維護 `gh-pages` 分支。
- **觸發時機**：
  - 每次推送（`push`）至 `main` 分支時自動觸發。
  - 亦可至 GitHub 儲存庫的 **Actions** 頁籤手動點選 **Run workflow**。
- **流程步驟**：檢出程式碼 → 設定 Node.js 24（含 npm 快取）→ `npm ci` → `npm run lint` 型別檢查 → 帶入 `VITE_BASE_PATH=/<repo-name>/` 執行 `npm run build` → 上傳 `dist/` → 部署至 GitHub Pages。
- 同步調整 `vite.config.ts`：
  - 新增 `base: process.env.VITE_BASE_PATH || '/'`，確保本機開發維持根路徑 `/`，部署到 GitHub Pages 時自動對應 `/GoCheck/` 子路徑，避免 CSS/JS 資源 404。
  - 將 `__dirname` 改為 `import.meta.dirname`，消除 Vite 8 的未來相容性警告。

#### 首次啟用 GitHub Pages 設定步驟

1. 前往 GitHub 儲存庫：**Settings → Pages**。
2. 在 **Build and deployment → Source** 選擇 **GitHub Actions**。
3. 將本地變更提交並推送至 `main` 分支：

   ```bash
   git add .
   git commit -m "chore: configure package.json, gitignore, GitHub Pages action, and README"
   git push origin main
   ```

4. 等待 **Actions** 頁籤的 `Deploy to GitHub Pages` 工作完成（顯示綠色勾勾）。
5. 完成後即可透過以下網址訪問網站：
   **`https://janeyeh23.github.io/GoCheck/`**

### 3. `.gitignore` 忽略規則

已擴充 `.gitignore`，避免誤將下列檔案提交至 GitHub：

- **依賴套件**：`node_modules/`、`.pnp*`
- **打包輸出**：`dist/`、`dist-ssr/`、`build/`、`*.local`
- **快取與暫存檔**：`.vite/`、`.cache/`、`.eslintcache`、`*.tsbuildinfo`、`tmp/`、`temp/`、`*.tmp`、`*.swp`
- **測試覆蓋率與紀錄檔**：`coverage/`、`logs/`、`*.log`、`npm-debug.log*`
- **環境變數與隱私金鑰檔**：`.env`、`.env.*`、`*.pem`、`*.key`、`*.cert`、`*.crt`、`*.pfx`、`*.p12`、`secrets.*`、`*.secret`（保留範本檔 `!.env.example`）
- **作業系統與編輯器檔案**：`.DS_Store`、`Thumbs.db`、`Desktop.ini`、`.idea/`、`.vscode/*`（保留 `!.vscode/extensions.json`）

> 若未來需要新增串接 Gemini API 等後端功能，請將金鑰寫在本地 `.env`（已被 `.gitignore` 忽略），並僅在 `.env.example` 保留欄位名稱，切勿將真實金鑰提交至儲存庫。

### 4. PWA App 圖示與離線開啟支援

已將專案升級為可安裝至手機主畫面、支援離線開啟的 **PWA（Progressive Web App）**：

- **App 圖示**：依據 `SplashScreen` 品牌色系（`#443227` 深咖啡大地色、背包與定位徽章）產生向量與各尺寸 PNG：
  - `public/icon.svg`、`public/icon-maskable.svg`（Favicon 與原始向量檔）
  - `public/icons/icon-192.png`（192×192，Android / Chrome）
  - `public/icons/icon-512.png`（512×512，啟動畫面與安裝圖示）
  - `public/icons/icon-maskable-512.png`（512×512 滿版安全區，Android 自適應圖示）
  - `public/icons/apple-touch-icon.png`（180×180 滿版，iOS Safari 加入主畫面）
- **Web App Manifest**（`public/manifest.webmanifest`）：採用相對路徑（`./`），同時相容本機 `/` 與 GitHub Pages `/GoCheck/` 子路徑，並設定 `display: "standalone"` 全螢幕獨立視窗模式。
- **離線 Service Worker**：透過 `vite.config.ts` 內建的建置外掛，每次 `npm run build` 自動掃描 `dist/` 所有產出檔案、計算內容雜湊版本號並產生 `dist/sw.js`（零額外套件依賴）：
  - **預先快取（Precache）**：安裝時即快取 HTML、JS、CSS、Manifest 與全部圖示。
  - **導覽請求**：優先連線取得最新頁面（Network-first），離線時自動回退至快取的 `index.html`。
  - **靜態資源**：快取優先（Cache-first），離線可秒開。
  - **Google Fonts / Material Symbols 圖示字型**：Stale-while-revalidate，連過一次網路後離線仍可顯示字型與圖示。
  - **版本更新**：每次部署後自動清除舊快取並啟用新版 Service Worker。
- **僅在正式環境註冊**：`src/main.tsx` 僅於 `import.meta.env.PROD` 註冊 `./sw.js`，避免干擾本機 `npm run dev` 熱更新。

#### 手機加入主畫面方式

1. 將變更推送至 `main` 分支，等待 GitHub Actions 部署完成。
2. 用手機開啟 `https://janeyeh23.github.io/GoCheck/`（首次開啟需連線以完成離線快取）。
   - **iPhone (Safari)**：點選「分享」→「**加入主畫面**」。
   - **Android (Chrome)**：點選右上角「⋮」→「**安裝應用程式**」或「**加入主畫面**」。
3. 安裝後即可從主畫面圖示全螢幕開啟，即使開啟飛航模式也能正常瀏覽與勾選清單（資料儲存在瀏覽器 `localStorage`）。
