const startButton = document.getElementById("startButton");  
//const：建立一個不會重新指定的變數
//startButton：我們替這個變數取的名稱
//document：代表目前這份 HTML 網頁
//getElementById(...)：依照 id 尋找 HTML 元素
//"startButton"：對應按鈕的 id="startButton"
const themeButton = document.getElementById("themeButton");  //getElementById("themeButton")：找到剛建立的深色模式按鈕
const csvFileInput = document.getElementById("csvFile");  //csvFileInput：代表 HTML 的 CSV 檔案輸入欄位
const fileStatus = document.getElementById("fileStatus");  //fileStatus：代表顯示資料狀態的 <p>
const analysisStatus = document.getElementById("analysisStatus");  //analysisStatus：代表顯示分析狀態的 <p>
const analysisForm = document.getElementById("analysisForm");  //取得分析表單元素
const formMessage = document.getElementById("formMessage");  //取得表單訊息顯示元素
const engineerNoteInput = document.getElementById("engineerNote");  //取得工程師備註輸入欄位元素
const csvPreviewMessage = document.getElementById("csvPreviewMessage");  //CSV資料預覽內容
const csvColumnTags = document.getElementById("csvColumnTags");  //CSV欄位標籤
const csvQualityMessage = document.getElementById("csvQualityMessage");  //資料品質檢查結果
const predictButton = document.getElementById("predictButton");  //執行分析按鈕
const thresholdInput = document.getElementById("thresholdInput");  //取得判定門檻輸入欄位
const predictionResult = document.getElementById("predictionResult");  //本次分析結果呈現區
const predictHint = document.getElementById("predictHint");  //資料分析最下方，下一步的提示

//共用的 JSON 回應處理，登入狀態和摘要 API 等流程共用
async function readJson(response) {  //readJson：統一檢查 HTTP 狀態並解析 JSON

    if (!response.ok) {  //HTTP 狀態不是 200~299，表示請求失敗  //成功狀態時，response.ok 是 true
        throw new Error(`HTTP error! status: ${response.status}`);  //HTTP 錯誤時，throw new Error(...) 主動建立並拋出錯誤
    }

   const data = await response.json();  //使用共用函式檢查 HTTP 狀態並解析 JSON

    return data;  //把解析完成的資料交回呼叫這個函式的地方
}

//切換日夜模式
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

//檢查資料按鈕事件，先檢查選擇檔案的格式
analysisForm.addEventListener("submit", function (event) {  //監聽分析表單的提交事件
    event.preventDefault();  //阻止瀏覽器預設表單提交行為並重新整理頁面

    const selectedFile = csvFileInput.files[0];  //取得使用者選擇的第一個檔案
    //檢查有無選檔
    if (!selectedFile) {  //若 user 沒有選擇檔案
        formMessage.textContent = "請先選擇 CSV 檔案";
        return;
    }
    //檢查檔案格式
    if (!selectedFile.name.toLowerCase().endsWith(".csv")) {  //如果使用者不是選擇 CSV 檔案
        formMessage.textContent = "檔案格式錯誤，請選擇 CSV 檔案";  //在網頁上顯示錯誤訊息
        return;
    }
    //檢查有無備註
    const engineerNote = engineerNoteInput.value.trim();  //value:取得輸入內容  //trim()：移除文字前後的空白  //取得工程師備註欄位的值，並去除前後空白

    if (engineerNote.length > 0 && engineerNote.length < 5) {  //如果工程師備註欄位有值且長度小於 5
        formMessage.textContent = "工程師備註若有填寫至少需要 5 個字元";  //在網頁上顯示錯誤訊息
        return;
    }

    formMessage.textContent = "";  //檢查通過後
    previewCsv(selectedFile);  //呼叫 previewCsv()，上傳 CSV 並顯示資料品質結果
});

//CSV 資料預覽呈現內容，這裡真正送出檔案，上傳 CSV 並顯示資料品質檢查結果
async function previewCsv(selectedFile) {
    const version = ++checkVersion;  //增加 checkVersion， 用來辨認這次檢查是否已過期
    checkedFile = null;  //清除 checkedFile
    predictHint.textContent = csvFileInput.files.length > 0
    ? "請先按「檢查資料」，通過後才能執行分析。"
    : "請先選擇 CSV，再按「檢查資料」。";
    updatePredictButton();  //先停用"執行分析"按鈕，check 檔案一致

    csvPreviewMessage.textContent = "正在讀取 CSV...";
    csvColumnTags.replaceChildren();  //replaceChildren() 沒有傳入新元素，因此會移除 csvColumnTags 裡所有舊的子元素，也就是清掉上次建立的欄位標籤
    csvQualityMessage.textContent = "";  //把資料品質訊息清成空字串
    predictionResult.textContent = "";  //清除上次的分析結果
    predictHint.textContent = "正在檢查資料…";

    const formData = new FormData();  //FormData 建立可以傳送檔案的表單資料
    formData.append("file", selectedFile);  //append("file", selectedFile) 將檔案放進名為 file 的欄位

    try {
        const response = await fetch("./api/analysis/preview", {  //發送 POST 請求，將檔案送到預覽 API
            method: "POST",
            body: formData,
        });
        const data = await response.json();  //解析回應、處理失敗

        // 換檔或重新檢查後，不採用較早的回應
        if (version !== checkVersion) return;

        if (!response.ok) {  //若檢查 HTTP 狀態伺服器回傳錯誤
            throw new Error(  //throw 會把控制流程交給下面的 catch
                typeof data.detail === "string" ? data.detail : "無法讀取 CSV"
            );  //如果 detail 不是字串，就顯示一般錯誤訊息
        }

        csvPreviewMessage.textContent =
            `資料筆數：${data.row_count} 筆｜共 ${data.columns.length} 個欄位`;  //CSV 資料共幾筆

        for (const column of data.columns) {  //欄位標籤呈現方式 ; for...of 逐一處理陣列中的欄位名稱
            const tag = document.createElement("span");  //動態建立 HTML 元素
            tag.className = "csv-column-tag";  //欄位做成標籤
            tag.textContent = column;


            const invalidCount = data.quality?.column_issues?.[column]?.invalid ?? 0;
            //?. 如果前面的值是 null 或 undefined，就停止往下取值，不直接報錯 ; ?? 0 若左側結果為 null 或 undefined，就用 0

            if (invalidCount > 0) {
                tag.classList.add("csv-column-tag--invalid");
                tag.textContent = `${column}（${invalidCount} 筆無效）`;
            }

            csvColumnTags.append(tag);  //append() 把新元素放進既有容器
        }
        showCsvQuality(data.quality);  //整理回應中的品質問題

        const quality = data.quality;
        const passed = quality
            && quality.missing_columns.length === 0
            && quality.duplicate_columns.length === 0
            && quality.wrong_width_rows === 0
            && Object.values(quality.column_issues).every(  //Object.values(quality.column_issues) 取得各欄位問題物件的陣列 ; .every(...) 檢查陣列中每一個項目是否都符合條件
                issue => issue.missing === 0 && issue.invalid === 0  //issue => ... 是箭頭函式，等同於「拿每一欄的 issue 來檢查」
            );  //&& 表示「所有條件都成立才通過」

        if (passed) {  //通過
            checkedFile = selectedFile;  //哪一個檔案剛通過檢查
            updatePredictButton();  //重新判斷分析按鈕是否可用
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

    let checkedFile = null;
    let checkVersion = 0;
    let isPredicting = false;

    function updatePredictButton() {

    predictButton.disabled = isPredicting
        || !checkedFile
        || checkedFile !== csvFileInput.files[0];

    //同步更新實驗按鈕
    if (typeof updateExperimentButton === "function") {

        updateExperimentButton();
    }
}

    csvFileInput.addEventListener("change", function () {  //選擇新檔案時
        checkVersion += 1;
        checkedFile = null;  //舊檔案的通過狀態會失效
        csvPreviewMessage.textContent = "";
        csvColumnTags.replaceChildren();
        csvQualityMessage.textContent = "";
        predictionResult.textContent = "尚未執行分析";
        updatePredictButton();
    });

//傳送檔名和工程師備註 (目前沒有成功連到)\\\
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

//若檢查資料有問題，呈現方式
function showCsvQuality(quality) {
    csvQualityMessage.replaceChildren();

    if (!quality) {
        csvQualityMessage.textContent = "未取得資料品質檢查結果";
        return;
    }

    const problems = [];  //陣列收集問題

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

        const tag = document.createElement("span");  //span 單獨包住欄位名稱，所以可以只替那個名稱上色 ; createElement() 用來建立標籤
        tag.className = "csv-column-tag csv-column-tag--invalid";
        tag.textContent = column;

        problems.push([tag, ` 有 ${details.join("、")}`]);
    }

    if (problems.length === 0) {
        csvQualityMessage.textContent = "資料品質檢查通過：未發現欄位或格式問題。";
        return;
    }

    csvQualityMessage.append("資料品質檢查未通過：");

    problems.forEach((parts, index) => {  //problems 陣列收集問題，再把結果寫入 csvQualityMessage
        if (index > 0) csvQualityMessage.append("；");
        csvQualityMessage.append(...parts);
    });

    csvQualityMessage.append("。");
}

//分析結果呈現，把結果變成摘要和優先清單
function renderPredictionResult(data) {  //接收後端回傳的 data
    predictionResult.replaceChildren();  //清掉上輪 result

    const summary = document.createElement("p");
    summary.textContent =  //建立摘要段落
        `分析筆數：${data.row_count} 筆｜` +  //模板字串 ${...} 可以把變數插入文字
        `疑似故障：${data.flagged_count} 筆｜` +
        `判定門檻：${Number(data.threshold).toFixed(3)}`;  //Number(...).toFixed(3) 把門檻轉成數字並顯示到小數三位
    predictionResult.append(summary);

    // 顯示本次分析的歷史紀錄儲存狀態
    const saveStatus = document.createElement("p");

    if (data.history_saved === true) {
        saveStatus.textContent =
            `已儲存至歷史紀錄（分析編號：${data.run_id}）`;
    } else {
        saveStatus.textContent =
            "分析已完成，但未儲存至歷史紀錄。";
    }

    predictionResult.append(saveStatus);

    if (data.top_flagged.length === 0) {  //就顯示沒有疑似紀錄
        const message = document.createElement("p");
        message.textContent = "本次模型未標記疑似故障紀錄。";
        predictionResult.append(message);
        return;  //用 return 提早結束，不再建立空表格
    }

    const table = document.createElement("table");
    table.createCaption().textContent = "優先排查清單（依故障分數排序，最多 5 筆）";

    const header = table.createTHead().insertRow();
    for (const label of ["CSV 資料筆次", "故障分數", "可疑因子"]) {
        const cell = document.createElement("th");
        cell.scope = "col";
        cell.textContent = label;
        header.append(cell);
    }

    const body = table.createTBody();
    for (const item of data.top_flagged) {
        const row = body.insertRow();
        row.insertCell().textContent = `第 ${item.row_number} 筆`;
        row.insertCell().textContent = Number(item.failure_score).toFixed(4);  //寫入故障分數，到小數四位

    const factorCell = row.insertCell();  //查看可疑因子

    if (Array.isArray(item.top_factors)) {  //先確認後端給的值是不是陣列 ; detail 和 summary 變成可展開內容
        const details = document.createElement("details");
        const summary = document.createElement("summary");
        summary.textContent = "查看可疑因子";
        details.append(summary);

        if (item.top_factors.length > 0) {
            const list = document.createElement("ol");
            list.className = "factor-tags";
            list.setAttribute("role", "list");

            item.top_factors.forEach((factor, index) => {
                const entry = document.createElement("li");
                entry.className = "csv-column-tag";

                const name = document.createElement("strong");
                name.textContent = `${index + 1}. ${factor.column}`;

                entry.append(name, `：${factor.value}`);
                list.append(entry);
            });

            details.append(list);

            const note = document.createElement("p");
            note.textContent = "依對模型故障判斷的正向貢獻排序，僅供排查參考。";
            details.append(note);
        } else {
            const note = document.createElement("p");
            note.textContent = "這筆資料沒有正向貢獻的因子可列出。";
            details.append(note);
        }

        factorCell.append(details);
    } else {
        factorCell.textContent = "—";
    }
    }

    predictionResult.append(table);  //把完整表格放入結果區
}

//執行分析按鈕事件，第二次上傳 CSV
predictButton.addEventListener("click", async function () {
    const file = csvFileInput.files[0];

    if (!file) {
        predictionResult.textContent = "請先選擇 CSV 檔案。";
        return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("engineer_note", engineerNoteInput.value.trim());

    //檢查判定門檻是否符合輸入規則
    if (!thresholdInput.checkValidity()) {
        thresholdInput.reportValidity();
        return;
    }

    //取得使用者輸入的門檻
    const threshold = thresholdInput.value.trim();

    //有輸入才傳送，留空則使用模型預設值
    if (threshold !== "") {
        formData.append("threshold", threshold);
    }

    const version = checkVersion;
    isPredicting = true;  //請求後端期間，isPredicting 設為 true
    updatePredictButton();
    predictionResult.textContent = "正在執行分析...";
    predictHint.textContent = "正在執行分析..."


    try {
        const response = await fetch("./api/analysis/predict", {  //請求 API
            method: "POST",
            body: formData,
        });
        const data = await response.json();  //收到回應後，前端解析 JSON 和檢查 response.ok
        if (version !== checkVersion) return;

        if (!response.ok) {  //HTTP 錯誤時，優先顯示後端的文字型 detail，否則顯示一般 CSV 錯誤提示
            const message = typeof data.detail === "string"
                ? data.detail
                : "無法執行分析，請確認 CSV 欄位是否正確。";
            throw new Error(message);
        }
        renderPredictionResult(data);  //成功後呼叫
        predictHint.textContent = "分析完成，可從側欄查看結果。";  //再將提示更新為分析完成

        if (window.location.hash === "#analysis") {
            window.location.hash = "#results";
        }
    } catch (error) {
        if (version !== checkVersion) return;
        predictionResult.textContent = `分析失敗：${error.message}`;
        predictHint.textContent = `分析失敗：${error.message}`;
    } finally {  //finally 區塊無論成功或失敗都會執行，這能避免請求結束後按鈕一直停在「正在分析」的狀態
        isPredicting = false;
        updatePredictButton();
    }
});