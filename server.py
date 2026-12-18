from fastapi import FastAPI, HTTPException, Request, Response, UploadFile, Depends
#FastAPI：建立 Web 應用程式;HTTPException：讓API可以回傳404等HTTP錯誤
#Response：讓後端在 HTTP Response 中設定 Cookie;Request：稍後讀取瀏覽器自動送回的 Cookie
from fastapi.staticfiles import StaticFiles  #StaticFiles：提供 HTML、CSS、JavaScript 等靜態檔案
from pydantic import BaseModel, Field  #BaseModel：建立資料模型，定義 API 接收的 JSON 資料格式;Field：設定欄位屬性長度等驗證規則
import csv
from io import StringIO
from pathlib import Path
from dotenv import load_dotenv
import os
from authlib.integrations.starlette_client import OAuth
from starlette.middleware.sessions import SessionMiddleware
from authlib.integrations.base_client import OAuthError
import httpx  #讓 Python 可以向另一個 API 發送 HTTP Request 的套件
from httpx import HTTPError
from fastapi.responses import RedirectResponse, JSONResponse
import math
from functools import lru_cache
import joblib
import pandas as pd
from fastapi.openapi.docs import get_swagger_ui_html
import logging
from os import getenv
import psycopg
from psycopg.types.json import Jsonb
from starlette.concurrency import run_in_threadpool
from fastapi import Form
from experiment import run_experiment
import json  # 將前端傳入的 JSON 字串轉換成 Python 資料結構
import hashlib  # 計算 CSV 內容的 SHA-256 識別碼
from datetime import datetime  # 產生預設實驗名稱


load_dotenv(Path(__file__).with_name(".env"))  #指的是「跟 server.py 同一層的 .env」


app = FastAPI(  #建立名為 app 的應用程式物件
    docs_url=None,  #只關閉原本的 Swagger 頁面，不會關掉 /openapi.json
    redoc_url=None,
    openapi_url=None,
    servers=[{"url": ".", "description": "目前站點"}],   #. 則讓 Try it out 以 OpenAPI 文件所在的目錄為基準，所以公開站會保留專案路徑
    root_path_in_servers=False,
)

app.add_middleware(
    SessionMiddleware,
    secret_key=os.environ["SESSION_SECRET_KEY"],
    session_cookie="process_oauth_session",
    same_site="lax",
    https_only=False,  #只供本機 HTTP 測試：公開 HTTPS 版要改為 True
)

oauth = OAuth()
oauth.register(
    name="google",
    client_id=os.environ["GOOGLE_CLIENT_ID"],
    client_secret=os.environ["GOOGLE_CLIENT_SECRET"],
    server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
    client_kwargs={"scope": "openid email"},
)

class AnalysisRequest(BaseModel):  #建立名為 AnalysisRequest 的資料模型，繼承自 BaseModel
    file_name: str = Field(min_length=5)  #file_name 欄位，字串型態，最短 5 個字元
    engineer_note: str = Field(default="", max_length=200)  #engineer_note 欄位，字串型態，預設空字串，最長 200 個字元

# ===== DB API 連線設定 =====
DB_API_BASE_URL = getenv(
    "DB_API_BASE_URL",
    "http://127.0.0.1:7778"
).rstrip("/")

# 取得 WEB 與 DB 之間的內部驗證金鑰
INTERNAL_API_KEY = getenv("INTERNAL_API_KEY")


# ===== 共用 DB API GET 請求 =====
async def fetch_db_api(path: str):

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:

            response = await client.get(
                f"{DB_API_BASE_URL}{path}"
            )

            response.raise_for_status()

            return response.json()

    except httpx.HTTPStatusError as exc:

        raise HTTPException(
            status_code=exc.response.status_code,
            detail="DB API 回傳錯誤"
        ) from exc

    except httpx.RequestError as exc:

        raise HTTPException(
            status_code=502,
            detail="無法連線至 DB API"
        ) from exc

# ===== 同步 Google 會員資料至 DB =====

async def sync_google_member(user_info):

    # 確認是否設定內部金鑰
    if not INTERNAL_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="尚未設定內部 API 金鑰"
        )

    # 整理 Google 提供的會員資料
    member_data = {
        "google_sub": user_info["sub"],
        "email": user_info["email"].strip().lower(),
        "name": user_info.get("name")
    }

    # 將內部金鑰放入 HTTP Header
    headers = {
        "X-Internal-Key": INTERNAL_API_KEY
    }

    try:
        async with httpx.AsyncClient(
            timeout=5.0,
            trust_env=False
        ) as client:

            # 呼叫 DB 的會員同步 API
            response = await client.post(
                f"{DB_API_BASE_URL}/api/auth/sync",
                json=member_data,
                headers=headers
            )

            response.raise_for_status()

            member = response.json()

            if (
                not isinstance(member, dict)
                or type(member.get("mid")) is not int
                or member.get("is_active") is not True
            ):
                raise HTTPException(
                    status_code=502,
                    detail="會員資料回傳異常"
                )

            return member

    except httpx.HTTPStatusError as exc:

        if exc.response.status_code == 403:
            raise HTTPException(
                status_code=403,
                detail="會員同步遭拒，請確認帳號或內部驗證設定"
            ) from exc

        raise HTTPException(
            status_code=502,
            detail="會員同步失敗"
        ) from exc

    except (httpx.RequestError, ValueError) as exc:

        raise HTTPException(
            status_code=502,
            detail="無法取得 DB 會員資料"
        ) from exc


# ===== 首頁摘要 API =====
@app.get("/api/summary")
async def get_summary():

    return await fetch_db_api("/api/summary")


@app.get("/api/summary/{element_id}")
async def get_summary_detail(element_id: str):

    if element_id not in {
        "fileStatus",
        "analysisStatus",
        "historyStatus"
    }:
        raise HTTPException(
            status_code=404,
            detail="找不到指定的摘要資料"
        )

    return await fetch_db_api(
        f"/api/summary/{element_id}"
    )

#共用函式
def require_google_login(request: Request):

    if not (
        request.session.get("google_sub")
        and request.session.get("member_id")
    ):
        raise HTTPException(status_code=401, detail="請使用 Google 登入")

@app.post("/api/analysis/validate", dependencies=[Depends(require_google_login)])  #Depends(...) 會讓 FastAPI 在執行這兩個端點的函式前先檢查 Session
def validate_analysis(request: AnalysisRequest):  # 後端不能相信前端驗證，因此再次確認副檔名  #request: AnalysisRequest：要求收到的 JSON 符合剛建立的 Pydantic 模型
    if not request.file_name.lower().endswith(".csv"):  #.strip()：Python 版本的去除前後空白;檢查結尾
        raise HTTPException(
            status_code=400,  #資料不符合專案規則時，回傳 400 Bad Request
            detail="檔案格式錯誤，僅接受 CSV 檔案"
        )

    engineer_note = request.engineer_note.strip()  # 備註可以不填；若有內容，至少需要 5 個字元

    if 0 < len(engineer_note) < 5:
        raise HTTPException(
            status_code=400,
            detail="工程師備註若有填寫，至少需要 5 個字元"
        )

    return {  #驗證成功時由 FastAPI 自動轉成 JSON
        "message": "後端驗證成功",
        "file_name": request.file_name,
        "engineer_note": engineer_note
    }

@app.post("/api/session/start")  #建立後端測試 Session Cookie
def start_demo_session(response: Response):
    response.set_cookie(
        key="__Host-process_anomaly_demo_session",  #Cookie 名稱
        value="demo-session-001",  #教學用 Session ID，不是真正登入憑證
        max_age=3600,  #1小時候到期
        path="/",  #整個網站路徑都能使用
        httponly=True,  #禁止 JS 使用 document.cookie 讀取
        secure=True,  #只透過 HTTPS 傳送；localhost 可用來進行本機安全屬性測試
        samesite="lax"  #限制部分跨站請求附帶 Cookie
    )  #__Host-：安全 Cookie 前綴，要求 Secure、`Path=/`，而且不能設定 Domain

    return {"message": "後端測試 Session Cookie 已建立"}

@app.get("/api/session/check")  #瀏覽器自動附上符合條件的 Cookie
def check_demo_session(request: Request):
    session_id = request.cookies.get("__Host-process_anomaly_demo_session")  #從 Brower 傳來的 Cookie 中取得測試 Session ID

    if session_id is None:
        return {"has_session": False, "message": "後端沒有收到 Session Cookie"}

    return {"has_session": True, "message": "後端已收到 Session Cookie", "session_id": session_id}

@app.post("/api/session/logout")
def logout_demo_session(response: Response):
    response.delete_cookie(
        key="__Host-process_anomaly_demo_session",
        path="/",
        secure=True,
        httponly=True,  #前端 JS 不能讀取或是刪除，需呼叫後端 API
        samesite="lax"
    )  ##使用相同名稱、Path 及安全設定，要求瀏覽器刪除 Cookie

    return {"message": "後端測試 Session Cookie 已刪除"}

async def read_csv_upload(file: UploadFile) -> str:
    if not (file.filename or "").lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="請上傳 CSV 檔案")

    max_bytes = 5 * 1024 * 1024
    content = await file.read(max_bytes + 1)
    if len(content) > max_bytes:
        raise HTTPException(status_code=413, detail="檔案不可超過 5 MB")

    try:
        return content.decode("utf-8-sig")
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="無法讀取，請確認是 UTF-8 CSV")

@app.post("/api/analysis/preview", dependencies=[Depends(require_google_login)])
async def preview_csv(file: UploadFile):
    text = await read_csv_upload(file)

    try:
        reader = csv.reader(StringIO(text, newline=""), strict=True)
        columns = next(reader, [])  #把第一列當欄位名稱

        numeric_columns = [
            "Air temperature [K]",
            "Process temperature [K]",
            "Rotational speed [rpm]",
            "Torque [Nm]",
            "Tool wear [min]",
        ]
        label_column = "Machine failure"  #沒有就不要求；有才驗證
        required_columns = ["Type", *numeric_columns]

        if label_column in columns:
            required_columns.append(label_column)

        missing_columns = [name for name in required_columns if name not in columns]
        duplicate_columns = [name for name in required_columns if columns.count(name) > 1]
        column_indexes = {
            name: columns.index(name)
            for name in required_columns
            if columns.count(name) == 1
        }
        issues = {
            name: {"missing": 0, "invalid": 0}
            for name in column_indexes
        }

        row_count = 0
        wrong_width_rows = 0

        for row in reader:
            if not any(cell.strip() for cell in row):
                continue

            row_count +=1

            if len(row) != len(columns):
                wrong_width_rows += 1
                continue

            for name, index in column_indexes.items():
                value = row[index].strip()

                if not value:
                    issues[name]["missing"] += 1
                elif name == "Type":
                    if value not in {"L", "M", "H"}:
                        issues[name]["invalid"] += 1
                elif name == label_column:
                    if value not in {"0", "1"}:
                        issues[name]["invalid"] += 1

                else:
                    try:
                        valid_number = math.isfinite(float(value))
                    except ValueError:
                        valid_number = False

                    if not valid_number:
                        issues[name]["invalid"] += 1

    except (UnicodeDecodeError, csv.Error):
        raise HTTPException(status_code=400, detail="無法讀取，請確認是 UTF-8 CSV")

    if not columns or row_count == 0:
        raise HTTPException(status_code=400, detail="CSV 必須包含欄位名稱和至少一筆資料")

    return {
        "columns": columns,
        "row_count": row_count,
        "quality": {
            "missing_columns": missing_columns,
            "duplicate_columns": duplicate_columns,
            "wrong_width_rows": wrong_width_rows,
            "column_issues": issues,
        },
    }

MODEL_PATH = Path(__file__).resolve().parent / "models" / "ai4i_baseline.joblib"


@lru_cache(maxsize=1)
def load_ai4i_model():
    # 只載入我們自己匯出的模型，不接受使用者上傳模型檔
    return joblib.load(MODEL_PATH)

def save_analysis_history(owner_sub, file_name, engineer_note, result):
    with psycopg.connect(getenv("HISTORY_DATABASE_URL"), connect_timeout=3) as conn:
        run_id, = conn.execute(
            """
            INSERT INTO process_eer.web_analysis_history
                (owner_sub, file_name, engineer_note, result)
            VALUES (%s, %s, %s, %s)
            RETURNING run_id
            """,
            (owner_sub, file_name, engineer_note, Jsonb(result)),
        ).fetchone()
    return str(run_id)

@app.post("/api/analysis/predict", dependencies=[Depends(require_google_login)])
async def predict_csv(
    request: Request,
    file: UploadFile,
    engineer_note: str = Form(""),
    threshold: float | None = Form(  #接受浮點數且允許沒有輸入，Form()接收前端表單資料
        default=None,
        ge=0,  # 大於或等於 0
        le=1  #	小於或等於 1
    )
):
    text = await read_csv_upload(file)

    try:
        model = load_ai4i_model()
    except FileNotFoundError:
        raise HTTPException(status_code=503, detail="預測模型尚未部署")

    pipeline = model["pipeline"]
    features = model["feature_columns"]
    # 使用者未指定門檻時，使用模型原本的預設值
    if threshold is None:
        threshold = float(model["threshold"])
    records = []

    try:
        reader = csv.reader(StringIO(text, newline=""), strict=True)
        columns = next(reader, [])

        missing = [name for name in features if name not in columns]
        duplicates = [name for name in features if columns.count(name) > 1]
        if missing or duplicates:
            raise HTTPException(
                status_code=400,
                detail={"missing_columns": missing, "duplicate_columns": duplicates},
            )

        indexes = {name: columns.index(name) for name in features}

        for row in reader:
            if not any(cell.strip() for cell in row):
                continue

            row_number = len(records) + 1
            if len(row) != len(columns):
                raise HTTPException(status_code=400, detail=f"第 {row_number} 筆資料欄數不符")

            record = {}
            for name, index in indexes.items():
                value = row[index].strip()

                if name == "Type":
                    if value not in {"L", "M", "H"}:
                        raise HTTPException(
                            status_code=400,
                            detail=f"第 {row_number} 筆資料的 Type 必須是 L、M 或 H",
                        )
                    record[name] = value
                else:
                    try:
                        number = float(value)
                    except ValueError:
                        number = float("nan")

                    if not math.isfinite(number):
                        raise HTTPException(
                            status_code=400,
                            detail=f"第 {row_number} 筆資料的 {name} 必須是有限數值",
                        )
                    record[name] = number

            records.append(record)

    except csv.Error:
        raise HTTPException(status_code=400, detail="CSV 格式錯誤")

    if not records:
        raise HTTPException(status_code=400, detail="CSV 必須包含至少一筆資料")

    inputs = pd.DataFrame(records, columns=features)
    failure_index = list(pipeline.classes_).index(1)
    scores = pipeline.predict_proba(inputs)[:, failure_index]

    flagged = [
        {"row_number": i, "failure_score": float(score)}
        for i, score in enumerate(scores, start=1)
        if score >= threshold
    ]
    flagged.sort(key=lambda item: item["failure_score"], reverse=True)

    #讓第一筆帶上可疑因子
    if flagged:
        first = flagged[0]
        row_index = first["row_number"] - 1

        preprocessor = pipeline.named_steps["preprocessor"]
        classifier = pipeline.named_steps["classifier"]

        transformed = preprocessor.transform(inputs.iloc[[row_index]])
        if hasattr(transformed, "toarray"):
            transformed = transformed.toarray()

        contributions = {}
        for name, value, weight in zip(
            preprocessor.get_feature_names_out(),
            transformed[0],
            classifier.coef_[0],
        ):
            group, _, feature = name.partition("__")
            # Type 拆成了多個編碼欄位，顯示時合併回原始欄位
            column = "Type" if group == "categorical" else feature
            contributions[column] = (
                contributions.get(column, 0.0) + float(value * weight)
            )

        ranked = sorted(
            contributions.items(),
            key=lambda item: item[1],
            reverse=True,
        )
        first["top_factors"] = [
            {
                "column": column,
                "value": records[row_index][column],
                "contribution": contribution,
            }
            for column, contribution in ranked
            if contribution > 0
        ][:3]

    result = {
        "row_count": len(records),
        "flagged_count": len(flagged),
        "threshold": threshold,
        "top_flagged": flagged[:5],
    }

    result["threshold"] = float(result["threshold"])

    if not getenv("HISTORY_DATABASE_URL"):
        return {**result, "history_saved": False}

    try:
        run_id = await run_in_threadpool(
            save_analysis_history,
            request.session["google_sub"],
            file.filename or "upload.csv",
            engineer_note.strip()[:200],
            result,
        )
    except psycopg.Error as exc:
        logging.getLogger(__name__).warning("歷史紀錄寫入失敗：%s", type(exc).__name__)
        return {**result, "history_saved": False}

    return {**result, "history_saved": True, "run_id": run_id}

# 將實驗結果傳送至 DB FastAPI 保存
async def save_experiment_to_db(
    member_id: int,
    file_name: str,
    csv_text: str,
    result: dict
):

    # 確認內部 API 金鑰已設定
    if not INTERNAL_API_KEY:
        raise RuntimeError("尚未設定內部 API 金鑰")

    # 根據讀取後的 CSV 文字內容產生一組 64 位十六進位識別碼
    file_hash = hashlib.sha256(
        csv_text.encode("utf-8")
    ).hexdigest()

    # 使用目前時間建立預設實驗名稱
    experiment_name = (
        f"AI4I 實驗分析 "
        f"{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}"
    )

    # 整理 DB Schema 所需要的資料
    payload = {
        "member_id": member_id,
        "experiment_name": experiment_name,
        "file_name": file_name,
        "file_hash": file_hash,
        "seed": result["seed"],
        "n_splits": result["n_splits"],
        "train_size": result["train_size"],
        "test_size": result["test_size"],
        "fit_count": result["fit_count"],
        "results": result["results"],
        "note": ""
    }  # HTTP Request 要傳送給 DB 的實際資料內容

    # WEB 與 DB 之間使用內部金鑰進行驗證
    headers = {
        "X-Internal-Key": INTERNAL_API_KEY
    }

    # 建立非同步 HTTP Client
    async with httpx.AsyncClient(
        timeout=10.0,
        trust_env=False
    ) as client:

        # 呼叫 DB 的實驗保存 API
        response = await client.post(
            f"{DB_API_BASE_URL}/api/experiments",
            json=payload,
            headers=headers
        )

        # 如果 DB 回傳錯誤狀態碼，產生例外
        response.raise_for_status()

        # 將 DB 回傳的 JSON 轉為 Python Dictionary
        saved_data = response.json()

        # 確認保存結果格式正確
        if (
            not isinstance(saved_data, dict)
            or type(saved_data.get("batch_id")) is not int
            or not isinstance(saved_data.get("run_oids"), list)
            or len(saved_data["run_oids"]) != len(result["results"])
        ):
            raise ValueError("DB 回傳的實驗保存資料異常")

        return saved_data

# 執行單組或多組機器學習實驗
@app.post(
    "/api/analysis/experiment",
    dependencies=[Depends(require_google_login)]
)
async def experiment_csv(
    request: Request,  #需要取得登入者的 Session
    file: UploadFile,
    configs: str = Form(...)
):

    # 從登入 Session 取得會員 ID
    member_id = request.session.get("member_id")

    if type(member_id) is not int or member_id <= 0:
        raise HTTPException(
            status_code=401,
            detail="請重新登入"
        )

    # 使用原本的 CSV 讀取函式
    csv_text = await read_csv_upload(file)

    # 將前端 JSON 字串轉換成 Python 資料結構
    try:
        experiment_configs = json.loads(configs)

    except json.JSONDecodeError as error:
        raise HTTPException(
            status_code=400,
            detail="實驗設定 JSON 格式錯誤"
        ) from error

    try:
        # 將模型訓練交給執行緒池處理
        result = await run_in_threadpool(
            run_experiment,
            csv_text,
            experiment_configs
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error

    # 實驗完成後，呼叫 DB API 保存實驗結果
    try:
        saved_data = await save_experiment_to_db(
            member_id=member_id,
            file_name=file.filename or "dataset.csv",
            csv_text=csv_text,
            result=result
        )

    except (httpx.HTTPError, ValueError, RuntimeError) as error:

        # 記錄保存錯誤，方便後續除錯
        logging.getLogger(__name__).warning(
            "實驗保存失敗：%s",
            error
        )

        # 即使無法確認保存成功，仍然回傳模型運算結果
        return {
            **result,
            "history_saved": False
        }

    # 保存成功後，回傳實驗結果及資料庫識別碼
    return {
        **result,
        "history_saved": True,
        "batch_id": saved_data["batch_id"],
        "dataset_oid": saved_data["dataset_oid"],
        "model_oid": saved_data["model_oid"],
        "run_oids": saved_data["run_oids"]
    }

# 查詢目前登入會員的實驗歷史紀錄
@app.get(
    "/api/analysis/experiment/history",
    dependencies=[Depends(require_google_login)]
)
async def get_experiment_history(request: Request, response: Response):

    # 從登入 Session 取得會員 ID
    member_id = request.session.get("member_id")

    if type(member_id) is not int or member_id <= 0:
        raise HTTPException(
            status_code=401,
            detail="請重新登入"
        )

    # 確認內部 API 金鑰已設定
    if not INTERNAL_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="尚未設定內部 API 金鑰"
        )

    try:
        # 由 WEB 後端向 DB 後端請求實驗紀錄
        async with httpx.AsyncClient(
            timeout=10.0,
            trust_env=False
        ) as client:

            db_response = await client.get(
                f"{DB_API_BASE_URL}/api/experiments",
                params={"member_id": member_id},
                headers={
                    "X-Internal-Key": INTERNAL_API_KEY
                }
            )

        if db_response.status_code == 403:
            raise HTTPException(
                status_code=403,
                detail="無法取得實驗紀錄，請確認存取權限"
            )

        # 確認 DB API 回應成功
        db_response.raise_for_status()

        # 將 JSON 回應轉換成 Python dictionary
        data = db_response.json()

    except (httpx.HTTPError, ValueError) as error:
        raise HTTPException(
            status_code=502,
            detail="目前無法讀取實驗歷史紀錄"
        ) from error

    # 避免瀏覽器快取個人實驗資料
    response.headers["Cache-Control"] = "no-store"

    return data

#歷史紀錄讀取
@app.get("/api/analysis/history", dependencies=[Depends(require_google_login)])
def get_analysis_history(request: Request, response: Response):
    dsn = getenv("HISTORY_DATABASE_URL")
    if not dsn:
        raise HTTPException(status_code=503, detail="尚未設定歷史紀錄資料庫")

    try:
        with psycopg.connect(dsn, connect_timeout=3) as conn:
            rows = conn.execute(
                """
                SELECT run_id, file_name, engineer_note, result, created_at
                FROM process_eer.web_analysis_history
                WHERE owner_sub = %s
                ORDER BY run_id DESC
                LIMIT 20
                """,
                (request.session["google_sub"],),
            ).fetchall()  #WHERE owner_sub = %s:用的是目前登入者的 ID
    except psycopg.Error:
        raise HTTPException(status_code=503, detail="暫時無法讀取歷史紀錄")

    response.headers["Cache-Control"] = "private, no-store"
    return {
        "items": [
            {
                "run_id": str(run_id),
                "file_name": file_name,
                "engineer_note": note,
                "result": result,
                "created_at": created_at.isoformat(),
            }
            for run_id, file_name, note, result, created_at in rows
        ]
    }

#負責把瀏覽器送去 Google 選帳號，並且公開網址和localhost都可以
@app.get("/auth/google/login")
async def google_login(request: Request, mode: str = "local"):
    if mode == "local":
        redirect_uri = os.environ["GOOGLE_REDIRECT_URI"]
    elif mode == "demo":
        redirect_uri = os.getenv("GOOGLE_DEMO_REDIRECT_URI", "")
        if not redirect_uri:
            raise HTTPException(status_code=503, detail="課程站登入尚未設定")
    else:
        raise HTTPException(status_code=400, detail="不支援的登入模式")

    return await oauth.google.authorize_redirect(request, redirect_uri)

#負責接住選完帳號後的回傳，讓後端驗證身分
@app.get("/auth/google/callback")
async def google_callback(request: Request):
    try:
        token = await oauth.google.authorize_access_token(request)
    except OAuthError:
        raise HTTPException(status_code=400, detail="Google 登入未完成，請從登入入口重試",) from None
    except HTTPError:
        raise HTTPException(status_code=502, detail="目前無法連線到 Google，請稍後重試",) from None

    user_info = token.get("userinfo")
    if not user_info or not user_info.get("sub"):
        raise HTTPException(status_code=400, detail="無法確認 Google 帳號身分")

    allowed_email = os.getenv("GOOGLE_ALLOWED_EMAIL", "").strip().lower()
    allowed_hd = os.getenv("GOOGLE_ALLOWED_HD", "").strip().lower()

    email = (user_info.get("email") or "").strip().lower()
    hosted_domain = (user_info.get("hd") or "").strip().lower()

    if (
        not allowed_email
        or not allowed_hd
        or user_info.get("email_verified") is not True
        or email != allowed_email
        or hosted_domain != allowed_hd
    ):

        raise HTTPException(status_code=403, detail="此 Google 帳號不在名單內")

    # 清除原本的登入狀態
    request.session.clear()

    # Google 身分驗證通過後，同步會員資料至 DB
    member = await sync_google_member(user_info)

    # 儲存 Google 身分識別碼
    request.session["google_sub"] = user_info["sub"]

    # 儲存平台會員編號
    request.session["member_id"] = member["mid"]

    return RedirectResponse(
        url="../../#analysis",
        status_code=303,
        headers={"Cache-Control": "no-store", "Referrer-Policy": "no-referrer"},
    )

#查詢登入狀態的 API
@app.get("/api/auth/me")
def get_login_status(request: Request, response: Response):

    response.headers["Cache-Control"] = "no-store"

    return {
        "logged_in": bool(
            request.session.get("google_sub")
            and request.session.get("member_id")
        ),
        "member_id": request.session.get("member_id")
    }

#登出
@app.post("/api/auth/logout")
def logout(request: Request):
    allowed_origins = {
        "http://localhost:7777",
        "https://demo.wke.csie.ncnu.edu.tw",
    }

    if request.headers.get("origin") not in allowed_origins:
        raise HTTPException(status_code=403, detail="不接受其他網站的登出請求")

    request.session.clear()
    return {"message": "已登出網站"}

@app.get(
    "/docs",
    include_in_schema=False,
    dependencies=[Depends(require_google_login)],
)
def swagger_docs():
    response = get_swagger_ui_html(
        openapi_url="./openapi.json",
        title="製程異常分析輔助平台 API",
    )
    response.headers["Cache-Control"] = "no-store"
    return response


@app.get(
    "/openapi.json",
    include_in_schema=False,
    dependencies=[Depends(require_google_login)],
)
def swagger_schema():
    return JSONResponse(
        content=app.openapi(),
        headers={"Cache-Control": "no-store"},
    )

app.mount(  #掛載（掛接）一個子應用程式或服務到指定網址路徑
    "/",  #網站根網址
    StaticFiles(directory="site", html=True),  #directory="site"：網頁檔案放在 site 資料夾;html=True：開啟根網址時，自動尋找 index.html
    name="site"  #替這組靜態檔案服務命名
)  #當使用者訪問 / 開頭的網址時，把這些請求交給 StaticFiles 處理