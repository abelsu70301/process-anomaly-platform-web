// 負責高風險樣本及個別可疑因子的畫面呈現
// 包含實驗組別切換、風險分數及特徵貢獻排名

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