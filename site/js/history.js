(() => {
    const message = document.getElementById("historyStatusMessage");
    const list = document.getElementById("historyList");
    const historyResult = document.getElementById("historyResult");

    // 避免舊請求覆蓋最新資料
    let requestId = 0;

    // 建立實驗歷史紀錄表格
    function renderHistoryTable(items) {
        list.replaceChildren();

        const container = document.createElement("div");
        container.className = "experiment-table-container";

        const table = document.createElement("table");
        table.className = "experiment-table history-table";

        const thead = document.createElement("thead");
        const headerRow = document.createElement("tr");

        const headers = [
            "批次 ID",
            "執行時間",
            "資料集",
            "實驗組數",
            "訓練次數",
            "操作"
        ];

        // 建立表格標題
        headers.forEach(text => {
            const th = document.createElement("th");
            th.textContent = text;
            headerRow.append(th);
        });

        thead.append(headerRow);

        const tbody = document.createElement("tbody");

        // 逐筆建立實驗批次資料
        for (const item of items) {
            const row = document.createElement("tr");

            const time = new Date(
                item.created_at
            ).toLocaleString("zh-TW");

            const values = [
                `#${item.batch_id}`,
                time,
                item.file_name,
                `${item.experiment_count} 組`,
                `${item.fit_count} 次`
            ];

            values.forEach(value => {
                const td = document.createElement("td");
                td.textContent = value;
                row.append(td);
            });

            // 建立查看結果按鈕
            const actionCell = document.createElement("td");

            const button = document.createElement("button");
            button.type = "button";
            button.className = "history-view-btn";
            button.textContent = "查看結果";

            button.addEventListener("click", () => {

                // 移除其他批次的選取效果
                tbody.querySelectorAll("tr").forEach(tr => {
                    tr.classList.remove("history-selected");
                });

                // 標示目前選擇的實驗批次
                row.classList.add("history-selected");

                // 重用原本的實驗結果顯示函式
                renderExperimentResult(item, historyResult);

                // 加入目前查看的批次資訊
                const batchTitle = document.createElement("h3");

                batchTitle.textContent =
                    `歷史實驗 #${item.batch_id}｜${item.file_name}`;

                historyResult.prepend(batchTitle);

                // 自動捲動至歷史實驗結果
                historyResult.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            });

            actionCell.append(button);
            row.append(actionCell);
            tbody.append(row);
        }

        table.append(thead, tbody);
        container.append(table);
        list.append(container);
    }

    // 向 WEB 後端取得實驗歷史紀錄
    async function loadHistory() {
        const currentRequest = ++requestId;

        // 清除先前資料
        list.replaceChildren();
        historyResult.replaceChildren();

        // 只有進入歷史紀錄頁才執行查詢
        if (window.location.hash !== "#history") return;

        message.textContent = "正在讀取實驗歷史紀錄…";

        try {
            const response = await fetch(
                "./api/analysis/experiment/history",
                {
                    cache: "no-store"
                }
            );

            // 確認仍為最新請求
            if (currentRequest !== requestId) return;

            if (response.status === 401) {
                message.textContent =
                    "請先登入，再查看實驗歷史紀錄。";
                return;
            }

            if (response.status === 403) {
                message.textContent =
                    "目前無權限查看實驗歷史紀錄。";
                return;
            }

            if (!response.ok) {
                throw new Error("歷史紀錄查詢失敗");
            }

            const { items } = await response.json();

            if (currentRequest !== requestId) return;

            if (items.length === 0) {
                message.textContent =
                    "目前沒有已保存的實驗紀錄。";
                return;
            }

            // 顯示歷史紀錄表格
            renderHistoryTable(items);

            message.textContent =
                `顯示最近 ${items.length} 次實驗紀錄。`;

        } catch (error) {
            if (currentRequest === requestId) {
                message.textContent =
                    "無法讀取實驗歷史紀錄，請稍後重試。";
            }
        }
    }

    // 切換頁面時重新確認是否需要查詢
    window.addEventListener("hashchange", loadHistory);

    // 登出時清除個人實驗紀錄
    window.addEventListener("analysis:logout", () => {
        ++requestId;

        list.replaceChildren();
        historyResult.replaceChildren();

        message.textContent =
            "請先登入，再查看實驗歷史紀錄。";
    });

    // 重新整理網站時也能正確載入
    loadHistory();
})();