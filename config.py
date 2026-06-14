import os

SECRET_KEY = "data-analyse-project-2026-secret"
SQLALCHEMY_DATABASE_URI = "sqlite:///data_analyse.db"
SQLALCHEMY_DATABASE_TRACK_MODIFICATIONS = False
MAX_CONTENT_LENGTH = 20 * 1024 * 1024

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
ORIGIN_DATASET_PATH = os.path.join(BASE_DIR, "datasets", "origin_dataset")
CLEANED_DATASET_PATH = os.path.join(BASE_DIR, "datasets", "cleaned_dataset")
META_DATA_PATH = os.path.join(BASE_DIR, "datasets", "metadata.json")
