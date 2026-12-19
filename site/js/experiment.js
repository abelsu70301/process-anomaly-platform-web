// 負責實驗組管理、參數驗證及實驗 API 請求
// 實驗完成後交由 experiment-result.js 顯示結果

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

