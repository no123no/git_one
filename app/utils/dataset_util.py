import os, json
import pandas as pd
from app.config import file_config

def _load_metadata():
    if not os.path.exists(file_config.META_DATA_PATH):
        return {}
    with open(file_config.META_DATA_PATH, 'r', encoding='utf-8') as f:
        return json.load(f)

def _save_metadata(meta):
    with open(file_config.META_DATA_PATH, 'w', encoding='utf-8') as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)


<<<<<<< HEAD
def get_dataset(dataset_id: str) -> tuple[pd.DataFrame | None, int | None]:
=======
def get_dataset(dataset_id: str) -> tuple[pd.DataFrame, int]:
>>>>>>> 891acee (refactor 更新dataset_util中save_origin_dataset函数的参数错误)
    meta = _load_metadata()
    if dataset_id not in meta:
        return None, None

    info = meta[dataset_id]
    file_path = info.get('pathClean') or info.get('pathRaw')
    if not file_path or not os.path.exists(file_path):
        return None, None

    file_ext = os.path.splitext(file_path)[1].lower()
    if file_ext == '.csv':
        df = pd.read_csv(file_path)
    else:
        df = pd.read_excel(file_path)

    return df, info

def save_origin_dataset(df: pd.DataFrame)-> dict:
    meta = _load_metadata()
    dataset_id = str(len(meta)+1)
<<<<<<< HEAD
=======
    if dataset_id not in meta:
        return None
>>>>>>> 891acee (refactor 更新dataset_util中save_origin_dataset函数的参数错误)

    clean_path = os.path.join(file_config.ORIGIN_DATASET_PATH, f"{dataset_id}_origin.csv")
    df.to_csv(clean_path, index=False, encoding='utf-8')
    meta[dataset_id]['pathRaw'] = clean_path
    meta[dataset_id]["pathClean"] = None
    meta[dataset_id]['rowCount'] = len(df)
    meta[dataset_id]['columnCount'] = len(df.columns)
    _save_metadata(meta)
    return meta[dataset_id]

def save_clean_dataset(dataset_id: str, df: pd.DataFrame)-> dict:
    meta = _load_metadata()
    if dataset_id not in meta:
        return None

    clean_path = os.path.join(file_config.CLEANED_DATASET_PATH, f"{dataset_id}_clean.csv")
    df.to_csv(clean_path, index=False, encoding='utf-8')
    meta[dataset_id]['pathClean'] = clean_path
    _save_metadata(meta)
    return meta[dataset_id]
