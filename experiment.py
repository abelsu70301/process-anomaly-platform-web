import pandas as pd
import numpy as np

from io import StringIO

from sklearn.model_selection import (
    train_test_split,
    StratifiedKFold
)

from sklearn.preprocessing import (
    StandardScaler,
    OneHotEncoder
)

from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline

from sklearn.linear_model import LogisticRegression

from sklearn.metrics import (
    precision_score,
    recall_score,
    f1_score,
    accuracy_score,
    confusion_matrix
)


# AI4I 數值型特徵
NUMERIC_FEATURES = [
    "Air temperature [K]",
    "Process temperature [K]",
    "Rotational speed [rpm]",
    "Torque [Nm]",
    "Tool wear [min]"
]

# AI4I 類別型特徵
CATEGORICAL_FEATURES = [
    "Type"
]

# 所有模型輸入特徵
FEATURES = NUMERIC_FEATURES + CATEGORICAL_FEATURES

# 預測目標
TARGET = "Machine failure"

# 固定實驗亂數種子
RANDOM_STATE = 32631

# 交叉驗證折數
N_SPLITS = 5

# 保留測試集比例
TEST_SIZE = 0.2

# 單次實驗最多可以比較的組數
MAX_EXPERIMENTS = 5

# 目前平台支援的模型，未來可以繼續擴充
SUPPORTED_MODELS = [
    "logistic_regression"
]

# 支援的類別權重
SUPPORTED_WEIGHTS = [
    None,
    "balanced"
]

# 讀取並驗證實驗資料
def prepare_experiment_data(csv_text: str):

    # 將 CSV 文字轉換成 DataFrame
    df = pd.read_csv(StringIO(csv_text))

    # 實驗需要特徵欄位及故障標籤
    required_columns = FEATURES + [TARGET]

    # 找出缺少的欄位
    missing_columns = [
        column
        for column in required_columns
        if column not in df.columns
    ]

    if missing_columns:
        raise ValueError(
            f"缺少必要欄位：{', '.join(missing_columns)}"
        )

    # 確認資料不是空的
    if df.empty:
        raise ValueError("CSV 沒有可供實驗的資料")

    # 將數值型特徵轉換成數字
    for column in NUMERIC_FEATURES:
        df[column] = pd.to_numeric(
            df[column],
            errors="coerce"
        )

    # 確認沒有缺失值或無效數值
    if not np.isfinite(df[NUMERIC_FEATURES].to_numpy()).all():
        raise ValueError("數值欄位包含缺失值或無效資料")

    # 確認 Type 欄位符合 AI4I 格式
    if not df["Type"].isin(["L", "M", "H"]).all():
        raise ValueError("Type 欄位只能是 L、M 或 H")

    # 將故障標籤轉換成數值
    df[TARGET] = pd.to_numeric(
        df[TARGET],
        errors="coerce"
    )

    # 確認故障標籤只有 0 或 1
    if not df[TARGET].isin([0, 1]).all():
        raise ValueError("Machine failure 必須是 0 或 1")

    # 分離輸入特徵與預測目標
    X = df[FEATURES].copy()  #提供給模型學習的六個特徵
    y = df[TARGET].astype(int)  #模型要學習預測的故障標籤

    # 確認同時具有正常與故障資料
    if y.nunique() != 2:
        raise ValueError("實驗資料必須同時包含正常與故障樣本")

    return X, y

# 驗證使用者設定的實驗參數
def validate_experiments(configs):

    # 確認實驗設定為 list
    if not isinstance(configs, list):
        raise ValueError("實驗設定格式錯誤")

    # 限制實驗組數為 1～5 組
    if not 1 <= len(configs) <= MAX_EXPERIMENTS:
        raise ValueError(
            f"實驗組數必須介於 1～{MAX_EXPERIMENTS} 組"
        )

    # 保存已經出現過的參數組合
    seen = set()

    # 逐一檢查每組實驗設定
    for index, config in enumerate(configs):

        # 將索引 0、1、2 轉換為 A、B、C
        group = chr(65 + index)

        # 確認每組設定都是 dictionary
        if not isinstance(config, dict):
            raise ValueError(
                f"實驗 {group} 的設定格式錯誤"
            )

        # 確認參數欄位正確
        required_keys = {
            "model",
            "threshold",
            "class_weight"
        }

        if set(config) != required_keys:
            raise ValueError(
                f"實驗 {group} 的參數欄位不正確"
            )

        # 取得各項實驗參數
        model_name = config["model"]
        threshold = config["threshold"]
        weight = config["class_weight"]

        # 確認模型是否支援
        if model_name not in SUPPORTED_MODELS:
            raise ValueError(
                f"實驗 {group} 使用不支援的模型"
            )

        # 確認 Threshold 是數字且介於 0～1
        if (
            type(threshold) not in (int, float)
            or not 0 <= threshold <= 1
        ):
            raise ValueError(
                f"實驗 {group} 的判定閾值必須介於 0～1"
            )

        # 確認類別權重是否支援
        if weight not in SUPPORTED_WEIGHTS:
            raise ValueError(
                f"實驗 {group} 的類別權重設定錯誤"
            )

        # 將實驗參數組合成 tuple
        config_key = (
            model_name,
            threshold,
            weight
        )

        # 避免完全相同的實驗設定重複執行
        if config_key in seen:
            raise ValueError(
                f"實驗 {group} 與其他組別的參數重複"
            )

        # 記錄已經檢查過的參數組合
        seen.add(config_key)

# 建立資料前處理與機器學習模型
def build_model(weight, model_name="logistic_regression"):

    # 定義不同類型資料的前處理方式
    prep = ColumnTransformer([
        (
            "num",
            StandardScaler(),
            NUMERIC_FEATURES
        ),
        (
            "type",
            OneHotEncoder(handle_unknown="ignore"),
            CATEGORICAL_FEATURES
        )
    ])

    # 根據使用者選擇的模型建立分類器
    if model_name == "logistic_regression":

        classifier = LogisticRegression(
            class_weight=weight,
            max_iter=1000,
            random_state=RANDOM_STATE
        )

    # 未來可在此新增 Random Forest 等模型
    else:
        raise ValueError("目前不支援此模型")

    # 將資料前處理與分類模型整合成 Pipeline
    return Pipeline([
        ("prep", prep),
        ("classifier", classifier)
    ])

# 根據預測機率及判定閾值計算評估指標
def evaluate_model(scores, y, threshold):

    # 根據判定閾值將預測機率轉換成 0 或 1
    pred = (scores >= threshold).astype(int)

    return {

        # 精確率：預測故障中真正故障的比例
        "precision": float(
            precision_score(
                y,
                pred,
                zero_division=0
            )
        ),

        # 召回率：實際故障中成功找出的比例
        "recall": float(
            recall_score(
                y,
                pred,
                zero_division=0
            )
        ),

        # F1-score：Precision 與 Recall 的調和平均
        "f1": float(
            f1_score(
                y,
                pred,
                zero_division=0
            )
        ),

        # 準確率：全部資料中預測正確的比例
        "accuracy": float(
            accuracy_score(y, pred)
        ),

        # 混淆矩陣：記錄正確與錯誤分類數量
        "matrix": confusion_matrix(
            y,
            pred,
            labels=[0, 1]
        ).tolist()
    }

# 取得單一交叉驗證折次的高風險資料及可疑因子
def fold_top_risks(model, X_val, y_val, scores):

    # 取得訓練完成的前處理器
    prep = model.named_steps["prep"]

    # 取得數值型特徵的 StandardScaler
    scaler = prep.named_transformers_["num"]

    # 取得 Logistic Regression 的數值特徵係數
    coef = model.named_steps["classifier"].coef_[
        0, prep.output_indices_["num"]
    ]

    # 依照故障風險分數由高至低排列
    # 分數相同時，依照原始資料順序排列
    positions = np.lexsort(
        (X_val.index.to_numpy(), -scores)
    )[:5]

    # 取得風險最高的五筆數值型特徵
    rows = X_val.iloc[positions][NUMERIC_FEATURES]

    # 使用該折訓練完成的標準化參數轉換資料
    standardized = scaler.transform(rows)

    # 計算各特徵對模型故障分數的貢獻
    contributions = standardized * coef

    samples = []

    # 逐筆處理高風險資料
    for j, pos in enumerate(positions):

        factors = []

        # 逐一計算五個數值型製程特徵
        for k, name in enumerate(NUMERIC_FEATURES):

            contribution = float(contributions[j, k])

            # 只保留提高故障風險分數的正向貢獻
            if contribution > 0:

                factors.append({
                    "feature": name,
                    "value": float(rows.iloc[j, k]),
                    "contribution": contribution
                })

        # 依照貢獻值由大到小排序
        factors.sort(
            key=lambda factor: factor["contribution"],
            reverse=True
        )

        # 保存單筆高風險資料及前三項可疑因子
        samples.append({
            "row_id": int(X_val.index[pos]) + 1,
            "risk_score": float(scores[pos]),
            "actual_label": int(y_val.iloc[pos]),
            "top_factors": factors[:3]
        })

    return samples


# 合併五折候選資料並選出符合閾值的 Top 5
def select_top_risks(candidates, threshold):

    # 只保留模型判定為故障的資料
    passed = [
        sample
        for sample in candidates
        if sample["risk_score"] >= threshold
    ]

    # 依照風險分數降冪排列，最多回傳五筆
    return sorted(
        passed,
        key=lambda sample: (
            -sample["risk_score"],
            sample["row_id"]
        )
    )[:5]

# 執行單組或多組機器學習實驗
def run_experiment(csv_text, configs):

    # 驗證實驗參數
    validate_experiments(configs)

    # 讀取及驗證 CSV
    X, y = prepare_experiment_data(csv_text)

    # 確認各類別具有足夠樣本進行切分
    if y.value_counts().min() < 7:
        raise ValueError(
            "正常與故障樣本各至少需要 7 筆"
        )

    # 分層切分：80% 訓練集、20% 保留測試集
    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=TEST_SIZE,
        stratify=y,
        random_state=RANDOM_STATE
    )

    # 確認訓練集可以進行五折交叉驗證
    if y_train.value_counts().min() < N_SPLITS:
        raise ValueError(
            "訓練集各類別樣本不足以進行五折交叉驗證"
        )

    # 建立分層五折交叉驗證
    cv = StratifiedKFold(
        n_splits=N_SPLITS,
        shuffle=True,
        random_state=RANDOM_STATE
    )

    # 固定每一折的資料索引
    # 讓所有實驗組別使用相同的切分結果
    folds = list(cv.split(X_train, y_train))

    # 保存相同訓練參數的實驗組別
    training_groups = {}

    # 保存每一組實驗的五折評估結果
    experiment_metrics = [
        [] for _ in configs
    ]

    # 保存每組實驗在各折取得的高風險候選資料
    experiment_risks = [
        [] for _ in configs
    ]

    # 記錄實際模型訓練次數
    fit_count = 0

    # 依照模型與類別權重進行分組
    for index, config in enumerate(configs):

        # 只有影響模型訓練的參數才放入分組條件
        training_key = (
            config["model"],
            config["class_weight"]
        )

        # 如果尚未建立此訓練組合，就建立新的 list
        if training_key not in training_groups:
            training_groups[training_key] = []

        # 記錄使用此訓練設定的實驗索引
        training_groups[training_key].append(index)

    # 依照不同訓練設定執行交叉驗證
    for training_key, indices in training_groups.items():

        # 取出模型名稱及類別權重
        model_name, weight = training_key

        # 執行五折交叉驗證
        for train_idx, val_idx in folds:

            # 每一折重新建立 Pipeline
            model = build_model(
                weight=weight,
                model_name=model_name
            )

            # 使用該折訓練資料進行模型訓練
            model.fit(
                X_train.iloc[train_idx],
                y_train.iloc[train_idx]
            )

            # 累計模型訓練次數
            fit_count += 1

            # 取得該折驗證資料
            X_val = X_train.iloc[val_idx]
            y_val = y_train.iloc[val_idx]

            # 取得驗證資料的故障預測機率
            scores = model.predict_proba(X_val)[:, 1]

            # 計算該折高風險 Top 5 及個別可疑因子
            fold_risks = fold_top_risks(
                model,
                X_val,
                y_val,
                scores
            )

            # 相同訓練參數的實驗共用預測機率
            for index in indices:

                # 取得該組實驗設定的 Threshold
                threshold = configs[index]["threshold"]

                # 根據各自的 Threshold 計算評估結果
                metrics = evaluate_model(
                    scores,
                    y_val,
                    threshold
                )

                # 保存該組實驗本次交叉驗證結果
                experiment_metrics[index].append(metrics)  #將整個物件加入陣列

                # 將該折高風險候選資料加入對應實驗組
                experiment_risks[index].extend(fold_risks)  #將另一個陣列內的元素逐一加入

    # 整理各組實驗結果
    results = []

    for index, config in enumerate(configs):

        # 取得該組實驗五折的評估結果
        metrics = experiment_metrics[index]

        # 計算五折平均評估指標
        avg = {

            key: float(
                np.mean([m[key] for m in metrics])
            )

            for key in (
                "precision",
                "recall",
                "f1",
                "accuracy"
            )
        }

        # 加總五折混淆矩陣
        total_matrix = np.sum(
            [m["matrix"] for m in metrics],
            axis=0
        ).tolist()

        # 選出本組實驗符合閾值的最高風險五筆資料
        top_risk_samples = select_top_risks(
            experiment_risks[index],
            config["threshold"]
        )

        # 保存本組實驗設定及結果
        results.append({
            "group": chr(65 + index),
            "model": config["model"],
            "threshold": config["threshold"],
            "class_weight": config["class_weight"],
            "cv": avg,
            "matrix": total_matrix,

            # 高風險資料及個別可疑因子
            "top_risk_samples": top_risk_samples
        })

    # 回傳整體實驗資訊
    return {

        "seed": RANDOM_STATE,

        "n_splits": N_SPLITS,

        "train_size": len(X_train),

        "test_size": len(X_test),

        "experiment_count": len(configs),

        # 實際模型訓練次數
        "fit_count": fit_count,

        # 各組實驗設定及評估結果
        "results": results
    }