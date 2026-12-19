// 負責實驗結果呈現、表格排序、最高值標示及 CSV 下載
// 即時實驗結果與歷史紀錄共用相同的顯示函式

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