https://github.com/xiuzhiuwu/webui-lab
# Web Programming Learning Trajectory

## 學習目標

本專案以「從零建立一個可操作、可登入、可保存資料並能公開部署的 Web App」為主線。學習脈絡不是單純累積程式碼，而是依序理解瀏覽器、伺服器、資料庫、認證、部署與資安之間的資料流。

## 專案資訊

- 學號：s115321011
- 專案名稱：StudyFlow
- 公開網址：<https://demo.wke.csie.ncnu.edu.tw/s115321011/>
- GitHub Repository：<https://github.com/xiuzhiuwu/webui-lab>
- 預設分支：integrate-local-studyflow

## Learning Path

### W01 - Environment and Git

學習重點：

- 使用 VS Code、Python、Git 建立專案環境
- 使用 `.gitignore` 排除密鑰、虛擬環境、資料庫與建置產物
- 使用 commit 保存變更，使用 branch 與 remote 與 GitHub 同步

學習成果：

- 建立可由 Git 管理的專案結構
- 理解 working tree、staging area、commit 與 remote branch 的差異
- 認識密鑰不應進入版本庫；將 OAuth credentials 檔案與 secrets 從歷史移除

### W02 - Web UI and HTML

學習重點：

- 使用 header、main、section、aside、form 等語意化 HTML
- 將內容、樣式與互動分成 HTML、CSS 與 JavaScript
- 以語意化標籤改善頁面結構、維護性與無障礙理解

學習成果：

- 完成番茄鐘、任務清單、專注模式與資料分析頁面的介面
- 理解 `<div>` 與 `<span>` 是通用容器，不應取代所有語意化標籤
- 建立接近單頁應用的介面結構

### W03 - Public Deployment

學習重點：

- 使用 FastAPI 提供 API 與靜態檔案
- 使用 ASGI/uvicorn 啟動伺服器
- 理解 IIS URL Rewrite 與 ARR 反向代理
- 理解 HTTPS 終止與內部 HTTP 的資料流

學習成果：

- 使用 `uvicorn server:app --host 0.0.0.0 --port 7777` 啟動公開服務
- 驗證 `<student_no>` 子路徑下的公開網站
- 認識 port 被占用、相對路徑與絕對路徑可能造成的 404、502 或 503 問題

### W04 - CSS Layout and RWD

學習重點：

- 把介面拆成清楚的 card、toolbar、panel 與 modal
- 使用 CSS 虛擬類別與響應式版面支援不同螢幕
- 用狀態樣式表示 active、hidden、running 與 completed

學習成果：

- 完成桌面版與小螢幕可讀的 StudyFlow版面
- 理解版面樣式、互動狀態樣式與內容結構應分離

### W05 - JavaScript DOM and Events

學習重點：

- 使用 `document.getElementById()` 與事件監聽器操作頁面
- 以 state 集中維護模式、秒數、執行狀態與任務
- 將計時、分頁切換、任務新增與完成等操作連到畫面更新

學習成果：

- 實作番茄鐘開始、暫停、重置、跳過與模式切換
- 實作任務清單篩選、新增、編輯、完成與刪除介面
- 理解按鈕事件、UI state 與 DOM 同步的重要性

### W06/W07 - Fetch API and AJAX

學習重點：

- 使用 `fetch()` 呼叫後端 API
- 處理 HTTP response、JSON 與錯誤訊息
- 將前端操作轉換成 GET、POST、PUT、PATCH 與 DELETE request

學習成果：

- 前端使用 `apiFetch()` 統一組成相對於目前公開子路徑的 API URL
- 使用 `readJson()` 統一解析 JSON 與處理錯誤
- 認識公開子路徑部署時，API 路徑不可單純從瀏覽器根目錄組成

### W08 - Form Handling and Validation

學習重點：

- 處理任務名稱、分類與預估番茄鐘等表單資料
- 使用 HTML input 限制與後端 Pydantic schema 做雙重驗證
- 防止空白、超長內容與不合法分類進入資料庫

學習成果：

- 實作任務新增與編輯 modal
- 後端限制字串長度、番茄鐘範圍、分類值與子任務數量
- 理解前端驗證提升體驗，後端驗證才是權限與資料安全的最後防線

### W09 - OAuth and User Login

學習重點：

- 使用 Google OAuth 2.0 登入
- 驗證 Google ID token 與已驗證 email
- 區分 OAuth client ID、client secret 與前端設定

學習成果：

- 實作 Google 登入與登入狀態查詢
- 使用伺服器驗證 `audience`、Google 帳戶 ID 與 email_verified
- 認識 client secret 不應放在瀏覽器、前端檔案或 Git 歷史

### W10 - Session and Cookie

學習重點：

- 使用 HttpOnly、Secure 與 SameSite cookie 維持登入
- 使用隨機 session token 與雜湊後的 session ID
- 理解 cookie、localStorage 與 sessionStorage 的用途差異

學習成果：

- 登入時建立七天有效期的伺服器 session
- 登出時刪除資料庫 session 與瀏覽器 cookie
- 認識工作階段資料應在伺服器保存，瀏覽器只保存不可直接取得內容的 session cookie

### W11 - Integration and Refactoring

學習重點：

- 將認證、SQLite、任務 API 與靜態前端整合
- 使用登入 user ID 隔離任務資料
- 重構共同的資料庫連線、資料轉換與 API 錯誤處理

學習成果：

- 任務、子任務與完成狀態可跨瀏覽器工作階段保存
- 既有 localStorage 任務可在首次登入時匯入一次
- 理解分層架構比把所有邏輯寫在單一檔案更容易除錯與維護

### W12 - Deployment Security Review

學習重點：

- 使用 HTTPS、環境變數與 HttpOnly cookie 安全部署
- 防止密鑰與資料庫進入 Git
- 檢查公開路徑、靜態資源、cookies 與資料隔離

學習成果：

- 將 OAuth credential 從 Git 歷史移除並強制更新分支
- 在部署設定中使用環境變數設定 `GOOGLE_CLIENT_ID` 與 `COOKIE_SECURE`
- 驗證公開網址與分支預設設定

## Cross-Week Competency Map

| 能力 | 前期 | 中期 | 後期 |
|---|---|---|---|
| HTML/CSS | 認識標籤與樣式 | 建立語意化版面 | 重構響應式介面 |
| JavaScript | 操作文字與按鈕 | 維護前端 state | 串接多種 API 操作 |
| Python/FastAPI | 啟動靜態伺服器 | 建立 schema 與 REST API | 驗證認證與資料隔離 |
| Database | 理解資料需要保存 | 建立 SQLite table | 建立 session 與使用者任務關聯 |
| Git/GitHub | commit 與 push | branch 與 remote 同步 | 清除歷史密鑰並輪替 credentials |
| Deployment | 本機啟動 | IIS/ARR 反向代理 | HTTPS 公開服務與資安檢查 |

## AI-Assisted Learning Reflection

AI 在本專案中的主要價值是快速解釋概念、產生初步實作方向與協助除錯。真正的學習來自於確認 AI 建議是否符合專案架構，以及親自使用瀏覽器、DevTools、終端機與 Git 驗證結果。

有效使用方式：

- 先描述目前程式與錯誤症狀，再要求小步驟修正
- 每次只處理一個問題，避免一次重寫整個專案
- 驗證畫面、API、資料庫、公開網址與 Git 歷史，而不只相信程式看起來可行
- 對密鑰、權限、部署與資料隔離進行人工確認

需要避免的方式：

- 完全複製程式而不理解資料流
- 將密鑰、資料庫檔案或個人資料交給前端
- 只依賴成功啟動訊息，而不測試實際請求
- 認為 push 成功代表已完成資安與部署驗證
