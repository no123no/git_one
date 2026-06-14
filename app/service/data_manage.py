import os
import tempfile

import pandas as pd


def csv_to_excel(df: pd.DataFrame, source_path: str) -> str:
	base_name = os.path.splitext(os.path.basename(source_path))[0] or "data"
	temp_file = tempfile.NamedTemporaryFile(
		suffix=f"_{base_name}.xlsx",
		delete=False,
	)
	temp_file.close()

	df.to_excel(temp_file.name, index=False)
	return temp_file.name

