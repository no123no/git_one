from flask import Blueprint, render_template

bp = Blueprint('pages', __name__)

@bp.get('/upload')
def upload_page():
    return render_template('upload.html')

@bp.get('/preview')
def preview_page():
    return render_template('preview.html')

@bp.get('/clean')
def clean_page():
    return render_template('clean.html')

@bp.get('/visualize')
def visualize_page():
    return render_template('visualize.html')

@bp.get('/analysis')
def analysis_page():
    return render_template('analysis.html')

@bp.get('/history')
def history_page():
    return render_template('history.html')