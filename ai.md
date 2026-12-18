# AI Collaboration Log

## W02 - Web UI and HTML

### Prompt 1
重做 StudyFlow 的畫面時，請使用 Open WebUI 類似介面風格，並以初學者容易理解的 HTML 與 CSS 實作。

### Prompt 2
請將 CSS 與 HTML 分開，並把頁面結構放到較清楚的資料夾。

### 建議摘要
將介面拆成語意化 HTML 區塊、獨立 CSS 樣式與 JavaScript 狀態控制。

### 我驗證了什麼
- HTML 中是否使用 header、main、section、aside 與 form 等語意區塊
- CSS 是否已獨立載入
- 番茄鐘模式、任務清單與專注模式是否可操作

### 最終採用
- 採用語意化標籤與分離式檔案結構
- 使用前端 state 集中管理計時與互動狀態

## W03 - Public Deployment

### Prompt 1
請解釋 ASGI、uvicorn、FastAPI、IIS URL Rewrite 與 ARR 如何組成公開網站流程。

### Prompt 2
請協助確認終端機顯示 `WinError 10013` 與 port 8000 occupied 時應如何除錯。

### 建議摘要
確認哪些程序占用連接埠，區分 8000 與 7777 的用途，再決定停止程序或改用新 port。

### 我驗證了什麼
- port 8000 是否已有 Uvicorn Listen
- 現有 Python PID 3264 是否正在執行 `uvicorn server:app --port 8000`
- 公開網址是否可回傳 HTML

### 最終採用
- 使用公開網址：<https://demo.wke.csie.ncnu.edu.tw/s115321011/>
- 本機開發使用 8000 或未占用的其他 port
- IIS 部署使用 0.0.0.0:7777

## 這份專案使用 AI 的原則
- AI 提供概念、除錯方向與實作草案
- 我負責檢查程式、確認瀏覽器結果與選擇最終實作
- 不把密鑰、OAuth client secret 或資料庫檔案交給前端或提交到 Git
- 每次修改後執行最小可行驗證：啟動伺服器、開啟頁面、檢查 DevTools 與 git diff
