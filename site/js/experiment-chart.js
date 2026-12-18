// 動態繪製實驗比較圖，支援 1～5 組實驗
function renderExperimentChart(data, results, container, note = "") {

    // 清除上一張圖表
    container.replaceChildren();

    // 建立畫布
    const canvas = document.createElement("canvas");
    canvas.className = "experiment-chart";
    canvas.setAttribute("role", "img");
    canvas.setAttribute(
        "aria-label",
        "實驗評估指標比較圖，詳細數值請參考上方表格"
    );

    // 取得 Canvas 2D 繪圖工具
    const ctx = canvas.getContext("2d");

    if (!ctx || results.length === 0) return;

    // 圖表基本設定
    const width = 1100;
    const scale = 2;  // 圖片解析度倍率
    const groupCount = results.length;

    // 評估指標及顯示名稱
    const metrics = ["accuracy", "precision", "recall", "f1"];
    const labels = ["Accuracy", "Precision", "Recall", "F1-score"];

    const textColor = "#163347";

    // 處理實驗備註自動換行
    const noteLines = [];
    ctx.font = "18px Microsoft JhengHei, sans-serif";

    if (note.trim()) {

        for (const paragraph of note.trim().split("\n")) {

            let line = "";

            for (const char of paragraph) {

                // 判斷文字是否超過畫布寬度
                if (ctx.measureText(line + char).width > width - 100) {
                    noteLines.push(line);
                    line = char;
                } else {
                    line += char;
                }
            }

            noteLines.push(line);
        }
    }

    // 每列圖例最多放兩組實驗
    const legendRows = Math.ceil(groupCount / 2);

    // 設定長條圖位置及高度
    const chartTop = 140 + legendRows * 34;
    const chartHeight = 340;
    const chartBottom = chartTop + chartHeight;

    // 根據備註行數調整圖片高度
    const noteHeight = noteLines.length > 0
        ? 65 + noteLines.length * 28
        : 0;

    const height = chartBottom + 85 + noteHeight;

    // 設定畫布解析度
    canvas.width = width * scale;
    canvas.height = height * scale;

    // 提升圖片解析度
    ctx.scale(scale, scale);

    // 設定白色背景
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    // 繪製圖表標題
    ctx.textAlign = "left";
    ctx.fillStyle = textColor;
    ctx.font = "bold 28px Microsoft JhengHei, sans-serif";

    ctx.fillText(
        groupCount === 1
            ? "實驗評估結果"
            : "實驗參數比較結果",
        40,
        46
    );

    // 顯示資料集及模型名稱
    ctx.textAlign = "right";
    ctx.font = "bold 18px Arial";
    ctx.fillText(
        "AI4I 2020 / Logistic Regression",
        width - 40,
        46
    );

    // 顯示共用實驗資訊
    ctx.textAlign = "left";
    ctx.fillStyle = "#496274";
    ctx.font = "18px Microsoft JhengHei, sans-serif";

    ctx.fillText(
        `分層 ${data.n_splits} 折交叉驗證平均值` +
        ` ｜ 訓練集 ${data.train_size} 筆` +
        ` ｜ Random State：${data.seed}` +
        ` ｜ ${groupCount} 組實驗`,
        40,
        85
    );

    // 根據目前表格排序繪製圖例
    results.forEach((item, index) => {

        // 每列顯示兩組圖例
        const column = index % 2;
        const row = Math.floor(index / 2);

        const x = 45 + column * 525;
        const y = 115 + row * 34;

        // 根據實驗組別取得固定顏色
        ctx.fillStyle = EXPERIMENT_COLORS[item.group];
        ctx.fillRect(x, y, 17, 17);

        // 顯示各組實驗參數
        ctx.fillStyle = textColor;
        ctx.font = "17px Microsoft JhengHei, sans-serif";

        ctx.fillText(
            `實驗 ${item.group}` +
            ` ｜ Threshold: ${item.threshold}` +
            ` ｜ Weight: ${item.class_weight ?? "None"}`,
            x + 28,
            y + 15
        );
    });

    // 設定圖表左右邊界
    const chartLeft = 85;
    const chartRight = width - 35;
    const chartWidth = chartRight - chartLeft;

    // 繪製 Y 軸及水平格線，固定為 0%～100%
    for (let percent = 0; percent <= 100; percent += 20) {

        const y = chartBottom - (percent / 100) * chartHeight;

        // 水平格線
        ctx.fillStyle = percent === 0 ? "#94a3b8" : "#dbe5ea";
        ctx.fillRect(chartLeft, y, chartWidth, 1);

        // Y 軸百分比刻度
        ctx.fillStyle = "#496274";
        ctx.font = "16px Arial";
        ctx.textAlign = "right";

        ctx.fillText(`${percent}%`, chartLeft - 12, y + 5);
    }

    // 計算每個評估指標所占的寬度
    const metricWidth = chartWidth / metrics.length;

    // 設定長條圖間距
    const gap = 5;

    // 根據實驗組數動態調整長條圖寬度
    const barWidth = Math.min(
        70,
        (metricWidth - 30 - gap * (groupCount - 1)) / groupCount
    );

    // 計算每個指標內所有長條圖的總寬度
    const totalBarWidth =
        groupCount * barWidth + (groupCount - 1) * gap;

    // 逐一繪製四個評估指標
    metrics.forEach((metric, metricIndex) => {

        // 計算每個指標的中心位置
        const centerX =
            chartLeft +
            metricWidth * metricIndex +
            metricWidth / 2;

        // 計算第一根長條圖的位置
        const startX = centerX - totalBarWidth / 2;

        // 繪製 X 軸指標名稱
        ctx.fillStyle = textColor;
        ctx.font = "bold 20px Arial";
        ctx.textAlign = "center";

        ctx.fillText(labels[metricIndex], centerX, chartBottom + 55);

        // 依照目前排序繪製各組實驗結果
        results.forEach((item, index) => {

            // 取得目前的評估指標數值
            const value = item.cv[metric];

            // 根據指標數值計算長條圖高度
            const barHeight = value * chartHeight;

            // 計算長條圖座標
            const x = startX + index * (barWidth + gap);
            const y = chartBottom - barHeight;

            // 根據組別取得固定顏色，不受排序影響
            const color = EXPERIMENT_COLORS[item.group];

            // 繪製長條圖
            ctx.fillStyle = color;
            ctx.fillRect(x, y, barWidth, barHeight);

            // 顯示長條圖上方的百分比
            ctx.fillStyle = color;
            ctx.textAlign = "center";

            // 組數較多時縮小文字，避免重疊
            ctx.font = groupCount >= 4
                ? "bold 12px Arial"
                : "bold 15px Arial";

            const percentage = (value * 100).toFixed(2);

            ctx.fillText(
                `${percentage}%`,
                x + barWidth / 2,
                y - 9,
                barWidth + 3
            );

            // 顯示實驗組別 A、B、C、D、E
            ctx.font = "bold 15px Arial";

            ctx.fillText(
                item.group,
                x + barWidth / 2,
                chartBottom + 23
            );
        });
    });

    // 如果有輸入實驗備註，將備註一起繪製在圖片下方
    if (noteLines.length > 0) {

        const noteStart = chartBottom + 82;

        // 備註分隔線
        ctx.fillStyle = "#dbe5ea";
        ctx.fillRect(40, noteStart, width - 80, 1);

        // 備註標題
        ctx.fillStyle = textColor;
        ctx.textAlign = "left";
        ctx.font = "bold 19px Microsoft JhengHei, sans-serif";

        ctx.fillText("實驗備註", 40, noteStart + 33);

        // 備註內容
        ctx.fillStyle = "#496274";
        ctx.font = "18px Microsoft JhengHei, sans-serif";

        noteLines.forEach((line, index) => {

            ctx.fillText(
                line,
                40,
                noteStart + 63 + index * 28
            );
        });
    }

    // 將完成的畫布加入網頁
    container.append(canvas);
}