import os, json
import pandas as pd
from pathlib import Path
from app.config import file_config

ORIGIN_DATASET_DIR = Path(file_config.ORIGIN_DATASET_PATH)
CLEANED_DATASET_DIR = Path(file_config.CLEANED_DATASET_PATH)


def _load_metadata():
    if not os.path.exists(file_config.META_DATA_PATH):
        return {}
    with open(file_config.META_DATA_PATH, 'r', encoding='utf-8') as f:
        return json.load(f)


def _save_metadata(meta):
    with open(file_config.META_DATA_PATH, 'w', encoding='utf-8') as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)


def get_dataset(dataset_id: str) -> tuple[pd.DataFrame, int]:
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


def get_dataset_info(dataset_id: str):
    meta = _load_metadata()
    return meta.get(dataset_id)


def list_datasets():
    return list(_load_metadata().values())


def delete_dataset(dataset_id: str) -> bool:
    meta = _load_metadata()
    info = meta.pop(dataset_id, None)
    if not info:
        return False

    for key in ['pathRaw', 'pathClean']:
        path = info.get(key)
        if path and os.path.exists(path):
            try:
                os.remove(path)
            except OSError:
                pass

    _save_metadata(meta)
    return True


def save_origin_dataset(dataset_id: str, file_path: Path, df: pd.DataFrame, name: str) -> dict:
    meta = _load_metadata()
    meta[dataset_id] = {
        'datasetId': dataset_id,
        'name': name,
        'pathRaw': str(file_path),
        'pathClean': None,
        'rowCount': len(df),
        'columnCount': len(df.columns),
    }
    _save_metadata(meta)
    return meta[dataset_id]


def save_clean_dataset(dataset_id: str, df: pd.DataFrame) -> dict:
    meta = _load_metadata()
    if dataset_id not in meta:
        return None

    CLEANED_DATASET_DIR.mkdir(parents=True, exist_ok=True)
    clean_path = CLEANED_DATASET_DIR / f"{dataset_id}_clean.csv"
    df.to_csv(clean_path, index=False, encoding='utf-8-sig')
    meta[dataset_id]['pathClean'] = str(clean_path)
    _save_metadata(meta)
    return meta[dataset_id]
