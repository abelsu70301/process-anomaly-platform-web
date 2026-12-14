(() => {  //建立一個立即執行的匿名函式，外層括號表示定義並立即執行函式
    const message = document.getElementById("historyStatusMessage");  //取得歷史紀錄內文元素
    const list = document.getElementById("historyList");  //取得歷史紀錄列表元素
    let requestId = 0;  //設定請求編號，辨識目前是哪一次歷史紀錄請求

    //負責向伺服器取得歷史紀錄並更新畫面
    async function loadHistory() {  //宣告
        const currentRequest = ++requestId;  //每次請求執行，編號+1，currentRequest紀錄
        list.replaceChildren();  //清除歷史紀錄清單中的所有舊項目，讓重新載入時不會保留上一批資料

        if (window.location.hash !== "#history") return;  //檢查瀏覽器網址的 hash 是否為 #history，若否直接end
        message.textContent = "正在讀取歷史紀錄…";

        try {  //開始嘗試執行可能發生錯誤的程式，失敗跳到 catch
            const response = await fetch("./api/analysis/history", {  //向server發送 api GET request
                cache: "no-store",  //表示不使用瀏覽器快取，確保取得最新資料
            });
            if (currentRequest !== requestId) return;  //比對本次請求編號和最新請求編號是否相同

            if (response.status === 401) {  //若是 HTTP狀態碼
                message.textContent = "請先登入，再查看歷史紀錄。";  //顯示
                return;
            }
            if (!response.ok) throw new Error();  //若回傳不是成功狀態碼代表 !true，throw 拋出錯誤跳到 catch

            const { items } = await response.json();  //將 server 回傳的JSON轉成JS物件，使用解構賦值取得物件中的 items 陣列
            if (currentRequest !== requestId) return;  //再次確認是否為最新請求

        //把每筆歷史紀錄做成可點開的詳情
        for (const item of items) {  //使用 for...of 迴圈逐筆讀取 item; items 是server回傳的歷史紀錄陣列
            const result = item.result;  //從目前紀錄中取得分析結果物件
            const time = new Date(item.created_at).toLocaleString("zh-TW");  //將 server 回傳時間轉成date且用中文格式顯示

            const row = document.createElement("li"); //建立外層清單項目 <li>，一筆歷史紀錄的容器
            const details = document.createElement("details");  //建立 HTML 原生可展開收合元件 <details>
            const summary = document.createElement("summary");  //<summary> 是點擊後可展開或收合 <details> 的標題列
            summary.textContent = `${item.file_name}｜${time}`;  //摺疊狀態下顯示檔案名稱及分析時間
            details.append(summary);  //將標題列加入可展開區塊中，展開時的標題

            const overview = document.createElement("p");  //建立一個段落元素 <p>，顯示分析結果總覽
            overview.textContent =
                `分析 ${result.row_count} 筆｜疑似故障 ${result.flagged_count} 筆` +
                `｜判定門檻：${result.threshold}`;  //顯示總分析筆數、疑似故障筆數及判定門檻
            details.append(overview);  //將分析結果總覽加入可展開區塊

            const note = document.createElement("p");  //建立另一個段落元素，顯示工程師備註
            note.textContent = `工程師備註：${item.engineer_note || "未填寫"}`;  //|| "未填寫" 表示備註為空字串、null 或其他無效空值時，顯示「未填寫」
            details.append(note);

            const title = document.createElement("h3");  //建立三級標題元素
            title.textContent = "優先排查清單";
            details.append(title);

            const flagged = result.top_flagged ?? [];
            if (flagged.length === 0) {
                const empty = document.createElement("p");
                empty.textContent = "這次沒有疑似故障紀錄。";
                details.append(empty);
            } else {
                const ranking = document.createElement("ol");

                for (const record of flagged) {
                    const entry = document.createElement("li");
                    entry.textContent =
                        `第 ${record.row_number} 筆｜故障分數 ${record.failure_score.toFixed(4)}`;

                    if (record.top_factors?.length) {
                        const factors = document.createElement("ul");
                        for (const factor of record.top_factors) {
                            const line = document.createElement("li");
                            line.textContent = `${factor.column}：${factor.value}`;
                            factors.append(line);
                        }
                        entry.append(factors);
                    }

                    ranking.append(entry);
                }

                details.append(ranking);
            }

            row.append(details);
            list.append(row);
        }

            message.textContent = items.length
                ? `顯示最近 ${items.length} 筆紀錄。`
                : "目前沒有已保存的分析紀錄。";
        } catch {
            if (currentRequest === requestId) {
                message.textContent = "無法讀取歷史紀錄，請稍後重試。";
            }
        }
    }

    window.addEventListener("hashchange", loadHistory);
    window.addEventListener("analysis:logout", () => {
        ++requestId;
        list.replaceChildren();
        message.textContent = "請先登入，再查看歷史紀錄。";
    });
    loadHistory();
})();