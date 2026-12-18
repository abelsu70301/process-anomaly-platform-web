https://github.com/abelsu70301/process-anomaly-platform-web

# Web Programming 學習紀錄

## Project Milestone

## Project Milestone

- [x] W1：建立 Web 專案及基本靜態網頁
- [x] W2：完成 Web UI 與語意化 HTML
- [x] W3：完成 FastAPI 與 Uvicorn 本機部署
- [x] W4：完成 CSS 響應式版面與深色模式
- [x] W5：完成 JavaScript DOM 操作與事件處理
- [x] W6：完成 Fetch API 與 HTTP 錯誤處理練習
- [x] W7：完成專案摘要 API 與卡片詳情互動

---

## W1：Web 基礎與開發環境

### 本週目標

- 建立 Web 專案基本結構
- 認識 HTML、CSS 與 JavaScript 的用途
- 使用本機伺服器開啟網頁
- 建立 GitHub 學習紀錄

### 建立的檔案

- `index.html`：定義網頁內容與結構
- `style.css`：設定網頁外觀與樣式
- `app.js`：設定網頁互動行為
- `README.md`：說明專案用途與執行方式
- `web.md`：記錄每週學習過程
- `ai.md`：記錄 AI 協作與驗證過程
- `.gitignore`：排除不需要上傳的檔案

### 實作內容

1. 使用 HTML 建立標題、說明文字與按鈕。
2. 使用 `<link>` 將 `style.css` 連接至 HTML。
3. 使用 CSS 設定背景、標題及按鈕樣式。
4. 使用 `cursor: pointer` 讓滑鼠移到按鈕時顯示手指圖示。
5. 使用 `button:hover` 設定滑鼠移入按鈕時的變色效果。
6. 使用 JavaScript 取得按鈕元素並監聽點擊事件。
7. 點擊按鈕後，使用 `alert()` 顯示提示訊息。
8. 使用 `python -m http.server 5500` 啟動本機伺服器。
9. 使用瀏覽器開啟 `http://localhost:5500` 測試網頁。

### 遇到的問題與處理方式

#### 1. `npx` 指令無法執行

電腦目前無法使用 `npx http-server`，因此改用 Python 內建的 HTTP Server 啟動網頁。

#### 2. CSS 顏色沒有顯示

檢查 `style.css` 是否已儲存，以及 HTML 中的 CSS 路徑是否正確，重新整理後成功顯示樣式。

#### 3. localhost 顯示找不到頁面

原因是本機伺服器已停止。重新執行 `python -m http.server 5500` 後，網頁恢復正常。

### Learning Log

本週了解 HTML、CSS 與 JavaScript 各自負責不同工作：

- HTML 負責網頁內容與結構。
- CSS 負責顏色、間距及外觀。
- JavaScript 負責點擊等互動行為。

也理解 `localhost` 代表自己的電腦，而 `5500` 是本次 Web Server 使用的連接埠。若終端機中的伺服器停止，瀏覽器就無法繼續開啟該網址。

### 本週心得

第一次將 HTML、CSS 與 JavaScript 分成不同檔案並連接起來。透過實際測試顏色、按鈕效果及點擊事件，開始理解瀏覽器如何讀取網頁檔案。

遇到畫面未更新或找不到頁面時，也學會先檢查檔案是否儲存，以及本機伺服器是否仍在執行。


## W2：Web UI 與語意化 HTML

### 本週目標

- 認識 HTML 語意化標籤
- 建立資料上傳表單
- 整理網頁檔案結構
- 完成初步專案規劃

### 操作紀錄

- [x] 使用 `header` 建立頁首
- [x] 使用 `aside` 與 `nav` 建立功能選單
- [x] 使用 `main` 與 `section` 建立主要內容
- [x] 建立 CSV 檔案選擇欄位
- [x] 建立工程師備註輸入區
- [x] 建立「開始分析」按鈕
- [x] 建立頁面內導覽連結
- [x] 建立 `css` 資料夾
- [x] 將 `style.css` 移至 `css` 資料夾
- [x] 修改 HTML 中的 CSS 檔案路徑

### 尚未完成

- [ ] 實際讀取 CSV 資料
- [ ] 執行資料分析
- [ ] 顯示分析結果
- [ ] 將分析紀錄保存至資料庫

### 學習重點

- `header`：頁面或區塊頂端的內容。
- `aside`：主要內容旁邊的輔助區域。
- `nav`：放置網站導覽連結。
- `main`：網頁最主要的內容。
- `section`：具有特定主題的內容區塊。
- `form`：包住一組需要輸入或送出的資料。
- `label`：說明輸入欄位的用途。
- `input`：建立資料輸入欄位。
- `textarea`：建立多行文字輸入區。
- `strong`：表示重要內容。
- `small`：表示補充或次要資訊。
- `div`：沒有特定語意，主要用於分組與排版。

### 遇到的問題與解決方式

#### 按鈕沒有換行

使用 `<div class="form-actions">` 包住按鈕。因為 `div` 預設是區塊元素，所以按鈕會從新的一行開始。

#### 移動 CSS 後樣式沒有出現

因為 `style.css` 已經移到 `css` 資料夾，所以需要將 HTML 中的路徑修改為：

```html
<link rel="stylesheet" href="./css/style.css">
```

#### 導覽連結如何跳到指定區塊

在連結的 `href` 使用 `#analysis`，並在目標區塊設定相同的 `id`：

```html
<a href="#analysis">異常分析</a>

<section id="analysis">
```

### 專案規劃

- **問題：** 協助工程師從製程資料中找出異常相關因素。
- **使用者：** 製程、設備及品質工程師。
- **核心功能：** 上傳 CSV、檢查資料、執行異常分類、顯示可疑因子並保存紀錄。
- **資料：** 使用公開製程資料集，不使用公司機密資料。
- **MVP：** 完成上傳資料、顯示分析結果及保存紀錄的基本流程。

### 本週心得

語意化標籤可以讓瀏覽器、開發者及輔助工具更容易理解網頁結構。並非所有區塊都使用 `div`，而是依照內容用途選擇適合的標籤；只有單純分組或排版時才使用 `div`。

目前建立的是操作介面，選擇 CSV 檔案後，尚未真正讀取、上傳或分析資料。



---

## W3：使用 FastAPI 與 Uvicorn 提供靜態網頁

### 本週目標

- 認識 FastAPI、Uvicorn 與 ASGI
- 建立 Python 虛擬環境
- 使用 StaticFiles 提供靜態網頁
- 透過本機伺服器開啟網站
- 為後續加入後端功能與公開部署做準備

### 操作紀錄

- [x] 在 WEB 專案中建立 `venv` 虛擬環境
- [x] 啟動 Python 虛擬環境
- [x] 安裝 FastAPI、Uvicorn 與 aiofiles
- [x] 建立 `requirements.txt`
- [x] 建立 `server.py`
- [x] 建立 `site` 資料夾
- [x] 將 `index.html` 移至 `site` 資料夾
- [x] 將 `app.js` 移至 `site` 資料夾
- [x] 將 `css` 資料夾移至 `site` 資料夾
- [x] 使用 Uvicorn 在 7777 埠啟動網站
- [x] 測試 HTML、CSS 與 JavaScript 是否正常載入
- [x] 使用實驗室電腦 IP 與 7777 埠開啟網頁
- [x] 使用老師或助教設定的公開網址開啟網頁

### 尚未完成

本週部署相關實作皆已完成。

### 學習重點

- FastAPI：用來建立 Python Web 應用程式。
- Uvicorn：負責啟動並執行 Web 伺服器。
- ASGI：Python Web 應用程式與伺服器之間的溝通標準。
- StaticFiles：提供 HTML、CSS、JavaScript 等靜態檔案。
- 虛擬環境：將不同專案使用的 Python 套件分開管理。
- `requirements.txt`：記錄專案需要安裝的 Python 套件。
- `--reload`：修改程式後自動重新啟動伺服器。
- `--host 0.0.0.0`：讓伺服器監聽電腦上的網路介面。
- `--port 7777`：指定伺服器使用 7777 埠。
- `Ctrl + C`：停止正在執行的伺服器。
- `localhost`：代表目前使用的這一台電腦。

### 遇到的問題與解決方式

#### 1. PowerShell 無法啟動虛擬環境

執行 `Activate.ps1` 時，PowerShell 顯示系統已停用指令碼執行。

使用以下指令，只在目前的 PowerShell 視窗暫時允許執行指令碼：

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\venv\Scripts\Activate.ps1
```

關閉 PowerShell 後，這項暫時設定就會失效，不會永久修改整台電腦的執行原則。

#### 2. 重複執行 Move-Item 時顯示找不到檔案

第一次執行時，`index.html`、`app.js` 與 `css` 已經成功移至 `site` 資料夾。

第二次執行相同指令時，原本位置已經沒有這些檔案，所以 PowerShell 顯示找不到路徑。這不代表檔案遺失，只是檔案已經完成搬移。

使用以下指令確認檔案位置：

```powershell
Get-ChildItem site -Recurse
```

#### 3. 避免將 venv 上傳到 GitHub

`venv` 內包含大量可以重新安裝的套件，因此不需要上傳到 GitHub。

在 `.gitignore` 中加入：

```gitignore
venv/
__pycache__/
*.pyc
```

### 專案結構

```text
WEB/
├── site/
│   ├── index.html
│   ├── app.js
│   └── css/
│       └── style.css
├── server.py
├── requirements.txt
├── README.md
├── web.md
├── ai.md
└── .gitignore
```

`venv` 存在於本機專案中，但已透過 `.gitignore` 排除，因此不會上傳到 GitHub。

### 啟動方式

進入 WEB 專案資料夾並啟動虛擬環境後，執行：

```powershell
python -m uvicorn server:app --reload --host 0.0.0.0 --port 7777
```

接著使用瀏覽器開啟：

```text
http://localhost:7777/
```

### 本週心得

原本使用 Python HTTP Server 開啟靜態網頁，本週改為使用 FastAPI 與 Uvicorn 提供網站內容。

將 HTML、CSS 與 JavaScript 集中放入 `site` 資料夾後，前端檔案與 Python 伺服器程式有了更清楚的區分。我也了解虛擬環境可以隔離不同專案使用的套件，而 `requirements.txt` 可以記錄專案執行所需的套件。

目前已完成本機與網路連線測試，可以透過 `http://localhost:7777/`、實驗室電腦 IP 加上 7777 埠，以及助教設定的公開網址正常顯示網頁。這次實作讓我了解公開網址、指定埠位、Uvicorn 與靜態網頁之間的連線關係。

---

## W4：CSS 版面與 RWD

### 本週目標

- 理解 CSS Box Model。
- 使用 Grid 建立側邊欄與主要內容版面。
- 使用 Flexbox 排列功能選單。
- 使用 CSS 變數建立一致的配色。
- 完成深色模式切換。
- 驗證手機、平板及桌機版面。

### 操作紀錄

- 建立 `page-layout`，包住側邊欄與主要內容。
- 手機版採用單欄排列。
- 螢幕寬度達到 600px 時改為左右兩欄。
- 使用 Flexbox 製作直向功能選單。
- 加入資料狀態、分析狀態及歷史紀錄卡片。
- 使用 `auto-fit` 與 `minmax()` 讓卡片自動換行。
- 建立 CSS 顏色變數。
- 使用 JavaScript 切換深色與淺色模式。
- 加入語意化 `footer` 頁尾。
- 使用瀏覽器開發者工具測試不同螢幕寬度。

### 尚未完成

- 真正讀取與檢查 CSV 資料。
- 執行資料分析模型。
- 顯示實際分析結果。
- 從資料庫讀取歷史紀錄。
- 讓側邊選單切換不同內容。

### 學習重點

#### Box Model

HTML 元素可以視為一個盒子，包含內容、內距、邊框及外距。這次使用 `padding`、`border`、`margin` 和 `gap` 控制區塊間距。

#### Grid 與 Flexbox

Grid 適合控制側邊欄與主要內容等二維版面；Flexbox 適合控制功能選單等單一方向的排列。

#### Mobile First

先設計手機版的單欄排列，再使用 `@media` 為較寬的螢幕加入左右兩欄版面。

#### CSS 變數

使用 `:root` 統一管理顏色，再透過 `var()` 套用。深色模式只需要覆蓋變數，不必重寫所有元件樣式。

### 遇到的問題與解決方式

#### Grid 沒有生效

`button:hover` 的 CSS 變數缺少 `);`，導致瀏覽器無法正確解析後面的 `.page-layout` 和 `@media`。補上完整語法後，左右兩欄恢復正常。

#### JavaScript 沒有立即更新

瀏覽器可能仍使用舊版 JavaScript 快取，因此在載入路徑加入版本參數：

```html
<script src="./app.js?v=4"></script>
```

#### 側邊欄顯示在上方

使用瀏覽器開發者工具確認實際寬度，並將 RWD 斷點調整為 600px。寬度低於斷點時顯示上下排列，高於斷點時顯示左右排列。

### 本週心得

這週理解 Grid 與 Flexbox 的用途不同：Grid 適合控制頁面主要版面，Flexbox 適合單一方向的元件排列。
透過 mobile first 和 RWD 測試，可以讓同一個網頁適應不同尺寸的裝置；CSS 變數則能集中管理配色，讓深色模式更容易維護。

實作過程中曾遇到功能選單沒有呈現在左側，以及按下深色模式按鈕後畫面沒有變色的問題。
我使用瀏覽器開發者工具確認視窗寬度與實際套用的 Grid 欄位，並透過 PowerShell 查看 CSS 內容，最後發現 CSS 變數語法缺少 `);`，導致後續版面規則沒有生效。
另外，也在 JavaScript 路徑加入版本參數，避免瀏覽器繼續載入舊的快取。這次除錯讓我了解，小幅的語法錯誤也可能影響後續整段樣式，因此需要從實際套用結果逐步確認問題。

---

## W5：JavaScript DOM 操作與事件處理

### 本週目標

- 理解 Event、Function、DOM Change 與 UI Result 的互動流程。
- 使用 JavaScript 取得 HTML 元素並監聽使用者操作。
- 透過 DOM 操作更新頁面文字與 CSS class。
- 將互動功能套用到製程異常分析輔助平台。

### 操作紀錄

- 使用 `getElementById()` 取得 CSV 欄位、資料狀態與分析狀態元素。
- 監聽 CSV 欄位的 `change` 事件。
- 使用 `files[0]` 取得使用者選擇的第一個檔案。
- 選擇 CSV 後，在資料狀態卡片顯示檔案名稱。
- 將「開始分析」按鈕原本的提示視窗改為頁面狀態更新。
- 建立具名函式 `updateFileStatus()` 與 `updateAnalysisStatus()`。
- 使用 `querySelectorAll()` 取得所有狀態卡片。
- 點擊卡片時加入 `is-selected`，並移除其他卡片的選取狀態。
- 使用 CSS 顯示目前選取的卡片。
- 更新 JavaScript 載入版本，避免瀏覽器繼續使用舊快取。
- 測試 CSV 檔名顯示、分析狀態更新、卡片選取與深色模式。

### 尚未完成

- 實際上傳及讀取 CSV 資料。
- 檢查 CSV 欄位與資料格式。
- 呼叫後端 API 執行分析。
- 顯示模型評估與可疑因子排名。
- 將分析結果與工程師備註保存至資料庫。

### 學習重點

- DOM 是瀏覽器將 HTML 轉換成可由 JavaScript 操作的網頁物件。
- 一條完整的前端互動可以整理成「Event → Function → DOM Change → UI Result」。
- `getElementById()` 適合取得具有唯一 ID 的元素。
- `querySelectorAll()` 可以取得多個符合 CSS 選擇器的元素。
- `addEventListener()` 用來監聽 click、change 等使用者事件。
- `textContent` 可以修改元素顯示的文字。
- `classList.add()` 與 `classList.remove()` 可以改變元素的 CSS 狀態。
- 將具名函式交給事件監聽器時不加括號，讓函式在事件發生後才執行。
- JavaScript 修改 class 後，仍需要 CSS 定義對應樣式，畫面才會呈現變化。

### 遇到的問題與解決方式

- JavaScript 加入 `is-selected` 後，畫面不會自動產生選取效果，因此在 CSS 中新增 `.summary-card.is-selected` 樣式。
- 為避免瀏覽器載入舊版 JavaScript，將 `app.js` 的版本參數更新為 `v=5`。
- 使用 `git diff --check` 檢查格式時，發現 `app.js` 檔案結尾多出空白行，移除多餘空白後再重新檢查。

### 本週心得

本週開始使用 JavaScript 控制實際的網頁內容。透過 CSV 欄位、開始分析按鈕及狀態卡片的操作，我理解到網頁互動可以拆成 Event、Function、DOM Change 與 UI Result。先確認事件發生在哪個元素，再追蹤執行的函式及被修改的 DOM，比只逐行閱讀語法更容易掌握整體流程。

我也理解 JavaScript 與 CSS 需要互相配合。JavaScript 負責加入或移除狀態 class，CSS 則決定該狀態呈現的外觀。後續除錯時，可以依序檢查事件是否發生、函式是否執行、DOM 是否改變，以及 CSS 是否有對應樣式。

---

## W6：Fetch API、AJAX 與 HTTP 錯誤處理

### 本週目標

- 理解前端網頁向 API 請求資料的基本流程。
- 使用 `fetch()` 發送 HTTP Request。
- 使用 `async` 與 `await` 等待 API 回應。
- 將 JSON 回應轉換成 JavaScript 可以操作的資料。
- 處理 API 請求成功與失敗的情況。
- 使用瀏覽器開發者工具觀察 HTTP Request 與 Response。
- 認識 Origin、CORS、API Key 與 OAuth 的用途。

### 操作紀錄

- 將 `updateAnalysisStatus()` 改成非同步函式。
- 點擊「開始分析」後，先顯示「正在測試 API 連線」。
- 使用 `fetch()` 向 JSONPlaceholder 公開 API 發送 GET Request。
- 使用 `await` 等待 API 回傳結果。
- 使用 `response.ok` 判斷 HTTP Request 是否成功。
- 使用 `response.status` 取得 HTTP 狀態碼。
- 使用 `response.json()` 將 JSON 回應解析成 JavaScript 資料。
- 使用 `data.title` 取得 API 回傳資料中的標題。
- 將 API 回傳結果顯示在分析狀態卡片。
- 使用 `console.log()` 查看解析後的 JSON 資料。
- 使用 `try...catch` 處理請求失敗的情況。
- 使用 `console.error()` 在 Console 顯示詳細錯誤。
- 使用 Network 確認 GET Request 與 HTTP 200 回應。
- 暫時將網址改成 `/not-found-api`，確認 HTTP 404 會進入錯誤處理。
- 測試完成後，將網址恢復成正確的公開 API。
- 將 JavaScript 載入版本更新為 `v=6`，避免瀏覽器使用舊快取。
- 觀察 Request Header 的 Origin 與 CORS 相關回應標頭。

### 尚未完成

- 實際將 CSV 檔案上傳至後端。
- 建立專案自己的分析 API。
- 使用 POST Request 傳送分析條件與工程師備註。
- 從後端取得真正的資料品質檢查及分析結果。
- 顯示模型評估與可疑因子排名。
- 將分析結果保存至資料庫。
- 實作需要 API Key 或 OAuth 的身分驗證功能。

### 學習重點

#### Fetch API 與 AJAX

`fetch()` 可以讓 JavaScript 在不重新載入整個網頁的情況下，向 API 請求資料並更新部分畫面。這種非同步交換資料與更新頁面的方式屬於 AJAX 的應用。

目前沒有指定 `method`，因此 `fetch()` 預設使用 GET Request。

#### async 與 await

`async` 表示函式中會執行需要等待的非同步操作；`await` 會等待 Promise 完成，再繼續執行下一行程式。

使用 `await` 的函式必須加上 `async`。中文說明只是註解，真正控制程式行為的是程式碼中的 `async` 與 `await`。

#### Response 與 JSON

`fetch()` 首先取得的是完整的 HTTP Response，並不是可以直接使用的資料。

需要再執行 `response.json()`，才能將 JSON 內容解析成 JavaScript 物件，之後才能使用 `data.title` 等方式取得其中的欄位。

#### HTTP 狀態與錯誤處理

HTTP 200 表示請求成功，HTTP 404 表示找不到指定資源。

`fetch()` 收到 404 時不一定會自動進入 `catch`，因此需要使用 `response.ok` 主動檢查。若回應失敗，就使用 `throw` 產生錯誤，再交給 `catch` 統一處理。

#### Origin 與 CORS

Origin 由通訊協定、網域名稱及連接埠組成。前端網頁與公開 API 使用不同 Origin 時，屬於跨來源請求。

瀏覽器會在 Request Header 中帶上目前網頁的 Origin，而 API 伺服器透過 CORS 回應標頭決定是否允許該網頁讀取回應。

#### API Key 與 OAuth

API Key 常用來識別呼叫 API 的應用程式，OAuth 則常用於取得使用者授權。

機密的 API Key 不應直接寫在前端 JavaScript 或上傳到公開的 GitHub Repository。若後續需要使用機密金鑰，應由後端安全保存與呼叫。

### 遇到的問題與解決方式

#### 修改 JavaScript 後畫面沒有更新

瀏覽器可能繼續使用先前的 JavaScript 快取，因此將載入路徑更新為：

```html
<script src="./app.js?v=6"></script>
```

版本參數不會改變 JavaScript 的程式內容，但能讓瀏覽器將它視為新版資源並重新下載。

#### 如何確認錯誤處理真的有效

將請求網址暫時改成 `/not-found-api`，在 Network 中確認收到 HTTP 404，網頁也顯示「API 連線失敗」。

確認 `response.ok`、`throw` 與 `catch` 都有正常運作後，再將網址恢復為正確的公開 API。

#### CORS 中出現自己的網頁網址

在開發者工具中看到 `http://localhost:7777`，代表瀏覽器正在說明這次請求是從目前的網頁 Origin 發出。

Request Header 的 `Origin` 代表請求來源；Response Header 的 `Access-Control-Allow-Origin` 則代表 API 允許哪一個來源讀取回應，兩者用途不同。

### 本週心得

本週將原本只會修改網頁文字的「開始分析」按鈕，改成實際向公開 API 請求資料。我理解前端與 API 之間的流程可以整理成「Event → async Function → fetch → HTTP Response → JSON → DOM Change」。

透過 Console 可以查看 JavaScript 解析後的資料，透過 Network 則可以查看請求網址、HTTP Method、狀態碼及標頭。兩者提供的資訊不同，除錯時需要搭配使用。

這次也刻意使用不存在的網址測試 HTTP 404，確認成功與失敗流程都有被處理。公開 API 目前只是用來練習資料請求，尚未執行真正的製程異常分析；後續會再將它替換成專案自己的 FastAPI 分析端點。

---

## W7：Fetch API／AJAX 串接專案 API 2

### 本週目標

- 熟悉 Event、Function、Fetch、HTTP/API、JSON 與 DOM 的完整流程。
- 建立屬於目前專案的 FastAPI API。
- 將資料請求、JSON 解析及畫面更新拆成不同函式。
- 使用同一套函式處理多筆摘要卡片資料。
- 使用路徑參數取得不同卡片的詳細說明。
- 處理載入中、成功、HTTP 404 及前端錯誤狀態。
- 使用 Console 與 Network 判斷錯誤發生的層級。

### 操作紀錄

- 在 `server.py` 建立 `/api/summary` GET API。
- 將 API 路由放在 `app.mount("/")` 前面，避免靜態檔案服務先攔截 API 請求。
- 由 API 回傳資料狀態、分析狀態及歷史紀錄三筆 JSON。
- 在歷史紀錄文字加入 `id="historyStatus"`。
- 建立共用的 `readJson()`，統一檢查 HTTP 狀態並解析 JSON。
- 建立 `renderSummaryCards()`，依照 API 的 `element_id` 更新對應卡片。
- 建立 `loadSummary()`，向 `/api/summary` 取得摘要資料。
- 使用 `DOMContentLoaded`，在 HTML 載入完成後自動執行 `loadSummary()`。
- 使用 Console 確認摘要 JSON，並在 Network 確認 GET Request 與 HTTP 200。
- 建立摘要詳情顯示區。
- 在 FastAPI 建立 `/api/summary/{element_id}` 動態詳情 API。
- 使用 `SUMMARY_DETAILS` dictionary 保存三張卡片的詳細說明。
- 使用 `HTTPException`，在找不到資料時回傳 HTTP 404。
- 建立 `renderSummaryDetail()` 更新詳情標題與內容。
- 建立 `loadSummaryDetail()`，依照被點擊卡片的 ID 請求詳細資料。
- 擴充摘要卡片的 click 事件，保留選取樣式並載入 API 詳情。
- 加入摘要詳情區的 CSS，支援淺色及深色模式。
- 使用不存在的 `notFound` 測試前端錯誤處理。
- 將 JavaScript 快取版本更新為 `v=9`。

### 尚未完成

- 實際將 CSV 檔案上傳至後端。
- 讀取及檢查 CSV 欄位與內容。
- 建立真正的資料品質檢查 API。
- 執行異常分類及模型評估。
- 顯示可疑因子排名。
- 將分析紀錄保存至資料庫。
- 從資料庫取得真正的歷史紀錄。
- 實作登入與使用者權限。

### 學習重點

#### 專案 API

W06 使用公開 API 練習前端請求；W07 開始在目前的 FastAPI 應用程式建立專案自己的 API。

`/api/summary` 負責回傳三張摘要卡片的初始資料；目前資料仍為程式中設定的測試內容，尚未連接資料庫或分析模組。

#### API 路由與靜態檔案順序

`app.mount("/")` 會接收根路徑下的靜態檔案請求，因此 `/api/summary` 等 API 路由需要寫在 `app.mount()` 前面。

如果路由順序錯誤，請求可能先被 StaticFiles 處理，而無法進入預期的 API 函式。

#### 共用函式與 Reuse

`readJson()` 統一負責：

- 檢查 `response.ok`
- 取得 HTTP 狀態碼
- 解析 JSON
- 將資料傳回呼叫端

W06 的公開 API 與 W07 的專案 API 都能共用它，不需要在每個 Fetch 函式中重寫相同程式。

`renderSummaryCards()` 也能逐筆處理三張卡片，依照 `element_id` 尋找 DOM 元素並更新內容。

#### 路徑參數

`/api/summary/{element_id}` 中的 `{element_id}` 是路徑參數。

例如：

- `/api/summary/fileStatus`
- `/api/summary/analysisStatus`
- `/api/summary/historyStatus`

三個網址可以使用同一個 Python 函式處理，再依照不同的 `element_id` 回傳對應資料。

#### Same-Origin

前端網頁和 `/api/summary` 都由同一個 FastAPI 網站提供，因此屬於 Same-Origin 請求。

相較於 W06 請求外部公開 API，這次一般不需要額外處理跨來源 CORS 問題。

#### Event 到 DOM 的完整流程

頁面載入流程：

```text
DOMContentLoaded
→ loadSummary()
→ fetch()
→ readJson()
→ renderSummaryCards()
→ 更新 DOM
```

卡片點擊流程：

```text
click
→ loadSummaryDetail()
→ fetch()
→ readJson()
→ renderSummaryDetail()
→ 更新 DOM
```

### 遇到的問題與解決方式

#### 靜態網站可能攔截 API 路由

目前網站使用：

```python
app.mount("/", StaticFiles(...))
```

由於掛載位置是根路徑，所以新增的 API 必須放在 `app.mount()` 前面。調整路由順序後，可以正常透過 `/api/summary` 取得 JSON。

#### HTTP 404 測試

使用不存在的：

```text
/api/summary/notFound
```

測試動態詳情 API。

FastAPI 使用 `HTTPException` 回傳 HTTP 404，前端的 `readJson()` 發現 `response.ok` 為 false 後產生錯誤，再由 `loadSummaryDetail()` 的 `catch` 顯示「載入失敗」。

#### HTTP 200 但畫面仍顯示失敗

測試時，Network 顯示 `/api/summary/fileStatus` 為 HTTP 200，但畫面仍進入錯誤處理。

Console 顯示：

```text
RangeError: Maximum call stack size exceeded
```

追蹤錯誤堆疊後，發現 `readJson()` 內部誤寫成再次呼叫 `readJson(response)`，使函式不斷呼叫自己，形成無限遞迴。

將它改回：

```javascript
const data = await response.json();
```

並更新 JavaScript 快取版本後，卡片詳情恢復正常。

這次除錯顯示 HTTP 200 只代表伺服器成功回應，不代表後續的 JSON 解析及 DOM 更新一定成功。需要搭配 Network、Console 與錯誤堆疊判斷真正的錯誤層級。

### 本週心得

本週將 W06 的單一公開 API 測試延伸成專案自己的前後端資料流程。我理解 API 不只是提供一個網址，還需要設計回傳格式、路徑參數、HTTP 狀態及錯誤處理。

透過 `readJson()`、`renderSummaryCards()`、`loadSummary()`、`renderSummaryDetail()` 和 `loadSummaryDetail()` 的分工，我開始理解資料請求、資料解析與畫面更新應該分開管理。這樣不但能重複使用函式，也比較容易判斷錯誤發生在哪一層。

本週也遇到 HTTP 200 但前端仍失敗的情況。最後透過 Console 的 `Maximum call stack size exceeded` 找到無限遞迴問題，讓我理解除錯不能只查看 HTTP 狀態，也需要檢查 JavaScript 的實際執行流程。

---

## W8：表單處理、前後端驗證與 XSS 防護

### 本週目標

- 建立完整的表單提交流程。
- 加入前端與後端輸入驗證。
- 使用 POST Request 傳送 JSON 資料。
- 安全顯示使用者輸入。

### 操作紀錄

- 替表單加入 `analysisForm`，將按鈕改為 `type="submit"`。
- 使用 `submit` 事件與 `event.preventDefault()`，避免頁面重新整理。
- 將 CSV 欄位設為必填，並檢查副檔名是否為 `.csv`。
- 將工程師備註限制為最多 200 個字元；若有填寫，至少需要 5 個字元。
- 建立 `POST /api/analysis/validate`。
- 使用 Pydantic 驗證 `file_name` 與 `engineer_note`。
- 使用 FastAPI `/docs` 測試 HTTP 200、400 與 422。
- 使用 `textContent` 顯示工程師備註，避免輸入內容被解析成 HTML。

### 尚未完成

- 實際上傳及讀取 CSV 內容。
- 執行資料品質檢查與異常分析。
- 顯示分析結果與可疑因子。
- 將分析紀錄保存至資料庫。

### 學習重點

#### 表單提交

`type="submit"` 會觸發表單的 `submit` 事件。使用 `event.preventDefault()` 可以阻止瀏覽器重新整理頁面，再由 JavaScript 接手驗證及 API 請求。

#### 前端與後端驗證

前端驗證可以立即提醒使用者，但可能被繞過，因此後端仍須使用 Pydantic 與自訂規則再次驗證資料。

#### POST 與 JSON

前端使用 POST 將檔名與工程師備註轉成 JSON 傳給 FastAPI，後端驗證後再將結果回傳給網頁。

#### XSS 防護

顯示使用者輸入時使用 `textContent`，讓內容以純文字呈現，避免 HTML 標籤或事件被瀏覽器執行。

### 遇到的問題與解決方式

#### 按鈕沒有反應

JavaScript 缺少括號，導致後續程式無法執行。補上括號後，表單事件恢復正常。

#### 成功結果顯示 undefined

程式仍保留 W06 的 `data.title`，但 W08 API 回傳的是 `data.message`。移除舊程式後即可正確顯示。

#### 修改後仍顯示舊結果

瀏覽器仍使用快取中的 JavaScript，因此將載入版本更新為：

```html
<script src="./app.js?v=13"></script>
```

### 本週心得

本週將按鈕點擊擴充成完整的表單提交流程，並完成 HTML、JavaScript 與 FastAPI 三個層級的輸入驗證。
我理解前端驗證主要改善操作體驗，後端驗證才是不能省略的資料檢查。透過 XSS 測試，也理解顯示使用者輸入時應優先使用 textContent。除錯過程則讓我更熟悉如何檢查 JavaScript 語法、API 回傳欄位及瀏覽器快取

---

## W9：模擬登入、Token 與權限檢查

### 本週目標

- 認識 Authentication 與 Authorization。
- 理解 OAuth、Token 與 JWT 的基本概念。
- 建立登入介面並模擬登入狀態。
- 練習個資最小化與資料用途告知。

### 操作紀錄

- 建立 Email、密碼、登入按鈕及 Google 登入按鈕。
- 使用測試帳號操作，不使用真實帳號或密碼。
- 使用 JavaScript 模擬一般登入與 Google 登入。
- 建立包含 `sub`、`role` 與 `exp` 的模擬 Token。
- 在執行分析前檢查登入狀態、到期時間與使用者角色。
- 使用類似 HTTP 401 與 403 的訊息表示身分驗證或權限失敗。
- 加入測試資料與個資使用說明。
- 將登入及異常分析加入功能選單。
- 整理登入表單、按鈕及個資說明區塊的 CSS 排版。

### 尚未完成

- 串接真實 Google OAuth／OIDC。
- 由後端驗證帳號、Token 與角色權限。
- 安全保存登入狀態。
- 建立登出與 Token 撤銷功能。
- 將使用者資料連接至資料庫。

### 學習重點

#### Authentication 與 Authorization

Authentication 用來確認使用者是誰；Authorization 用來確認已登入的使用者可以執行哪些操作。登入成功不代表具有所有權限。

#### Token

Token 可以視為登入後的電子通行證。本週使用的 Token 只是 JavaScript 教學物件，不是真正的 JWT，也沒有放入密碼或真實個資。

#### HTTP 401 與 403

未登入、Token 不存在或已過期時，概念類似 HTTP 401。已登入但角色沒有操作權限時，概念類似 HTTP 403。

#### 個資最小化

登入介面只要求操作所需的欄位，不蒐集姓名、地址、生日及身分證字號等無關資料，並說明測試資料的用途與保存方式。

### 遇到的問題與解決方式

#### 重新整理後登入狀態消失

模擬 Token 只存在 JavaScript 變數中。重新整理頁面後程式會重新執行，變數恢復成 `null`，因此使用者需要重新登入。

這是目前設計的預期結果，也讓我理解網頁需要 Cookie、LocalStorage、SessionStorage 或後端 Session 才能跨頁面保存登入狀態。

### 本週心得

本週完成模擬登入、Token 與角色權限檢查。我理解身分驗證與授權是不同階段，登入成功後仍需要確認使用者是否有權執行特定功能。

目前登入與 Google 登入都是前端模擬，不能視為正式安全機制。正式系統仍必須由後端驗證 Token、到期時間與權限。本週也透過重新整理測試理解 JavaScript 記憶體中的 Token 不會永久保存，為下一週的狀態管理做準備。

---

## W10：瀏覽器儲存與後端 Session Cookie

### 本週目標

- 理解 HTTP 無狀態的特性。
- 比較 LocalStorage、SessionStorage 與 Cookie。
- 練習使用 JavaScript 儲存、讀取及清除測試資料。
- 使用 FastAPI 建立 HttpOnly Session Cookie。
- 認識 Secure、HttpOnly、SameSite 與 Path 的用途。

### 操作紀錄

- 建立狀態管理測試介面。
- 使用相同的測試暱稱比較三種瀏覽器儲存方式。
- 建立讀取全部與清除全部功能。
- 使用 FastAPI 建立 Session Cookie。
- 建立 Session 檢查 API，確認瀏覽器會自動傳送 Cookie。
- 建立登出 API，由後端刪除 HttpOnly Cookie。
- 將建立、檢查及登出 API 連接至網頁按鈕。
- 使用開發者工具檢查 Cookie 的 Path、Secure、HttpOnly 與 SameSite。
- 使用 `document.cookie` 確認 JavaScript 無法讀取 HttpOnly Cookie。

### 尚未完成

- 將 W9 的模擬登入改成正式的後端登入流程。
- 建立真正的伺服器端 Session 儲存空間。
- 將 Session 對應至資料庫中的使用者。
- 建立正式的 Session ID、到期及撤銷機制。
- 在正式 HTTPS 環境測試 Cookie。
- 實作完整的 CSRF 防護。

### 學習重點

#### HTTP 無狀態

HTTP Request 之間預設不會自動記住前一次操作。若網站需要保存登入或操作狀態，就必須使用瀏覽器儲存、Cookie 或伺服器端 Session。

#### 三種瀏覽器儲存方式

| 類型 | 保存時間 | 是否自動傳給後端 | 常見用途 |
|---|---|---|---|
| LocalStorage | 手動刪除前持續保存 | 否 | 主題、偏好設定 |
| SessionStorage | 分頁關閉前保存 | 否 | 單一分頁的暫時狀態 |
| Cookie | 依到期時間保存 | 是 | Session 識別與登入狀態 |

LocalStorage 與 SessionStorage 由 JavaScript 主動讀寫，不會自動附在 HTTP Request 中。Cookie 符合網域及路徑條件時，瀏覽器會自動傳送給後端。

#### HttpOnly Session Cookie

後端使用 `Set-Cookie` 要求瀏覽器建立測試 Session Cookie。瀏覽器會自動在後續請求中附上 Cookie，FastAPI 可以透過 `request.cookies` 讀取。

本週的 Cookie 只使用固定測試值，尚未建立真正的使用者 Session，因此不能視為正式登入系統。

#### Cookie 安全屬性

- `HttpOnly`：禁止 JavaScript 直接讀取 Cookie。
- `Secure`：Cookie 只應透過 HTTPS 傳送。
- `SameSite=Lax`：降低其他網站冒用 Cookie 發送請求的風險。
- `Path=/`：Cookie 適用於整個網站。
- `Max-Age`：設定 Cookie 的有效時間。
- `__Host-`：要求 Cookie 使用 Secure、Path `/`，且不能設定 Domain。

### 遇到的問題與解決方式

#### 讀取與清除按鈕沒有反應

HTML 最初缺少 `readStorageButton`，JavaScript 使用 `getElementById()` 時取得 `null`，導致後續事件監聽無法建立。補上相同 ID 的按鈕後功能恢復正常。

#### 清除後 Cookie 仍然存在

刪除 Cookie 時必須使用與建立時相同的名稱及 Path，並將 `Max-Age` 設為 0。HttpOnly Cookie 無法由 JavaScript 刪除，必須呼叫後端登出 API。

#### 建立 Session 按鈕沒有送出請求

HTML 的 ID 與 JavaScript 使用的名稱不一致，因此按鈕事件沒有正確連接。統一名稱並更新 JavaScript 快取版本後恢復正常。

#### 登出 API 回傳 405

前端呼叫的 API 路徑與後端路由不一致，因此請求沒有進入正確的登出函式。比對前後端路徑並修正後，登出 API 回傳 200，Cookie 也能正常刪除。

### 本週心得

本週比較 LocalStorage、SessionStorage 與 Cookie，理解它們的保存時間、使用範圍及是否會自動傳送給後端。

透過 FastAPI 建立、檢查及刪除 HttpOnly Cookie，我理解前端 JavaScript 不需要也不能直接讀取 HttpOnly Session Cookie，而是由瀏覽器自動附在請求中，再交由後端判斷狀態。

除錯過程也讓我再次確認 HTML ID、JavaScript 變數名稱、API 路徑與 HTTP 方法必須完全一致。目前功能仍是教學用 Session 範例，正式系統還需要後端 Session 儲存、使用者資料庫、HTTPS 及完整的安全防護。

### W10 補充：側邊選單互動優化

- 新增左上角 ☰ 圖示，可展開及收合功能選單。
- 展開時主內容向右調整，與側邊欄並排，避免文字被遮住。
- 支援 Esc 收合，並同步更新 aria-expanded 與 inert 狀態。
- 練習 DOM 事件、classList、CSS 定位與轉場動畫。

---

## W11：側欄分工與 CSV 上傳預覽

- 整理側邊選單，移除尚未完成的導覽項目，將選單互動移至 `site/js/menu.js`。
- 使用 `FormData` 將 CSV 檔案送至 `POST /api/analysis/preview`，不再只傳送檔名。
- FastAPI 檢查 `.csv` 副檔名、5 MB 大小上限及檔案是否可讀，再回傳欄位名稱與資料筆數。筆數不包含表頭及全空白列。
- 本機測試可正常顯示欄位與筆數。這一週只做到預覽，尚未檢查 AI4I 欄位內容或保存檔案。

---

## W12：Google 登入、AI4I 品質檢查與頁首工具列

- 改用學校 Google 帳號登入。FastAPI 驗證身分並比對帳號白名單後，才建立網站 Session；未登入使用 CSV 預覽 API 時會收到 HTTP 401。
- 移除舊帳密表單與獨立登入區，將側邊選單與登入／登出放在同一條置頂工具列。前往 Google 之前先顯示個資使用說明。
- 新增 AI4I 品質檢查，辨識必要欄位缺少或重複、資料列欄位數不符、空白值、無效值，以及故障標籤是否為 0 或 1。
- 本機使用原始 AI4I CSV 和修改過的測試檔進行驗證。把一筆扭矩改成 `abc` 後，頁面會顯示 `Torque [Nm]` 有 1 筆無效值。檔案能讀取，不代表通過資料品質檢查。

### 課程公開站驗證

- 使用指定的學校 Google 帳號登入，確認登入後會回到專案首頁，並顯示已登入。
- 上傳原始 AI4I CSV，確認頁面能顯示欄位、資料筆數與品質檢查結果。
- 上傳把一筆扭矩改成 `abc` 的測試檔，確認頁面指出 `Torque [Nm]` 有 1 筆無效值。
- 登出後再次送出同一份 CSV，確認 API 回傳 HTTP 401，頁面提示先使用 Google 登入。

目前完成的是資料品質檢查；異常分析模型、可疑因子排序和資料庫保存尚未串接。

---

## W13：AI4I 模型推論與品質檢查介面

### 操作紀錄

- 將 AI4I 基準模型的 Pipeline、輸入欄位與判定門檻匯出為 `models/ai4i_baseline.joblib`，並在 `requirements.txt` 記錄載入模型所需的套件版本。
- 新增 `POST /api/analysis/predict`。後端確認登入和 CSV 格式後，只將 `Type` 與五個數值欄位送入模型。`Machine failure` 是實際故障標籤，有提供才檢查，不作為模型輸入。
- 網頁先顯示資料預覽與品質結果，再顯示「執行分析」按鈕。正常欄位以淺藍標籤呈現，有無效值的欄位以淺紅標籤提醒。
- 尚未檢查或檢查未通過時，按鈕保持停用並顯示原因。切換檔案時會清除舊結果，避免用上一份檔案的檢查結果開放分析。

### 本機驗證

- 使用同一份 AI4I CSV，確認網頁和 FastAPI `/docs` 回傳的分析筆數與疑似故障筆數一致。
- 尚未按「檢查資料」時不能執行分析；正常 CSV 通過品質檢查後可以執行分析。
- 將 `Torque [Nm]` 的一筆數值改為 `abc`，確認頁面標出問題欄位，且「執行分析」維持停用。

#@# 前端 JavaScript 拆檔

- **拆出 `login.js` 後，共用的 `readJson()` 要放哪裡？** 登入、摘要卡片和 Session 測試都會呼叫它，所以函式只定義在 `app.js`，其他檔案保留呼叫。
- **為什麼搬完程式還要改 `index.html`？** 瀏覽器不會自動載入新檔。保留一般 `<script>`，先載入 `app.js`，再載入使用共用函式的檔案。
- **`login.js` 和 `session.js` 差在哪裡？** `login.js` 處理正式的 Google 登入畫面；`session.js` 保留原本隱藏的儲存與 Session 練習。實際登入狀態仍由 FastAPI 判定。

### 本週心得

資料品質通過只表示檔案符合模型的輸入條件，不代表製程正常。模型標記的「疑似故障」也不等於已確認故障；下一步要補上單筆紀錄的可疑因子排序，讓使用者知道哪些欄位值得優先排查。

### 分析歷史紀錄（Analysis History）

#### 1. 相關檔案

| 檔案 | 用途 |
|---|---|
| server.py | 保存及查詢分析紀錄 |
| site/index.html | 歷史紀錄頁面結構 |
| site/js/app.js | 顯示分析結果與儲存狀態 |
| site/js/history.js | 取得並呈現歷史紀錄 |
| site/js/login.js | 登出後清除歷史紀錄 |

#### 2. 保存分析結果

執行分析時，前端透過 FormData 傳送 CSV 與工程師備註。

```javascript
formData.append("file", file);
formData.append("engineer_note", engineerNoteInput.value.trim());
```

後端完成模型推論後，呼叫 save_analysis_history()，透過 psycopg 將結果保存至 PostgreSQL。

回傳 history_saved 告知前端儲存狀態，成功時另外回傳 run_id。

#### 3. 查詢歷史紀錄

切換至歷史紀錄頁面時，透過 hashchange 事件呼叫 loadHistory()。

```javascript
const response = await fetch("./api/analysis/history", {
    cache: "no-store",
});
```

後端確認登入狀態後，依照目前使用者的 google_sub 查詢最近 20 筆分析紀錄。

#### 4. 動態呈現資料

```javascript
const { items } = await response.json();
```

使用 for...of 逐筆讀取分析紀錄，搭配 document.createElement() 建立 DOM 元素。

透過 details 與 summary 實作可展開及收合的歷史紀錄，顯示：

- CSV 檔案名稱與分析時間。
- 分析筆數及疑似故障筆數。
- 判定門檻。
- 工程師備註。
- 優先排查清單及可疑因子。

#### 5. 登出與畫面更新

登出成功後，透過自訂事件通知歷史紀錄頁面清除資料。

```javascript
window.dispatchEvent(new Event("analysis:logout"));
```

history.js 監聽此事件，清除歷史紀錄列表，並顯示重新登入提示。

後續預計加入 TableView 分頁及實驗結果比較功能。

---

## W14：Google 登入與後端 API 整合

### 1. 前後端服務整合

WEB 與 DB 分別使用 FastAPI 建立服務。

WEB 使用 httpx.AsyncClient 向 DB API 發送 HTTP Request，並透過 DB_API_BASE_URL 管理後端服務網址。

主要共用函式：

| Function | 用途 |
|---|---|
| fetch_db_api() | 向 DB API 取得資料 |
| sync_google_member() | 將 Google 會員資料同步至 DB |
| require_google_login() | 檢查網站登入狀態 |

### 2. Google 登入流程

1. 使用者點擊 index.html 的登入按鈕。
2. login.js 監聽 click 事件。
3. 導向 /auth/google/login。
4. server.py 的 google_login() 導向 Google 授權頁面。
5. Google 完成授權後回到 /auth/google/callback。
6. google_callback() 取得使用者資料並執行白名單驗證。
7. 呼叫 sync_google_member() 同步會員資料。
8. DB 回傳 mid 與 is_active。
9. WEB 建立登入 Session。
10. 重新導向網站並更新登入畫面。

### 3. Google 帳號白名單

透過環境變數管理允許登入的 Google 帳號與網域。

- GOOGLE_ALLOWED_EMAIL
- GOOGLE_ALLOWED_HD

同時確認 email_verified 為 True。

若帳號不符合設定，則回傳 403 Forbidden。

### 4. 會員資料同步

使用 httpx.AsyncClient 呼叫 DB 的會員同步 API。

```python
response = await client.post(
    f"{DB_API_BASE_URL}/api/auth/sync",
    json=member_data,
    headers=headers
)
```

透過 X-Internal-Key 進行服務之間的驗證。

### 5. Session 登入狀態

會員同步成功後，將識別資訊保存至 Session。

```python
request.session["google_sub"] = user_info["sub"]
request.session["member_id"] = member["mid"]
```

前端透過：

```javascript
const response = await fetch("./api/auth/me");
```

取得目前登入狀態。

回傳範例：

```json
{
    "logged_in": true,
    "member_id": 2
}
```

login.js 根據 logged_in 更新登入按鈕、登出按鈕及提示文字。

### 6. 功能存取限制

透過 FastAPI Dependency：

```python
Depends(require_google_login)
```

檢查 Session 是否具有 google_sub 與 member_id。

需要登入的功能包含：

- CSV 資料預覽與品質檢查。
- 模型推論。
- 個人分析歷史紀錄。
- WEB API 文件。

### 7. 登出功能

前端發送：

```http
POST /api/auth/logout
```

後端確認請求來源後，使用：

```python
request.session.clear()
```

清除登入 Session。

前端透過 analysis:logout 自訂事件清除歷史紀錄畫面，並重新取得登入狀態。

### 8. 首頁摘要 API 串接

原本由 WEB 直接提供的首頁摘要資料，改由 DB Summary Router 提供。

summarycard.js 發送 fetch() 請求後，由 WEB 的 fetch_db_api() 向 DB FastAPI 取得 JSON，再回傳至前端更新畫面。

目前摘要 API 使用固定資料，動態摘要列為後續改善項目。

## W15：機器學習實驗平台與歷史紀錄整合

### 1. 平台操作流程調整

根據課堂 Demo 回饋，將原本使用固定模型進行預測的平台，調整為可以自行設定參數及比較結果的機器學習實驗工具。

透過 URL Hash、data-view 及 hidden 屬性管理頁面切換，將網站整理為四個主要功能：

| 頁面 | 功能 |
|---|---|
| 首頁 | 平台介紹 |
| 資料管理 | CSV 上傳、預覽及品質檢查 |
| 實驗分析 | 參數設定、模型訓練及結果比較 |
| 歷史紀錄 | 查詢過去的實驗結果 |

### 2. 動態實驗設定與 API 串接

新增 `experiment.js`，使用 JavaScript DOM 操作動態建立實驗設定欄位，支援新增、移除及重設實驗組，最多可設定五組。

- Model：Logistic Regression
- Threshold：使用者自訂
- Class Weight：None、balanced
- Random State：32631
- Cross Validation：Stratified 5-fold
- Train / Test：80% / 20%

前端使用 FormData 同時傳送 CSV 檔案及實驗參數。

```javascript
const formData = new FormData();

formData.append("file", file);
formData.append("configs", JSON.stringify(configs));
```

透過 Fetch API 發送 POST 請求至 `/api/analysis/experiment`。

後端由 `server.py` 接收資料，解析 JSON 參數後，使用 run_in_threadpool() 呼叫 `experiment.py` 的 run_experiment()，避免模型訓練直接阻塞非同步事件迴圈。

### 3. 模型訓練與運算重用

使用 scikit-learn Pipeline 整合 StandardScaler、OneHotEncoder 與 Logistic Regression。

將資料分為 80% 訓練集及 20% 保留測試集，並在訓練集內執行分層五折交叉驗證。

由於 Class Weight 會影響模型訓練，而 Threshold 僅影響預測結果的分類，因此相同訓練設定可以共用預測分數。

實際測試五組實驗時，只有兩種不同的 Class Weight，模型訓練次數由 25 次減少至 10 次。

### 4. 實驗結果與視覺化

使用 JavaScript 動態建立實驗比較表格，並透過 HTML Canvas 繪製比較圖表。

主要功能：

- 顯示 Accuracy、Precision、Recall、F1-score。
- 支援欄位升冪、降冪及恢復原始順序。
- 標示各項指標最高值。
- 表格與圖表共用排序後的資料。
- 支援實驗備註及 PNG、CSV 下載。

另外新增高風險樣本與可疑因子分析，顯示各組達到判定門檻且驗證分數最高的前五筆資料。

透過 details 與 summary 建立可展開的樣本資訊，呈現實際故障標籤及正向貢獻最高的前三個數值特徵，作為排查參考。

### 5. 實驗資料保存與歷史紀錄

WEB 後端透過 httpx.AsyncClient 呼叫 DB FastAPI，並使用 Session 中的 member_id 識別實驗執行者。

| Method | API | 功能 |
|---|---|---|
| POST | `/api/analysis/experiment` | WEB 執行實驗 |
| GET | `/api/analysis/experiment/history` | WEB 查詢歷史紀錄 |
| POST | `/api/experiments` | DB 保存實驗結果 |
| GET | `/api/experiments` | DB 查詢實驗資料 |

前端透過 `history.js` 查詢目前登入會員最近 10 次實驗紀錄。

為了減少重複程式碼，將 renderExperimentResult() 設計為可指定顯示容器的共用函式。

```javascript
// 本次實驗結果
renderExperimentResult(data);

// 歷史實驗結果
renderExperimentResult(item, historyResult);
```

歷史紀錄可以直接重新呈現已保存的比較表格、圖表及可疑因子，不需要重新訓練模型。

### 6. 實際測試結果

使用 AI4I 2020 共 10,000 筆資料，設定三組實驗進行比較。

| 組別 | Threshold | Weight | Accuracy | Precision | Recall | F1-score |
|---|---:|---|---:|---:|---:|---:|
| A | 0.5 | None | 96.99% | 73.76% | 16.94% | 27.19% |
| B | 0.5 | balanced | 81.77% | 13.34% | 79.70% | 22.86% |
| C | 0.3 | None | 96.90% | 56.64% | 36.15% | 43.95% |

以上為訓練集內五折交叉驗證的平均結果，尚未使用保留測試集進行最終評估。

測試確認參數設定、圖表排序、結果下載、可疑因子呈現、資料庫保存及歷史紀錄查詢均可正常操作。

### 7. 專案方向調整與目前實作範圍

原始提案以製程異常預測及可疑因子排序為主要功能，後續根據老師的課堂回饋，將平台調整為自己可以操作的機器學習實驗工具，作為未來研究及模型比較的基礎。

目前以 AI4I 2020 為實驗資料集，提供 CSV 品質檢查、參數設定、模型訓練、交叉驗證、結果比較、高風險樣本分析及歷史紀錄查詢。

原有固定模型推論程式仍保留，目前網站主要使用包含故障標籤的資料進行實驗分析。

可疑因子排名目前以個別高風險樣本的特徵貢獻為主，提供優先排查方向，不代表已確認的故障原因。

實驗備註目前可用於結果下載，尚未同步保存至實驗資料庫。

後續預計擴充：

- 不同機器學習模型的比較。
- 整體可疑因子排名與混淆矩陣視覺化。
- 實驗備註保存與修改。
- 完整資料集版本管理及保留測試集評估。

### 8. 本週學習心得

本週將 HTML、CSS、JavaScript、DOM 操作、Fetch API、Session 與 FastAPI 整合至實際專案。

透過實驗結果與歷史紀錄的整合，我了解到前後端資料格式的一致性會影響程式的重用性。另外，區分模型訓練參數與判定門檻，也能減少不必要的模型訓練，提升實驗效率。