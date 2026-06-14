import pandas as pd
import numpy as np


def get_missing_positions(df, columns):
    positions = []
    for col in columns:
        if col not in df.columns:
            continue
        null_mask = df[col].isna()
        for idx in df[null_mask].index:
            positions.append({"row": int(idx), "col": str(col)})
    return positions


def handle_missing_values(df, strategy, columns, custom_value=None):
    count = 0
    result = df.copy()

    for col in columns:
        if col not in result.columns:
            continue
        null_count = result[col].isna().sum()
        count += null_count

        if strategy == 'drop':
            result = result.dropna(subset=[col])
        elif strategy == 'mean':
            if pd.api.types.is_numeric_dtype(result[col]):
                result[col] = result[col].fillna(result[col].mean())
        elif strategy == 'median':
            if pd.api.types.is_numeric_dtype(result[col]):
                result[col] = result[col].fillna(result[col].median())
        elif strategy == 'mode':
            mode_vals = result[col].mode()
            if len(mode_vals) > 0:
                result[col] = result[col].fillna(mode_vals.iloc[0])
        elif strategy == 'custom':
            if custom_value is not None:
                result[col] = result[col].fillna(custom_value)

    return result, int(count)


def get_outlier_positions(df, columns, method, threshold=3.0):
    positions = []

    for col in columns:
        if col not in df.columns:
            continue
        if not pd.api.types.is_numeric_dtype(df[col]):
            continue

        series = df[col].dropna()
        if len(series) == 0:
            continue

        if method == 'iqr':
            q1 = series.quantile(0.25)
            q3 = series.quantile(0.75)
            iqr = q3 - q1
            lower = q1 - 1.5 * iqr
            upper = q3 + 1.5 * iqr
            outlier_mask = (df[col] < lower) | (df[col] > upper)
        elif method == 'zscore':
            mean_val = series.mean()
            std_val = series.std()
            if std_val == 0:
                continue
            z_scores = np.abs((series - mean_val) / std_val)
            outlier_indices = series.index[z_scores > threshold]
            outlier_mask = df.index.isin(outlier_indices)
        else:
            continue

        for idx in df[outlier_mask].index:
            positions.append({"row": int(idx), "col": str(col)})

    return positions


def clean_dataset(df, params):
    columns = params.get('columns')
    if columns is None:
        columns = list(df.columns)

    columns = [str(c) for c in columns if c in df.columns]

    highlight_mode = params.get('highlight', 'both')
    missing_strategy = params.get('missingStrategy')
    outlier_method = params.get('outlierMethod')
    missing_value = params.get('missingValue')
    outlier_threshold = float(params.get('outlierThreshold', 3.0))

    highlights = {"missing": [], "outlier": []}

    if highlight_mode in ('missing', 'both'):
        highlights['missing'] = get_missing_positions(df, columns)

    missing_handled = None
    if missing_strategy:
        df, missing_count = handle_missing_values(df, missing_strategy, columns, missing_value)
        missing_handled = {"method": missing_strategy, "count": missing_count}

    if highlight_mode in ('outlier', 'both') and outlier_method:
        highlights['outlier'] = get_outlier_positions(df, columns, outlier_method, outlier_threshold)

    outlier_handled = None
    if outlier_method:
        outlier_handled = {"method": outlier_method, "count": len(highlights['outlier'])}

    report = {
        "missingHandled": missing_handled,
        "outlierHandled": outlier_handled,
        "highlights": highlights
    }

    return df, report
