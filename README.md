# 製程異常分析輔助平台

Web Programming 課程實作專案。

## 作者

蘇婉筑

## 專案說明

本專案預計建立一個可以透過瀏覽器操作的製程異常分析輔助平台。

使用者可以上傳製程量測資料，系統將進行資料品質檢查、異常分類、模型評估與可疑因子排序，協助工程師縮小異常排查範圍。

## 目前進度

### W1：Web 基礎與開發環境

- 建立 HTML、CSS 與 JavaScript 檔案
- 建立基本頁面與按鈕互動
- 使用 Python HTTP Server 開啟網頁

### W2：Web UI 與語意化 HTML

- 使用語意化標籤建立頁面結構
- 建立功能選單與頁內導覽
- 建立 CSV 檔案選擇欄位
- 建立工程師備註輸入區
- 將 CSS 移至 `css/style.css`

### W3：FastAPI、Uvicorn 與網站部署

- 建立 Python 虛擬環境
- 安裝 FastAPI、Uvicorn 與 aiofiles
- 建立 `requirements.txt`
- 使用 `site` 資料夾管理前端靜態檔案
- 使用 FastAPI 的 StaticFiles 提供網頁
- 使用 Uvicorn 在 7777 埠啟動網站
- 完成本機、指定埠位及課程公開網址測試

### W4：CSS 版面與 RWD

- 使用 CSS Grid 建立側邊欄與主要內容兩欄版面
- 使用 Flexbox 製作功能選單
- 採用 mobile first 設計
- 使用 media query 支援手機、平板及桌機
- 建立可自動換行的狀態卡片
- 使用 CSS 變數統一管理配色
- 完成深色與淺色模式切換
- 加入頁尾並完成不同螢幕寬度測試

### W5：JavaScript DOM 操作與事件處理

- 使用 JavaScript 監聽 click 與 change 事件
- 選擇 CSV 後顯示檔案名稱
- 點擊開始分析後更新分析狀態
- 建立狀態卡片的單選互動效果
- 使用 textContent 與 classList 修改 DOM
- 完成深色模式與新增互動功能測試

### W6：Fetch API、AJAX 與 HTTP 錯誤處理

- 使用 `async` 與 `await` 處理非同步操作
- 使用 `fetch()` 向公開 API 發送 GET Request
- 使用 `response.ok` 檢查 HTTP 回應狀態
- 使用 `response.json()` 解析 JSON 資料
- 將 API 回傳內容顯示於分析狀態卡片
- 使用 `try...catch` 處理連線及 HTTP 錯誤
- 使用瀏覽器 Console 與 Network 檢查 API 回應
- 測試 HTTP 200 與 404 的不同處理結果
- 認識 Origin 與 CORS 的基本作用

### W7：專案 API 與動態摘要詳情

- 建立專案自己的 `/api/summary` 摘要 API
- 使用 FastAPI 回傳三張狀態卡片的 JSON
- 頁面載入完成後自動取得摘要資料
- 建立共用的 HTTP 狀態檢查與 JSON 解析函式
- 使用同一套 Render 邏輯更新多張摘要卡片
- 建立 `/api/summary/{element_id}` 動態詳情 API
- 使用路徑參數取得不同卡片的詳細說明
- 點擊摘要卡片後顯示對應的 API 詳情
- 使用 `HTTPException` 處理找不到資料的 404 錯誤
- 完成載入中、成功與失敗畫面測試

### W8：表單處理與前後端驗證

- 將分析按鈕改為表單提交流程
- 使用 JavaScript 驗證 CSV 檔案與工程師備註
- 建立 `POST /api/analysis/validate` API
- 使用 Pydantic 進行後端資料驗證
- 使用 `textContent` 安全顯示使用者輸入
- 測試 HTTP 200、400 與 422 回應

### W9：模擬登入、Token 與權限檢查

- 建立 Email、密碼及模擬 Google 登入介面
- 使用 JavaScript 模擬登入 Token 與到期時間
- 區分 Authentication 與 Authorization
- 模擬 HTTP 401 與 403 的權限判斷
- 加入測試資料及個資使用說明
- Token 僅暫存在 JavaScript 記憶體，不會永久保存

### W10：瀏覽器儲存與 Session Cookie

- 比較 LocalStorage、SessionStorage 與 Cookie
- 建立瀏覽器狀態儲存、讀取及清除介面
- 使用 FastAPI 建立、檢查及刪除 Session Cookie
- 設定 HttpOnly、Secure、SameSite 與 Path
- 將 Session API 連接至前端操作按鈕
- 使用開發者工具驗證 Cookie 的保存及傳送行為
- 當週使用固定測試 Session ID，尚未連接正式登入與資料庫
- 補充介面優化：左上角 ☰ 選單開關、側邊欄展開／收合、主內容並排及 Esc 收合。

### W11：側欄分工與 CSV 上傳預覽

- 將側邊選單互動移至 `site/js/menu.js`。
- 由 FastAPI 讀取上傳的 CSV，回傳欄位與資料筆數。

### W12：Google 登入與 AI4I 資料品質檢查

- 支援指定的學校 Google 帳號登入與網站登出，並在登入前顯示個資使用說明。
- FastAPI 檢查 Session，未登入不能使用 CSV 預覽 API。
- 在網頁顯示 AI4I CSV 的必要欄位、空白值、無效值及故障標籤檢查結果。
- 將側邊選單與登入／登出整合至置頂工具列。
- 已在課程公開站驗證指定的學校 Google 帳號登入、AI4I CSV 上傳與品質檢查，以及網站登出。
- 未登入或登出後再次送出測試 CSV，預覽 API 會回傳 HTTP 401。

### W13：AI4I 模型推論與 CSV 品質檢查介面

- 串接已訓練的 AI4I Logistic Regression 模型。FastAPI 載入包含前處理與判定門檻的模型檔，不在上傳時重新訓練。
- 使用者登入後，可選擇 CSV、檢查資料品質，再執行分析。品質檢查通過才會開放「執行分析」。
- 資料預覽顯示筆數與欄位標籤，有無效值的欄位以紅底標示。
- 分析結果顯示分析筆數、疑似故障筆數、判定門檻，以及分數最高的最多 5 筆疑似紀錄。

### W14：Google 登入與後端 API 整合

- 將 WEB 與 DB FastAPI 分別使用不同 Port 執行。
- 使用 httpx.AsyncClient 呼叫 DB API。
- 整合首頁 Summary API。
- 整合 Google OAuth 登入與指定帳號白名單。
- 登入成功後同步 PostgreSQL 會員資料。
- 使用 Session 保存 google_sub 與 member_id。
- 限制未登入使用者存取分析及歷史紀錄功能。
- 登出後清除登入 Session 與歷史紀錄畫面。

| Service | Port |
|---|---|
| WEB FastAPI | 7777 |
| DB FastAPI | 7778 |
| PostgreSQL | 5432 |

#### 分析歷史紀錄整合

- 將模型推論結果保存至 PostgreSQL。
- 依照 Google 登入身分查詢個人分析紀錄。
- 新增歷史紀錄頁面及動態資料呈現。
- 顯示分析時間、檔案名稱、判定門檻及工程師備註。
- 支援展開歷史紀錄查看疑似故障資料與可疑因子。
- 登出後清除畫面上的歷史紀錄。

## 專案結構

```text
WEB/
├── site/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── app.js          # CSV 檢查、模型推論與結果呈現
│   │   ├── menu.js         # 側邊選單與頁面切換
│   │   ├── login.js        # Google 登入、登出與狀態顯示
│   │   ├── summarycard.js  # 摘要卡片與詳情
│   │   └── session.js      # 隱藏的儲存與 Session 測試
│   └── index.html
├──models/
│   └── ai4i_baseline.joblib
│
├── .gitignore
├── README.md
├── ai.md
├── requirements.txt
├── server.py
└── web.md
```

`venv` 為本機虛擬環境，已透過 `.gitignore` 排除，不會上傳至 GitHub。

## 首次安裝

進入 `WEB` 專案資料夾後，建立虛擬環境：

```powershell
python -m venv venv
```

啟動虛擬環境：

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\venv\Scripts\Activate.ps1
```

安裝專案所需套件：

```powershell
python -m pip install -r requirements.txt
```

## 本機執行方式

確認虛擬環境已啟動後，執行：

```powershell
python -m uvicorn server:app --reload --host 0.0.0.0 --port 7777
```

接著使用瀏覽器開啟：

```text
http://localhost:7777/
```

若要停止伺服器，請在終端機按下 `Ctrl + C`。

## 文件說明

- `README.md`：專案介紹、結構與執行方式
- `web.md`：每週操作與學習紀錄
- `ai.md`：重要的 AI 協作、問題排查與驗證紀錄
- `requirements.txt`：Python 套件與版本紀錄

## 尚未完成

- 補上整體可疑因子排名；目前已能查看單筆可疑因子，並在結果頁顯示模型評估指標。
- 將上傳資料與分析結果保存至資料庫，並提供歷史查詢。
- 驗證 W13 新增的模型推論流程能在課程公開站執行。