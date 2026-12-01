const startButton = document.getElementById("startButton");  
//const：建立一個不會重新指定的變數
//startButton：我們替這個變數取的名稱
//document：代表目前這份 HTML 網頁
//getElementById(...)：依照 id 尋找 HTML 元素
//"startButton"：對應按鈕的 id="startButton"

const csvFileInput = document.getElementById("csvFile");  //csvFileInput：代表 HTML 的 CSV 檔案輸入欄位
const fileStatus = document.getElementById("fileStatus");  //fileStatus：代表顯示資料狀態的 <p>
const analysisStatus = document.getElementById("analysisStatus");  //analysisStatus：代表顯示分析狀態的 <p>
const summaryCards = document.querySelectorAll(".summary-card");  //summaryCards：代表所有的 summary-card 元素，querySelectorAll() 會回傳一個陣列
const summaryDetailTitle = document.getElementById("summaryDetailTitle");  //取得摘要詳情的標題元素
const summaryDetailText = document.getElementById("summaryDetailText");  //取得摘要詳情的說明文字元素
const analysisForm = document.getElementById("analysisForm");  //取得分析表單元素
const formMessage = document.getElementById("formMessage");  //取得表單訊息顯示元素
const engineerNoteInput = document.getElementById("engineerNote");  //取得工程師備註輸入欄位元素
const loginMessage = document.getElementById("loginMessage");  //取得登入狀態文字
const googleLoginButton = document.getElementById("googleLoginButton");  //取得模擬 Google 登入按鈕
const storageNicknameInput = document.getElementById("storageNickname");  //測試暱稱輸入欄位
const saveLocalButton = document.getElementById("saveLocalButton");  //LocalStorage 儲存按鈕
const saveSessionButton = document.getElementById("saveSessionButton");  //SessionStorage 儲存按鈕
const saveCookieButton = document.getElementById("saveCookieButton");  //Cookie 儲存按鈕
const readStorageButton = document.getElementById("readStorageButton");  //讀取全部按鈕
const clearStorageButton = document.getElementById("clearStorageButton");  //清除全部按鈕
const storageMessage = document.getElementById("storageMessage");  //顯示測試結果
const startServerSessionButton = document.getElementById("startServerSessionButton");  //建立後端 Session 按鈕
const checkServerSessionButton = document.getElementById("checkServerSessionButton");  //檢查後端 Session 按鈕
const logoutServerSessionButton = document.getElementById("logoutServerSessionButton");  //刪除後端 Session 按鈕
const serverSessionMessage = document.getElementById("serverSessionMessage");  //顯示後端 Session 測試結果
const csvPreviewMessage = document.getElementById("csvPreviewMessage");  //CSV資料預覽內容
const csvColumnTags = document.getElementById("csvColumnTags");  //CSV欄位標籤
const logoutButton = document.getElementById("logoutButton");
const csvQualityMessage = document.getElementById("csvQualityMessage");
const loginNotice = document.getElementById("loginNotice");
const continueGoogleLogin = document.getElementById("continueGoogleLogin");
const predictButton = document.getElementById("predictButton");
const predictionResult = document.getElementById("predictionResult");
const predictHint = document.getElementById("predictHint");

function getStorageNickname() { //統一取得並檢查測試暱稱
    const nickname = storageNicknameInput.value.trim();

    if (!nickname) {
        storageMessage.textContent = "請先輸入測試暱稱";
        return null;  //沒有輸入時回傳 null，停止儲存
    }
    return nickname;
}

function saveToLocalStorage() {
    const nickname = getStorageNickname();

    if (nickname === null) {
        return;
    }

    localStorage.setItem("process_anomaly_nickname", nickname);  //將資料保存至瀏覽器  //localStorage.getItem()：讀取 LocalStorage

    storageMessage.textContent = `已將「${nickname}」儲存至 LocalStorage`;
}  //LocalStorage 的資料重新整理或關閉分頁後通常仍會保留

saveLocalButton.addEventListener("click", saveToLocalStorage);

function saveToSessionStorage() {
    const nickname = getStorageNickname();

    if(nickname === null) {
        return;
    }

    sessionStorage.setItem("process_anomaly_nickname", nickname);  //sessionStorage.getItem()：讀取 SessionStorage

    storageMessage.textContent = `已將「${nickname}」儲存至 SessionStorage`;
}  //SessionStorage：只屬於目前分頁的工作階段，關閉該分頁後通常會清除

saveSessionButton.addEventListener("click", saveToSessionStorage);

function saveToCookie() {
    const nickname = getStorageNickname();

    if (nickname === null) {
        return;
    }

    document.cookie = `process_anomaly_nickname=${encodeURIComponent(nickname)}; ` + "Path=/; Max-Age=3600; SameSite=Lax";
    //document.cookie:取得目前 JavaScript 可以讀取的 Cookie 字串
    // // encodeURIComponent()：把中文及特殊字元轉成適合放入 Cookie 的格式
    //Path=/：整個網站路徑都能使用這筆 Cookie  //SameSite=Lax：限制部分跨站請求自動附帶 Cookie，降低部分 CSRF 風險

    storageMessage.textContent = `已將「${nickname}」儲存至 Cookie`;
}

saveCookieButton.addEventListener("click", saveToCookie);

function getCookieValue(cookieName) {
    const prefix = `${cookieName}=`;

    const matchedCookie = document.cookie.split(";").find(function(cookieItem){return cookieItem.startsWith(prefix);});
    //.split("; ")：把多筆 Cookie 分開  //.find()：尋找指定名稱的 Cookie

    if(!matchedCookie) {
        return null;
    }

    return decodeURIComponent(matchedCookie.substring(prefix.length));  //decodeURIComponent()：將 Cookie 中編碼過的中文還原
}

function readAllStorage() {
    const localValue = localStorage.getItem("process_anomaly_nickname");  //讀取 LocalStorage

    const sessionValue = sessionStorage.getItem("process_anomaly_nickname");  //讀取 SessionStorage

    const cookieValue = getCookieValue("process_anomaly_nickname");

    storageMessage.textContent =
        `LocalStorage：${localValue ?? "無資料"}|` +
        `SessionStorage：${sessionValue?? "無資料"}|` +
        `Cookie：${cookieValue ?? "無資料"}`;
}  //?? "無資料"：如果讀到 null，畫面改顯示「無資料」

readStorageButton.addEventListener("click", readAllStorage);

function clearAllStorage(){
    localStorage.removeItem("process_anomaly_nickname");  //removeItem()：依照 Key 刪除 Web Storage 中的資料
    sessionStorage.removeItem("process_anomaly_nickname");

    document.cookie = "process_anomaly_nickname=; " + "Path=/ Max-Age=0; SameSite=Lax";
    //刪除 Cookie 時，必須使用相同的 Cookie 名稱與 Path  //Max-Age=0：告訴瀏覽器讓 Cookie 立即到期

    storageNicknameInput.value = "";  //清空畫面的輸入欄位
    storageMessage.textContent = "已清除 LocalStorage、SessionStorage 與 Cookie";
}  //只刪除本次測試使用的資料，不會清除網站其他儲存內容

clearStorageButton.addEventListener("click", clearAllStorage);

//點擊按鈕後向後端建立 Session
async function startServerSession() {  //宣告一個非同步函式，意思是裡面可能要等後端回應，不能直接同步完成
    serverSessionMessage.textContent = "正在建立後端 Session...";

    try {  //裡面執行可能會失敗的程式
        const response = await fetch("./api/session/start", {  //await:表示等它完成才往下執行
            method: "POST",
            credentials: "same-origin"
        });  //credentials: "same-origin"：允許同一來源的請求接收及傳送 Cookie

        const data = await readJson(response);  //讀取回應內容，並轉成 JSON 物件

        serverSessionMessage.textContent = data.message;  //把後端回傳的訊息顯示在畫面上
        console.log("建立後端 Session：", data);  //在瀏覽器 console 印出這次請求的回應，方便除錯
    } catch (error) {  //是錯誤處理：如果請求失敗，就執行錯誤訊息
        console.error("建立後端 Session 失敗：", error);
        serverSessionMessage.textContent = "建立後端 Session 失敗";
    }
}

startServerSessionButton.addEventListener("click", startServerSession);

async function checkServerSession() {
    serverSessionMessage.textContent = "正在檢查後端 Session...";

    try {
        const response = await fetch("./api/session/check", {
            method: "GET",
        credentials: "same-origin"
    });  ////瀏覽器會自動將同一來源的 Cookie 傳給後端

    const data = await readJson(response);

    serverSessionMessage.textContent = data.message;
    console.log("檢查後端 SEssion：", data);
    } catch (error) {
        console.error("檢查後端 Session 失敗：", error);
        serverSessionMessage.textContent = "檢查後端 Session 失敗";
    }
}

checkServerSessionButton.addEventListener("click", checkServerSession);

async function logoutServerSession() {
    serverSessionMessage.textContent = "正在刪除後端 Session...";

    try{
        const response = await fetch("./api/session/logout", {
            method: "POST",
            credentials: "same-origin"
        });

        const data = await readJson(response);

        serverSessionMessage.textContent = data.message;
        console.log("刪除後端 Session：", data);
    } catch (error) {
        console.error("刪除後端 Session 失敗：", error);
        serverSessionMessage.textContent = "刪除後端 Session 失敗"
    }
}

logoutServerSessionButton.addEventListener("click", logoutServerSession);

googleLoginButton.addEventListener("click", function() {
    loginNotice.showModal();
});

continueGoogleLogin.addEventListener("click", function() {
    const mode = window.location.origin === "http://localhost:7777"
        ? "local"
        : "demo";

    window.location.href = `./auth/google/login?mode=${mode}`;
});

async function loadLoginStatus() {
    try {
        const response = await fetch("./api/auth/me");
        const data = await readJson(response);
        googleLoginButton.hidden = data.logged_in;
        logoutButton.hidden = !data.logged_in;

        loginMessage.textContent = data.logged_in
            ? "已使用學校 Google 帳號登入"
            : "目前尚未登入 Google";
    } catch (error) {
        console.error("無法確認登入狀態:", error);
        loginMessage.textContent = "無法確認登入狀態，請重新整理";
    }
}

document.addEventListener("DOMContentLoaded", loadLoginStatus);

async function readJson(response) {  //readJson：統一檢查 HTTP 狀態並解析 JSON

    if (!response.ok) {  //HTTP 狀態不是 200~299，表示請求失敗
        throw new Error(`HTTP error! status: ${response.status}`);
    }

   const data = await response.json();  //使用共用函式檢查 HTTP 狀態並解析 JSON

    return data;  //把解析完成的資料交回呼叫這個函式的地方
}

logoutButton.addEventListener("click", async function() {
    try {
        const response = await fetch("./api/auth/logout", { method: "POST"});
        await readJson(response);
        await loadLoginStatus();
    } catch (error) {
        loginMessage.textContent = `登出失敗：${error.message}`;
    }
});


function renderSummaryCards(cards) {  //renderSummaryCards：將 API 回傳的卡片資料顯示到網頁

    cards.forEach(function (card) {  //forEach：逐筆處理 cards 陣列中的卡片資料

        const valueElement = document.getElementById(card.element_id);  //使用 API 提供的 element_id 找到對應的 <p>

        if (!valueElement) {  //如果 HTML 中找不到對應元素，就記錄警告並跳過這一筆

            console.warn(`找不到元素：${card.element_id}`);
            return;
        }

        const cardElement = valueElement.closest(".summary-card");  //closest()：從目前元素往外尋找最近的 summary-card

        const titleElement = cardElement.querySelector("h3");  //在該張卡片中尋找 <h3> 標題

        titleElement.textContent = card.name;  //使用 API 的 name 更新卡片標題

        valueElement.textContent = card.value;  //使用 API 的 value 更新卡片內容
    });
}

function renderSummaryDetail(detail) {  //renderSummaryDetail：將詳細資料 API 的 JSON 顯示到網頁

    summaryDetailTitle.textContent = detail.title;  //使用 API 回傳的 title 更新詳情標題

    summaryDetailText.textContent = detail.description;  //使用 API 回傳的 description 更新詳情內容

}

async function loadSummaryDetail(elementId) {  //loadSummaryDetail：依照卡片的 elementId 取得詳細資料

    summaryDetailTitle.textContent = "摘要詳情";
    summaryDetailText.textContent = "正在載入詳細資料...";
    //請求開始前先顯示載入狀態
    try {
        const response = await fetch(
            `./api/summary/${encodeURIComponent(elementId)}`
        );  //將 elementId 放進 API 網址; encodeURIComponent() : 避免特殊字元破壞網址格式

        const detail = await readJson(response);  //使用共用的 readJson() 檢查 HTTP 並解析 JSON

        console.log("摘要詳情：", detail);  //在 Console 顯示 API 回傳資料

        renderSummaryDetail(detail);  //將詳細資料交給 Render 函式更新 DOM

    } catch (error) {
        console.error("摘要詳情載入失敗：", error);  //在 Console 顯示詳細錯誤

        summaryDetailTitle.textContent = "載入失敗";
        summaryDetailText.textContent = "無法取得摘要詳情，請稍後再試。";  //在畫面上顯示簡單的錯誤訊息
    }
}

async function loadSummary() {  //loadSummary：向後端取得摘要資料，並更新三張卡片

    try {  //try：執行可能發生錯誤的 API 請求

        const response = await fetch("./api/summary");  //向同一個 FastAPI 網站的 /api/summary 發送 GET Request
        //沒有指定 method 時，預設使用 GET

        const data = await readJson(response);  //呼叫 readJson() 檢查 HTTP 狀態並解析 JSON

        console.log("摘要資料：", data);  //在 Console 顯示完整資料，方便確認 API 回傳內容

        renderSummaryCards(data.cards);  //取出 JSON 中的 cards 陣列，交給 Render 函式更新畫面
    } catch (error) {  //catch：接收 fetch、HTTP 或 JSON 解析過程中的錯誤

        console.error("摘要資料載入失敗：", error);  //在 Console 顯示詳細錯誤

        analysisStatus.textContent = "摘要資料載入失敗";  //在畫面上顯示簡單的錯誤訊息
    }
}


function updateFileStatus() {  //建立一個函式，名稱為 updateFileStatus
    const selectedFile = csvFileInput.files[0];  //取得使用者選擇的第一個檔案

    if (selectedFile) {  //如果使用者有選擇檔案
        fileStatus.textContent = `已選擇: ${selectedFile.name}`;  //更新顯示的文字，使用模板字串
    } else {  //如果使用者沒有選擇檔案
        fileStatus.textContent = "尚未上傳資料";  //顯示尚未上傳資料
    }
}

// 監聽 CSV 檔案輸入欄位的變化
csvFileInput.addEventListener("change", updateFileStatus);

async function updateAnalysisStatus(selectedFile, engineerNote) {  //建立一個函式，名稱為 updateAnalysisStatus;async：表示這個函式裡會有需要等待的非同步操作
    analysisStatus.textContent = "正在進行後端驗證...";  //更新顯示的文字為...

    try {
        const response = await fetch("./api/analysis/validate", {  //fetch()：前端用來發送 HTTP 請求的 API
            method: "POST",  //指定使用 POST 方法
            headers: {
                "Content-Type": "application/json",  //告訴後端，請求內容是 JSON
            },
            body: JSON.stringify({  //將 JavaScript 物件轉換成 JSON 字串，，放進請求的 body
                file_name: selectedFile.name,  //將使用者選擇的檔案名稱傳給後端
                engineer_note: engineerNote,  //將工程師備註傳給後端
            }),
        });

        const data = await response.json();  //response.json()：把 JSON 回應解析成 JavaScript 資料;data：儲存解析完成的資料

        if (!response.ok) {
            throw new Error(data.detail || `HTTP ${response.status}`);  //如果 HTTP 狀態不是 200~299，拋出錯誤，並使用 API 回傳的 detail 訊息
        }

        analysisStatus.textContent = data.message;  //data.message：取得回傳資料中的 message ;將 message 顯示在網頁的分析狀態卡片
        console.log("後端驗證結果：", data);  //將 API 回傳資料顯示在瀏覽器 Console，方便檢查

    } catch (error) {  //catch：接收 try 中發生的錯誤
        console.error("後端驗證失敗：", error);  //將詳細錯誤顯示在 Console，方便開發者除錯
        analysisStatus.textContent = `驗證失敗：${error.message}`;  //在網頁上顯示簡單的失敗訊息
    }
}

//若有檢查資料有問題，呈現方式
function showCsvQuality(quality) {
    csvQualityMessage.replaceChildren();

    if (!quality) {
        csvQualityMessage.textContent = "未取得資料品質檢查結果";
        return;
    }

    const problems = [];

    if (quality.missing_columns.length > 0) {
        problems.push([`缺少必要欄位：${quality.missing_columns.join("、")}`]);
    }

    if (quality.duplicate_columns.length > 0) {
        problems.push([`欄位名稱重複：${quality.duplicate_columns.join("、")}`]);
    }

    if (quality.wrong_width_rows > 0) {
        problems.push([`${quality.wrong_width_rows} 筆資料的欄位數與表頭不符`]);
    }

    for (const [column, issue] of Object.entries(quality.column_issues)) {
        const details = [];

        if (issue.missing > 0) details.push(`${issue.missing} 筆缺值`);
        if (issue.invalid > 0) details.push(`${issue.invalid} 筆無效值`);
        if (details.length === 0) continue;

        const tag = document.createElement("span");  //span 單獨包住欄位名稱，所以可以只替那個名稱上色
        tag.className = "csv-column-tag csv-column-tag--invalid";
        tag.textContent = column;

        problems.push([tag, ` 有 ${details.join("、")}`]);
    }

    if (problems.length === 0) {
        csvQualityMessage.textContent = "資料品質檢查通過：未發現欄位或格式問題。";
        return;
    }

    csvQualityMessage.append("資料品質檢查未通過：");

    problems.forEach((parts, index) => {
        if (index > 0) csvQualityMessage.append("；");
        csvQualityMessage.append(...parts);
    });

    csvQualityMessage.append("。");
}

//CSV 資料預覽呈現內容
async function previewCsv(selectedFile) {
    const version = ++checkVersion;
    checkedFile = null;
    predictHint.textContent = csvFileInput.files.length > 0
    ? "請先按「檢查資料」，通過後才能執行分析。"
    : "請先選擇 CSV，再按「檢查資料」。";
    updatePredictButton();

    csvPreviewMessage.textContent = "正在讀取 CSV...";
    csvColumnTags.replaceChildren();
    csvQualityMessage.textContent = "";
    predictionResult.textContent = "";
    predictHint.textContent = "正在檢查資料…";

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
        const response = await fetch("./api/analysis/preview", {
            method: "POST",
            body: formData,
        });
        const data = await response.json();

        // 換檔或重新檢查後，不採用較早的回應
        if (version !== checkVersion) return;

        if (!response.ok) {
            throw new Error(
                typeof data.detail === "string" ? data.detail : "無法讀取 CSV"
            );
        }

        csvPreviewMessage.textContent =
            `資料筆數：${data.row_count} 筆｜共 ${data.columns.length} 個欄位`;  //CSV 資料共幾筆

        for (const column of data.columns) {  //欄位標籤呈現方式
            const tag = document.createElement("span");
            tag.className = "csv-column-tag";
            tag.textContent = column;

            const invalidCount = data.quality?.column_issues?.[column]?.invalid ?? 0;

            if (invalidCount > 0) {
                tag.classList.add("csv-column-tag--invalid");
                tag.textContent = `${column}（${invalidCount} 筆無效）`;
            }

            csvColumnTags.append(tag);
        }
        showCsvQuality(data.quality);

        const quality = data.quality;
        const passed = quality
            && quality.missing_columns.length === 0
            && quality.duplicate_columns.length === 0
            && quality.wrong_width_rows === 0
            && Object.values(quality.column_issues).every(
                issue => issue.missing === 0 && issue.invalid === 0
            );

        if (passed) {
            checkedFile = selectedFile;
            updatePredictButton();
            predictHint.textContent = "資料品質檢查通過，可以執行分析。";
        } else {
            predictHint.textContent = "資料品質檢查未通過。請依上方提示修正 CSV，再重新檢查。";
        }
    } catch (error) {
        if (version !== checkVersion) return;
        csvPreviewMessage.textContent = `預覽失敗：${error.message}`;
        predictHint.textContent = "未能完成檢查，請查看上方訊息後重試。";
    }
}

analysisForm.addEventListener("submit", function (event) {  //監聽分析表單的提交事件
    event.preventDefault();  //阻止瀏覽器預設表單提交行為並重新整理頁面

    const selectedFile = csvFileInput.files[0];  //取得使用者選擇的第一個檔案

    if (!selectedFile) {  //若 user 沒有選擇檔案
        formMessage.textContent = "請先選擇 CSV 檔案";
        return;
    }

    if (!selectedFile.name.toLowerCase().endsWith(".csv")) {  //如果使用者沒有選擇 CSV 檔案
        formMessage.textContent = "檔案格式錯誤，請選擇 CSV 檔案";  //在網頁上顯示錯誤訊息
        return;
    }

    const engineerNote = engineerNoteInput.value.trim();  //value:取得輸入內容  //trim()：移除文字前後的空白  //取得工程師備註欄位的值，並去除前後空白

    if (engineerNote.length > 0 && engineerNote.length < 5) {  //如果工程師備註欄位有值且長度小於 5
        formMessage.textContent = "工程師備註若有填寫至少需要 5 個字元";  //在網頁上顯示錯誤訊息
        return;
    }

    formMessage.textContent = "";
    previewCsv(selectedFile);
});

const themeButton = document.getElementById("themeButton");  //getElementById("themeButton")：找到剛建立的深色模式按鈕


themeButton.addEventListener("click", function () {  //addEventListener("click", ...)：監聽按鈕點擊
    const darkModeEnabled = document.body.classList.toggle("dark-mode");
    //document.body：取得網頁的 <body>
    //classList.toggle("dark-mode")：若沒有這個 class 就加入；已經有就移除
    //toggle() 會回傳目前是否已經有 dark-mode

    if (darkModeEnabled) {  //if 判斷目前是不是深色模式
        themeButton.textContent = "切換淺色模式";  //textContent 修改按鈕顯示的文字
    } else {
        themeButton.textContent = "切換深色模式";
    }
});

function selectSummaryCard(selectedCard) {  //建立一個函式，名稱為 selectSummaryCard，參數為 selectedCard
    summaryCards.forEach(function (card) {  //forEach()：對陣列中的每個元素執行一次指定的函式
        card.classList.remove("is-selected");  //移除 is-selected class，讓所有卡片恢復原本樣式
    });

    selectedCard.classList.add("is-selected");  //對被點擊的卡片加入 is-selected class，改變樣式
}

summaryCards.forEach(function (card) {  //對每個 summary-card 元素執行以下函式
    card.addEventListener("click", function () {  //監聽每個卡片的點擊事件
        selectSummaryCard(card);  //呼叫 selectSummaryCard 函式，傳入被點擊的卡片
        const statusElement = card.querySelector("p");  //取得目前卡片中 <p> 元素，其 id 對應 API 的 element_id

        if (!statusElement) {  //若卡片中找不到 <p> 元素，顯示警告並停止這次操作

            console.warn("卡片中找不到狀態元素");
            return;
        }

        loadSummaryDetail(statusElement.id);  //使用 <p> 元素的 id 請求該卡片的詳細資料
    });
});

document.addEventListener("DOMContentLoaded", loadSummary);  //DOMContentLoaded：HTML 結構載入完成時觸發
//這個事件發生後，才執行 loadSummary 取得摘要資料

let checkedFile = null;
    let checkVersion = 0;
    let isPredicting = false;

    function updatePredictButton() {
        predictButton.disabled = isPredicting
            || !checkedFile
            || checkedFile !== csvFileInput.files[0];
    }

    csvFileInput.addEventListener("change", function () {
        checkVersion += 1;
        checkedFile = null;
        csvPreviewMessage.textContent = "";
        csvColumnTags.replaceChildren();
        csvQualityMessage.textContent = "";
        predictionResult.textContent = "";
        updatePredictButton();
    });

predictButton.addEventListener("click", async function () {
    const file = csvFileInput.files[0];

    if (!file) {
        predictionResult.textContent = "請先選擇 CSV 檔案。";
        return;
    }

    const formData = new FormData();
    formData.append("file", file);

    const version = checkVersion;
    isPredicting = true;
    updatePredictButton();
    predictionResult.textContent = "正在執行分析…";


    try {
        const response = await fetch("./api/analysis/predict", {
            method: "POST",
            body: formData,
        });
        const data = await response.json();
        if (version !== checkVersion) return;

        if (!response.ok) {
            const message = typeof data.detail === "string"
                ? data.detail
                : "無法執行分析，請確認 CSV 欄位是否正確。";
            throw new Error(message);
        }

        const lines = [
            `分析筆數：${data.row_count}`,
            `疑似故障筆數：${data.flagged_count}`,
            `判定門檻：${Number(data.threshold).toFixed(3)}`,
        ];

        if (data.top_flagged.length > 0) {
            lines.push("", "故障分數最高的疑似紀錄（最多 5 筆）：");
            for (const item of data.top_flagged) {
                lines.push(
                    `第 ${item.row_number} 筆：${item.failure_score.toFixed(4)}`
                );
            }
        }

        predictionResult.textContent = lines.join("\n");
    } catch (error) {
        if (version !== checkVersion) return;
        predictionResult.textContent = `分析失敗：${error.message}`;
    } finally {
        isPredicting = false;
        updatePredictButton();
    }
});