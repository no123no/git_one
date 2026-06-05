import os
import json
import uuid
import pandas as pd

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATASETS_DIR = os.path.join(BASE_DIR, 'app', 'datasets')
METADATA_FILE = os.path.join(DATASETS_DIR, 'metadata.json')


def _ensure_dir():
    if not os.path.exists(DATASETS_DIR):
        os.makedirs(DATASETS_DIR)


def _load_metadata():
    _ensure_dir()
    if not os.path.exists(METADATA_FILE):
        return {}
    with open(METADATA_FILE, 'r', encoding='utf-8') as f:
        return json.load(f)


def _save_metadata(meta):
    _ensure_dir()
    with open(METADATA_FILE, 'w', encoding='utf-8') as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)


def create_dataset(file_path, name=None):
    _ensure_dir()
    dataset_id = str(uuid.uuid4())[:8]
    file_ext = os.path.splitext(file_path)[1].lower()
    dest_filename = f"{dataset_id}{file_ext}"
    dest_path = os.path.join(DATASETS_DIR, dest_filename)

    with open(file_path, 'rb') as src:
        with open(dest_path, 'wb') as dst:
            dst.write(src.read())

    if file_ext == '.csv':
        df = pd.read_csv(dest_path)
    elif file_ext in ('.xls', '.xlsx'):
        df = pd.read_excel(dest_path)
    else:
        raise ValueError('Unsupported file type')

    meta = _load_metadata()
    meta[dataset_id] = {
        'datasetId': dataset_id,
        'name': name or os.path.basename(file_path),
        'pathRaw': dest_path,
        'pathClean': None,
        'rowCount': len(df),
        'columnCount': len(df.columns)
    }
    _save_metadata(meta)
    return meta[dataset_id]


def get_dataset(dataset_id):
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


def save_cleaned_dataset(dataset_id, df):
    meta = _load_metadata()
    if dataset_id not in meta:
        return None

    clean_path = os.path.join(DATASETS_DIR, f"{dataset_id}_clean.csv")
    df.to_csv(clean_path, index=False, encoding='utf-8')
    meta[dataset_id]['pathClean'] = clean_path
    meta[dataset_id]['rowCount'] = len(df)
    meta[dataset_id]['columnCount'] = len(df.columns)
    _save_metadata(meta)
    return meta[dataset_id]
