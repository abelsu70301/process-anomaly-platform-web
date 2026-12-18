// 取得實驗相關 HTML 元素
const experimentButton = document.getElementById("experimentButton");
const experimentMessage = document.getElementById("experimentMessage");
const experimentResult = document.getElementById("experimentResult");
const experimentGroups = document.getElementById("experimentGroups");
const experimentCount = document.getElementById("experimentCount");
const addExperimentButton = document.getElementById("addExperimentButton");
const resetExperimentButton = document.getElementById("resetExperimentButton");

const MAX_EXPERIMENTS = 5;  // 單次最多可以建立五組實驗

let isExperimentRunning = false;  // 判斷目前是否正在執行實驗


// 建立新的實驗組
function addExperimentGroup() {

    // 取得目前實驗組數
    const count = experimentGroups.children.length;

    // 避免超過實驗組數上限
    if (count >= MAX_EXPERIMENTS || isExperimentRunning) {
        return;
    }

    // 建立實驗組容器
    const group = document.createElement("div");

    group.className = "experiment-group";

    // 建立實驗組內的設定欄位，預先定義的固定內容
    group.innerHTML = `

        <div class="experiment-group-header">

            <strong class="group-name"></strong>

            <button type="button" class="remove-experiment">
                移除
            </button>

        </div>

        <div class="experiment-settings">

            <label>
                分析模型（Model）

                <select class="experiment-model">

                    <option value="logistic_regression">
                        Logistic Regression
                    </option>

                </select>

            </label>

            <label>
                判定閾值（Threshold）

                <input
                    type="number"
                    class="experiment-threshold"
                    value="0.5"
                    min="0"
                    max="1"
                    step="0.0001"
                    required
                >

            </label>

            <label>
                類別權重（Class Weight）

                <select class="experiment-weight">

                    <option value="none">
                        None
                    </option>

                    <option value="balanced">
                        balanced
                    </option>

                </select>

            </label>

        </div>
    `;

    // 取得該實驗組的移除按鈕
    const removeButton =
        group.querySelector(".remove-experiment");

    // 監聽移除按鈕
    removeButton.addEventListener("click", function () {

        // 至少保留一組實驗
        if (
            experimentGroups.children.length <= 1 ||
            isExperimentRunning
        ) {
            return;
        }

        // 移除目前這組實驗
        group.remove();

        // 更新實驗組別及按鈕狀態
        updateExperimentGroups();

        // 提醒使用者設定已經改變
        markExperimentChanged();
    });

    // 將新建立的實驗組加入網頁
    experimentGroups.append(group);

    // 更新組別名稱及按鈕狀態
    updateExperimentGroups();

    markExperimentChanged();
}

// 更新實驗組別及操作狀態
function updateExperimentGroups() {

    // 取得所有實驗組
    const groups =
        experimentGroups.querySelectorAll(".experiment-group");

    // 更新目前實驗組數
    experimentCount.textContent =
        `${groups.length} / ${MAX_EXPERIMENTS} 組`;

    // 逐一更新實驗組
    groups.forEach((group, index) => {

        // 將 0、1、2、3、4 轉換為 A、B、C、D、E
        const groupName = String.fromCharCode(65 + index);

        group.querySelector(".group-name").textContent =
            `實驗 ${groupName}`;

        // 取得移除按鈕
        const removeButton =
            group.querySelector(".remove-experiment");

        // 執行中或只剩一組時不能移除
        removeButton.disabled =
            isExperimentRunning || groups.length <= 1;

        // 實驗執行期間禁止修改設定
        group.querySelectorAll("input, select").forEach(element => {

            element.disabled = isExperimentRunning;
        });
    });

    // 達到五組或正在執行時禁止新增
    addExperimentButton.disabled =
        isExperimentRunning ||
        groups.length >= MAX_EXPERIMENTS;

    // 執行中不能重設參數
    resetExperimentButton.disabled = isExperimentRunning;
}


// 更新執行實驗按鈕狀態
function updateExperimentButton() {

    experimentButton.disabled =
        isExperimentRunning ||
        !checkedFile ||
        checkedFile !== csvFileInput.files[0];

    updateExperimentGroups();
}

// 實驗設定操作事件
function markExperimentChanged() {

    if (experimentResult.childElementCount > 0) {  // 當參數改變時，提醒使用者原本的結果尚未更新

        experimentMessage.textContent =
            "實驗設定已變更，下方仍為上一次結果，請重新執行實驗。";
    }
}


// 點擊新增實驗組
addExperimentButton.addEventListener(
    "click",
    addExperimentGroup
);


// 點擊重設參數
resetExperimentButton.addEventListener("click", function () {

    if (isExperimentRunning) return;

    // 清除所有實驗組
    experimentGroups.replaceChildren();

    // 重新建立一組預設實驗
    addExperimentGroup();

    markExperimentChanged();
});


// 監聽實驗參數變更
experimentGroups.addEventListener(
    "input",
    markExperimentChanged
);


// 更換 CSV 時清除舊實驗結果
csvFileInput.addEventListener("change", function () {

    experimentResult.replaceChildren();

    experimentMessage.textContent =
        "請先完成資料品質檢查。";

    updateExperimentButton();
});

// 收集所有實驗組的設定
function collectExperimentConfigs() {

    // 建立空陣列，保存所有實驗設定
    const configs = [];

    // 記錄已出現的實驗組合
    const seen = new Set();

    // 取得所有實驗組
    const groups =
        experimentGroups.querySelectorAll(".experiment-group");

    // 逐一讀取各組設定
    for (const [index, group] of groups.entries()) {

        const groupName = String.fromCharCode(65 + index);

        // 取得分析模型
        const model =
            group.querySelector(".experiment-model").value;

        // 取得判定閾值輸入框
        const thresholdInput =
            group.querySelector(".experiment-threshold");

        // 使用 HTML 原生驗證功能
        if (!thresholdInput.reportValidity()) {
            return null;
        }

        // 將輸入值轉換為數字
        const threshold = Number(thresholdInput.value);

        // 取得類別權重
        const weight =
            group.querySelector(".experiment-weight").value;

        // 建立單組實驗設定物件
        const config = {

            model: model,

            threshold: threshold,

            // Python 的 None 對應到 JSON 的 null
            class_weight: weight === "none" ? null : weight
        };

        // 將實驗設定轉換成字串，方便檢查重複
        const key = JSON.stringify(config);

        // 避免相同參數重複執行
        if (seen.has(key)) {

            experimentMessage.textContent =
                `實驗 ${groupName} 與其他組別的參數重複，請修改設定。`;

            return null;
        }

        // 記錄已使用的參數
        seen.add(key);

        // 將本組設定加入陣列
        configs.push(config);
    }

    // 回傳所有實驗組合
    return configs;
}


// 執行實驗
experimentButton.addEventListener("click", async function () {

    // 避免重複送出
    if (isExperimentRunning) return;

    // 取得目前上傳的 CSV
    const file = csvFileInput.files[0];

    // 確認檔案已通過品質檢查
    if (!file || checkedFile !== file) {

        experimentMessage.textContent =
            "請先完成資料品質檢查。";

        return;
    }

    // 收集所有實驗組的參數
    const configs = collectExperimentConfigs();

    // 如果參數驗證失敗，就不送出請求
    if (!configs) return;

    // 建立表單資料物件
    const formData = new FormData();

    // 加入 CSV 檔案
    formData.append("file", file);

    // 將多組實驗設定轉換成 JSON 字串
    formData.append(
        "configs",
        JSON.stringify(configs)
    );

    // 記錄目前檔案版本
    const version = checkVersion;

    // 將實驗狀態設定為執行中
    isExperimentRunning = true;

    updateExperimentButton();

    // 清除舊的實驗結果
    experimentResult.replaceChildren();

    experimentMessage.textContent =
        `正在執行 ${configs.length} 組實驗與五折交叉驗證，請稍候…`;

    try {

        // 向 WEB FastAPI 發送 POST Request
        const response = await fetch(
            "./api/analysis/experiment",
            {
                method: "POST",
                body: formData
            }
        );

        // 將後端回傳的 JSON 轉成 JavaScript 物件
        const data = await response.json();

        // 避免更換 CSV 後顯示舊資料的結果
        if (version !== checkVersion) {
            return;
        }

        // 處理 API 錯誤
        if (!response.ok) {

            throw new Error(
                typeof data.detail === "string"
                    ? data.detail
                    : "無法執行實驗"
            );
        }

        // 顯示實驗結果
        renderExperimentResult(data);

        // 顯示實驗完成及資料庫保存狀態
        if (data.history_saved) {

            experimentMessage.textContent =
                `實驗完成，共 ${data.experiment_count} 組，` +
                `實際訓練模型 ${data.fit_count} 次。` +
                `已保存至實驗歷史（Batch ID：${data.batch_id}）。`;

        } else {

            experimentMessage.textContent =
                `實驗完成，共 ${data.experiment_count} 組，` +
                `實際訓練模型 ${data.fit_count} 次。` +
                `目前無法確認實驗紀錄是否保存成功。`;
        }
    } catch (error) {

        if (version !== checkVersion) {
            return;
        }

        experimentMessage.textContent =
            `實驗失敗：${error.message}`;

    } finally {

        // 無論成功或失敗，都恢復操作狀態
        isExperimentRunning = false;

        updateExperimentButton();
    }
});

// 將數值轉換成百分比
function formatPercent(value) {

    return `${(value * 100).toFixed(2)}%`;
}


// 固定各實驗組的顏色
// 表格及圖表共用相同設定
const EXPERIMENT_COLORS = {
    A: "#0f766e",
    B: "#c45720",
    C: "#2563eb",
    D: "#9333ea",
    E: "#dc2626"
};

// 顯示實驗結果
function renderExperimentResult(
    data,
    experimentResult = document.getElementById("experimentResult")
) {

    // 清除上一次實驗結果
    experimentResult.replaceChildren();

    // 保存 API 回傳的原始實驗順序
    const originalResults = [...data.results];

    // 建立畫面顯示用的資料副本，保存目前使用者選擇的排序結果
    let displayedResults = [...originalResults];

    // 記錄目前排序欄位
    let sortColumn = null;

    // 記錄排序方向
    // 0：原始順序
    // 1：升冪
    // -1：降冪
    let sortDirection = 0;

    // 建立實驗結果標題
    const title = document.createElement("h3");

    title.textContent =
        data.experiment_count === 1
            ? "實驗結果"
            : "實驗比較結果";

    experimentResult.append(title);

    // 建立實驗摘要
    const overview = document.createElement("p");

    overview.textContent =
        `訓練集：${data.train_size} 筆｜` +
        `保留測試集：${data.test_size} 筆｜` +
        `Random State：${data.seed}｜` +
        `交叉驗證：${data.n_splits}-fold`;

    experimentResult.append(overview);

    // 排序功能說明
    if (data.experiment_count > 1) {

        const sortHint = document.createElement("p");

        sortHint.className = "experiment-sort-hint";

        sortHint.textContent =
            "點擊欄位名稱切換排序：降冪 ▼、升冪 ▲、原始順序 ↕。綠底表示該指標最高值。";

        experimentResult.append(sortHint);
    }

    // 建立表格容器
    const tableContainer = document.createElement("div");

    tableContainer.className = "experiment-table-container";

    experimentResult.append(tableContainer);

    // 建立圖表容器
    const chartContainer = document.createElement("div");

    // 避免實驗頁與歷史紀錄頁出現重複 ID
    chartContainer.id = experimentResult.id === "experimentResult"
        ? "experimentChartArea"
        : "historyChartArea";

    experimentResult.append(chartContainer);

    // 顯示高風險樣本及可疑因子排名
    renderRiskAnalysis(originalResults, experimentResult);  //originalResults:希望即使使用者重新排序比較表格，也不會影響正在查看的可疑因子組別

    // 建立實驗備註
    const noteLabel = document.createElement("label");

    noteLabel.textContent = "實驗備註（Experiment Notes）";

    const noteId = experimentResult.id === "experimentResult"
        ? "experimentChartNote"
        : "historyChartNote";

    noteLabel.htmlFor = noteId;

    const noteInput = document.createElement("textarea");

    noteInput.id = noteId;

    noteInput.rows = 3;

    noteInput.maxLength = 300;

    noteInput.placeholder =
        "請輸入本次實驗觀察、比較結果或後續研究方向。";

    experimentResult.append(noteLabel, noteInput);

    // 建立下載按鈕
    const downloadArea = document.createElement("div");

    downloadArea.className = "experiment-download";

    const pngButton = document.createElement("button");

    pngButton.type = "button";

    pngButton.textContent = "下載圖表 PNG";

    const csvButton = document.createElement("button");

    csvButton.type = "button";

    csvButton.textContent = "下載結果 CSV";

    downloadArea.append(pngButton, csvButton);

    experimentResult.append(downloadArea);

    // 定義表格欄位
    // key：程式使用的欄位名稱
    // label：網頁顯示的欄位名稱
    const columns = [
        { key: "group", label: "組別" },
        { key: "model", label: "Model" },
        { key: "threshold", label: "Threshold" },
        { key: "class_weight", label: "Weight" },
        { key: "accuracy", label: "Accuracy" },
        { key: "precision", label: "Precision" },
        { key: "recall", label: "Recall" },
        { key: "f1", label: "F1-score" }
    ];


    // 四項需要比較最高值的評估指標
    const metricKeys = [
        "accuracy",
        "precision",
        "recall",
        "f1"
    ];

    // 找出各評估指標最高值
    const maxValues = {};

    for (const key of metricKeys) {

        maxValues[key] = Math.max(
            ...originalResults.map(item => item.cv[key])
        );
    }

    // 取得指定欄位的排序數值
    function getSortValue(item, key) {

        // 評估指標位於 cv 物件裡面
        if (metricKeys.includes(key)) {

            return item.cv[key];
        }

        // 將 null 顯示為 None
        if (key === "class_weight") {

            return item.class_weight ?? "None";
        }

        // 其他欄位直接取得
        return item[key];
    }

    // 處理排序
    function sortResults(key) {

        // 第一次點擊新欄位：降冪
        if (sortColumn !== key) {

            sortColumn = key;

            sortDirection = -1;

        } else if (sortDirection === -1) {

            // 第二次點擊：升冪
            sortDirection = 1;

        } else {

            // 第三次點擊：恢復原始順序
            sortColumn = null;

            sortDirection = 0;
        }

        // 每次都重新複製原始資料
        displayedResults = [...originalResults];

        // 如果有指定排序方向
        if (sortDirection !== 0) {

            displayedResults.sort((a, b) => {

                const valueA = getSortValue(a, key);

                const valueB = getSortValue(b, key);

                // 數值型資料排序
                if (
                    typeof valueA === "number" &&
                    typeof valueB === "number"
                ) {

                    return (valueA - valueB) * sortDirection;
                }

                // 字串型資料排序
                return String(valueA).localeCompare(
                    String(valueB)
                ) * sortDirection;
            });
        }

        // 排序完成，同步更新表格及圖表
        updateDisplay();
    }

    // 建立結果表格
    function renderTable() {

        // 清除原本的表格
        tableContainer.replaceChildren();

        const table = document.createElement("table");

        table.className = "experiment-table";

        const header = table.createTHead().insertRow();


        // 建立可以點擊排序的表格標題
        for (const column of columns) {

            const th = document.createElement("th");

            th.scope = "col";

            // 只有一組實驗時不需要排序
            if (originalResults.length === 1) {

                th.textContent = column.label;

            } else {

                const button = document.createElement("button");

                button.type = "button";

                button.className = "experiment-sort-button";

                // 預設排序符號
                let symbol = "↕";

                // 顯示目前排序方向
                if (sortColumn === column.key) {

                    symbol = sortDirection === -1 ? "▼" : "▲";

                    th.setAttribute(
                        "aria-sort",
                        sortDirection === -1
                            ? "descending"
                            : "ascending"
                    );
                }

                button.textContent = `${column.label} ${symbol}`;

                // 監聽欄位點擊事件
                button.addEventListener("click", function () {

                    sortResults(column.key);
                });

                th.append(button);
            }

            header.append(th);
        }


        // 建立表格內容
        const tbody = table.createTBody();

        for (const item of displayedResults) {

            const row = tbody.insertRow();

            // 顯示實驗組別及對應顏色
            const groupCell = row.insertCell();

            const badge = document.createElement("span");

            badge.className = "experiment-badge";

            badge.textContent = item.group;

            badge.style.backgroundColor =
                EXPERIMENT_COLORS[item.group];

            groupCell.append(badge);


            // 模型名稱使用縮寫，節省表格空間
            const modelCell = row.insertCell();

            modelCell.textContent =
                item.model === "logistic_regression"
                    ? "LR"
                    : item.model;

            // 滑鼠移入時顯示完整名稱
            modelCell.title =
                item.model === "logistic_regression"
                    ? "Logistic Regression"
                    : item.model;


            // 判定閾值
            row.insertCell().textContent = item.threshold;

            // 類別權重
            row.insertCell().textContent =
                item.class_weight ?? "None";


            // 動態建立四個評估指標
            for (const key of metricKeys) {

                const cell = row.insertCell();

                cell.textContent = formatPercent(item.cv[key]);

                // 多組比較時，自動標示最高值
                if (
                    originalResults.length > 1 &&
                    item.cv[key] === maxValues[key]
                ) {

                    cell.classList.add("experiment-best");

                    cell.title = "本次實驗該指標最高值";
                }
            }
        }

        tableContainer.append(table);
    }

    // 同步更新表格及圖表
    function updateDisplay() {

        renderTable();

        renderExperimentChart(
            data,
            displayedResults,
            chartContainer,
            noteInput.value
        );
    }


    // 修改備註時只需重新繪製圖表
    noteInput.addEventListener("input", function () {

        renderExperimentChart(
            data,
            displayedResults,
            chartContainer,
            noteInput.value
        );
    });

    // 下載目前顯示的 PNG 圖片
    pngButton.addEventListener("click", function () {

        const canvas = chartContainer.querySelector("canvas");

        if (!canvas) return;

        const link = document.createElement("a");

        link.download =
            `AI4I_experiment_${data.experiment_count}groups_` +
            `${Date.now()}.png`;

        link.href = canvas.toDataURL("image/png");

        link.click();
    });

    // 下載目前排序的 CSV
    csvButton.addEventListener("click", function () {

        downloadExperimentCSV(
            data,
            displayedResults,
            noteInput.value
        );
    });

    // 第一次顯示結果
    updateDisplay();

    // 結果說明
    const note = document.createElement("p");

    note.className = "experiment-result-note";

    // 說明目前的實驗驗證方式及保存狀態
    note.textContent =
        `以上為訓練集內 ${data.n_splits} 折交叉驗證的平均結果，` +
        "尚未使用保留測試集。" +
        (data.history_saved
            ? "本次實驗設定及結果已保存至資料庫。"
            : "本次實驗紀錄尚未確認保存成功。");

    experimentResult.append(note);
}

// 匯出實驗結果 CSV，可下載
function downloadExperimentCSV(data, results, note) {

    // 建立 CSV 標題
    const rows = [
        [
            "Group",
            "Model",
            "Threshold",
            "Class Weight",
            "Accuracy",
            "Precision",
            "Recall",
            "F1-score",
            "Random State",
            "K-Fold",
            "Train Size",
            "Test Size",
            "Notes"
        ]
    ];

    // 依照目前表格排序加入每組實驗結果
    for (const item of results) {

        rows.push([
            item.group,
            item.model,
            item.threshold,
            item.class_weight ?? "None",
            item.cv.accuracy,
            item.cv.precision,
            item.cv.recall,
            item.cv.f1,
            data.seed,
            data.n_splits,
            data.train_size,
            data.test_size,
            note
        ]);
    }

    // 處理特殊字元，避免逗號、換行或引號破壞 CSV 格式
    function escapeCSV(value) {

        let text = String(value ?? "");

        // 避免文字被 Excel 當成公式執行
        if (typeof value === "string" &&
            /^[\s]*[=+\-@]/.test(text)) {

            text = "'" + text;
        }

        return `"${text.replace(/"/g, '""')}"`;
    }

    // 將每一列資料轉換成 CSV 格式
    const csvContent = rows
        .map(row => row.map(escapeCSV).join(","))
        .join("\r\n");

    // 建立 CSV 檔案物件
    // 加入 UTF-8 BOM，降低 Excel 開啟中文亂碼的問題
    const blob = new Blob(
        ["\uFEFF", csvContent],
        {
            type: "text/csv;charset=utf-8;"
        }
    );

    // 建立暫時下載網址
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
        `AI4I_experiment_${data.experiment_count}groups_` +
        `${Date.now()}.csv`;

    link.click();

    // 下載觸發後釋放暫時網址
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// 登出後清除實驗結果
window.addEventListener("analysis:logout", function () {

    checkVersion += 1;

    checkedFile = null;

    // 清除實驗結果
    experimentResult.replaceChildren();

    experimentMessage.textContent =
        "請重新登入後執行實驗。";

    updateExperimentButton();

    updatePredictButton();
});

// 初始化實驗設定
// 網頁第一次載入時建立一組預設實驗
addExperimentGroup();

// 更新按鈕狀態
updateExperimentButton();

// 特徵中英文名稱對照
const RISK_FEATURE_NAMES = {
    "Air temperature [K]": "空氣溫度 Air temperature [K]",
    "Process temperature [K]": "製程溫度 Process temperature [K]",
    "Rotational speed [rpm]": "轉速 Rotational speed [rpm]",
    "Torque [Nm]": "扭矩 Torque [Nm]",
    "Tool wear [min]": "刀具磨耗 Tool wear [min]"
};

// 顯示各實驗組的高風險樣本
function renderRiskAnalysis(results, container) {
    const section = document.createElement("section");
    section.className = "risk-analysis";

    const title = document.createElement("h3");
    title.textContent = "高風險樣本與可疑因子分析";

    const description = document.createElement("p");
    description.textContent =
        "依五折交叉驗證的驗證集預測分數排序，顯示達到判定門檻的前五筆資料。";

    // 建立實驗組別選單
    const label = document.createElement("label");
    label.textContent = "選擇實驗組別：";

    const select = document.createElement("select");

    results.forEach((item, index) => {
        const option = document.createElement("option");

        option.value = index;

        option.textContent =
            `實驗 ${item.group}｜Threshold：${item.threshold}` +
            `｜Weight：${item.class_weight ?? "None"}`;

        select.append(option);
    });

    label.append(select);

    // 顯示高風險樣本的區域
    const riskList = document.createElement("div");
    riskList.className = "risk-list";

    const explanation = document.createElement("p");
    explanation.className = "risk-explanation";
    explanation.textContent =
        "可疑因子依數值特徵對模型的正向貢獻排序，" +
        "貢獻值單位為 log-odds，僅供排查參考，不代表故障原因。";

    section.append(
        title,
        description,
        label,
        riskList,
        explanation
    );

    container.append(section);

    // 根據選擇的組別更新內容
    function updateRiskList() {
        riskList.replaceChildren();

        const item = results[Number(select.value)];
        const samples = item?.top_risk_samples;

        // 相容尚未保存可疑因子的舊實驗
        if (!Array.isArray(samples)) {
            riskList.textContent =
                "此實驗尚未保存高風險樣本資料。";
            return;
        }

        if (samples.length === 0) {
            riskList.textContent =
                "此實驗沒有達到判定門檻的樣本。";
            return;
        }

        samples.forEach((sample, index) => {
            const details = document.createElement("details");
            details.className = "risk-item";

            // 預設展開最高風險的第一筆
            details.open = index === 0;

            const summary = document.createElement("summary");

            const status = sample.actual_label === 1
                ? "實際故障（命中）"
                : "實際正常（誤報）";

            summary.textContent =
                `TOP ${index + 1}｜資料序號 ${sample.row_id}` +
                `｜風險分數 ${formatPercent(sample.risk_score)}` +
                `｜${status}`;

            details.append(summary);

            const factors = sample.top_factors ?? [];

            if (factors.length === 0) {
                const message = document.createElement("p");
                message.textContent = "沒有正向貢獻的數值特徵。";

                details.append(message);
                riskList.append(details);
                return;
            }

            const tableContainer = document.createElement("div");
            tableContainer.className = "experiment-table-container";

            const table = document.createElement("table");
            table.className = "experiment-table risk-table";

            const thead = document.createElement("thead");
            const headerRow = document.createElement("tr");

            const headers = [
                "排名",
                "可疑因子 Feature",
                "實際數值 Value",
                "貢獻值 Contribution"
            ];

            headers.forEach(text => {
                const th = document.createElement("th");
                th.textContent = text;
                headerRow.append(th);
            });

            thead.append(headerRow);

            const tbody = document.createElement("tbody");

            // 逐筆顯示可疑因子
            factors.forEach((factor, rank) => {
                const row = document.createElement("tr");

                const values = [
                    rank + 1,
                    RISK_FEATURE_NAMES[factor.feature] ?? factor.feature,
                    factor.value,
                    `+${Number(factor.contribution).toFixed(3)}`
                ];

                values.forEach(value => {
                    const td = document.createElement("td");
                    td.textContent = value;
                    row.append(td);
                });

                tbody.append(row);
            });

            table.append(thead, tbody);
            tableContainer.append(table);
            details.append(tableContainer);
            riskList.append(details);
        });
    }

    // 切換實驗組別時重新顯示資料
    select.addEventListener("change", updateRiskList);

    // 初次顯示第一組實驗
    updateRiskList();
}