https://github.com/abelsu70301/process-anomaly-platform-web

# 製程異常分析輔助平台

Web Programming 課程實作專案。

## 作者

蘇婉筑

## 專案說明

本專案為製程異常分析輔助平台，整合 Web Programming 與 Database Systems 兩門課程的實作內容。

平台目前以 AI4I 2020 Predictive Maintenance Dataset 為實驗資料，透過瀏覽器進行資料品質檢查、機器學習實驗、模型評估與可疑因子分析。

本學期以建立自己可以使用的實驗工具為主要目標，讓使用者能夠在相同資料切分條件下，比較不同實驗參數對設備故障辨識能力的影響，並保存實驗結果，作為後續研究與分析的基礎。

### 主要功能

| 功能 | 說明 |
|---|---|
| Google 登入 | 使用指定 Google 帳號登入及登出 |
| 資料管理 | 上傳 CSV、預覽欄位及檢查資料品質 |
| 實驗設定 | 支援 1～5 組實驗參數設定 |
| 模型訓練 | 使用 Logistic Regression 及分層五折交叉驗證 |
| 實驗比較 | 比較 Accuracy、Precision、Recall、F1-score |
| 資料視覺化 | 支援表格排序及比較圖表同步更新 |
| 可疑因子分析 | 顯示高風險樣本及個別樣本的可疑因子排名 |
| 結果匯出 | 支援實驗備註、PNG 圖表及 CSV 結果下載 |
| 歷史紀錄 | 保存並查詢個人最近 10 次實驗結果 |

### 平台操作流程

1. 使用 Google 帳號登入平台。
2. 上傳符合 AI4I 2020 欄位格式的 CSV。
3. 預覽資料並進行資料品質檢查。
4. 設定實驗組數、判定門檻及類別權重。
5. 執行模型訓練與交叉驗證。
6. 比較模型評估指標及視覺化圖表。
7. 查看高風險樣本與可疑因子排名。
8. 匯出實驗結果或透過歷史紀錄重新查看。

### 實驗環境與設定

| 項目 | 設定 |
|---|---|
| Dataset | AI4I 2020 |
| Model | Logistic Regression |
| Target | Machine failure |
| Train / Test | 80% / 20% |
| Cross Validation | Stratified 5-fold |
| Random State | 32631 |
| Class Weight | None、balanced |
| Threshold | 使用者自訂 |
| Maximum Experiments | 5 組 |

目前實驗比較使用訓練集內的五折交叉驗證平均結果，保留測試集尚未用於本次參數比較。

可疑因子排名依據個別樣本的數值特徵對模型判斷的正向貢獻計算，作為後續排查參考，不直接代表實際故障原因。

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

### W15：機器學習實驗平台與歷史紀錄整合

#### 實驗分析功能

- 將原本固定模型推論的操作流程調整為可自行設定參數的實驗分析平台。
- 新增 experiment.py，負責資料驗證、前處理、模型訓練及評估。
- 使用 JavaScript 動態建立實驗參數設定介面。
- 支援新增、移除及重設實驗組，最多可設定 5 組。
- 提供 Threshold 與 Class Weight 參數設定。
- 使用固定 Random State 及 Stratified 5-fold 交叉驗證。
- 相同訓練設定共用模型預測分數，減少重複訓練。

#### 實驗結果與視覺化

- 顯示 Accuracy、Precision、Recall 及 F1-score。
- 支援點擊表格欄位進行升冪、降冪及原始順序切換。
- 標示各項評估指標的最高值。
- 使用 HTML Canvas 繪製實驗比較圖表。
- 圖表依照表格排序同步更新。
- 支援輸入實驗備註及下載 PNG、CSV。

#### 高風險樣本與可疑因子分析

- 使用交叉驗證各折的驗證集預測分數進行排序。
- 顯示各組達到判定門檻的前 5 筆高風險樣本。
- 顯示實際故障標籤及模型判斷結果。
- 依據 Logistic Regression 係數及標準化後的數值特徵，計算個別樣本的特徵貢獻。
- 顯示正向貢獻最高的前 3 個數值特徵。
- 支援切換實驗組別及展開樣本詳細資訊。

#### WEB 與 DB 實驗資料整合

- 透過 httpx.AsyncClient 呼叫 DB FastAPI。
- 使用登入 Session 中的 member_id 識別實驗執行者。
- 透過內部 API 金鑰驗證後端服務請求。
- 保存實驗批次、資料集、模型、參數與評估結果。
- 查詢目前登入會員最近 10 次實驗紀錄。
- 重用 renderExperimentResult() 顯示歷史實驗結果，無須重新訓練模型。

#### 網站操作流程調整

- 將側邊選單整理為首頁、資料管理、實驗分析及歷史紀錄。
- 使用 URL Hash 與 data-view 控制頁面切換。
- 新增目前所在頁面的選單標示。
- 隱藏舊版固定模型預測介面，保留原有程式供後續使用。
- 隱藏尚未整合實際資料的摘要卡片。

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
│   │   └── style.css            # 網站樣式、RWD、深色模式
│   ├── js/
│   │   ├── app.js               # CSV 上傳、資料檢查及原有預測功能
│   │   ├── menu.js              # 側邊選單與頁面切換
│   │   ├── login.js             # Google 登入、登出及狀態顯示
│   │   ├── summarycard.js       # 摘要卡片與詳細資訊
│   │   ├── session.js           # 瀏覽器儲存及 Session 測試
│   │   ├── experiment.js        # 實驗設定、API 串接及結果呈現
│   │   ├── experiment-chart.js  # 實驗比較圖表及匯出相關功能
│   │   └── history.js           # 實驗歷史紀錄查詢與呈現
│   └── index.html               # 網站主要頁面
├── models/
│   └── ai4i_baseline.joblib     # 原有固定推論模型
├── .gitignore
├── README.md                    # 專案說明
├── ai.md                        # AI Coding 學習紀錄
├── requirements.txt             # Python 套件需求
├── server.py                    # WEB FastAPI 後端服務
├── experiment.py                # 機器學習實驗模組
└── web.md                       # Web Programming 學習紀錄
```

`venv` 與 `.env` 為本機環境及設定檔，不上傳至 GitHub。

### 系統架構

| 層級 | 使用技術 | 主要用途 |
|---|---|---|
| Frontend | HTML、CSS、JavaScript | 使用者操作介面及結果呈現 |
| WEB Backend | FastAPI、HTTPX | 登入管理、檔案處理及 API 串接 |
| Machine Learning | pandas、NumPy、scikit-learn | 資料前處理、模型訓練及評估 |
| DB Backend | FastAPI、SQLAlchemy | 會員同步、實驗資料保存及查詢 |
| Database | PostgreSQL | 保存會員、資料集、模型及實驗結果 |

### 主要 API

| Method | API | 功能 |
|---|---|---|
| GET | `/api/auth/me` | 確認登入狀態 |
| POST | `/api/auth/logout` | 登出平台 |
| POST | `/api/analysis/preview` | CSV 資料預覽及品質檢查 |
| POST | `/api/analysis/experiment` | 執行機器學習實驗 |
| GET | `/api/analysis/experiment/history` | 查詢實驗歷史紀錄 |

### 相關專案

本專案與資料庫系統課程共同開發，DB FastAPI 負責會員資料同步及實驗資料管理。

- [Process Anomaly Platform DB](https://github.com/abelsu70301/process-anomaly-platform-db)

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

## 後續改善方向

### 機器學習實驗

- 擴充 Random Forest、XGBoost 等分類模型。
- 加入更多模型參數及 GridSearchCV 自動參數搜尋。
- 加入保留測試集的最終模型評估。
- 新增混淆矩陣（Confusion Matrix）視覺化。
- 擴充整體特徵重要度及個別樣本的可解釋性分析。

### 資料管理與歷史紀錄

- 完善原始資料集保存及版本管理。
- 支援多份資料集與不同模型的交叉比較。
- 新增實驗名稱及備註修改功能。
- 新增歷史紀錄搜尋、篩選及分頁。
- 擴充不同實驗批次之間的比較功能。

### 網站介面

- 整合實際資料至動態摘要卡片。
- 改善實驗分析儀表板及操作介面。
- 驗證完整實驗流程於課程公開站的執行情況。
- 後續配合課程學習 React，評估前端元件化設計。