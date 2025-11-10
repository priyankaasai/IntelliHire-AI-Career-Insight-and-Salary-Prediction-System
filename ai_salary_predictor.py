# ai_salary_predictor.py
import os
import json
import pickle
import io
from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import pdfplumber
import re

# load model and skill list
MODEL_PATH = 'model.pkl'
SKILL_FILE = 'skill_list.json'

app = Flask(__name__)
CORS(app)

if not os.path.exists(MODEL_PATH):
    raise FileNotFoundError("model.pkl not found. Run train_model.py first.")

with open(MODEL_PATH, 'rb') as f:
    model = pickle.load(f)

with open(SKILL_FILE, 'r', encoding='utf-8') as f:
    SKILLS = json.load(f)

# helper: extract text from uploaded PDF file storage
def extract_text_from_pdf(file_stream):
    text_parts = []
    try:
        with pdfplumber.open(file_stream) as pdf:
            for page in pdf.pages:
                txt = page.extract_text()
                if txt:
                    text_parts.append(txt)
    except Exception:
        # fallback: try reading as bytes and decode
        try:
            file_stream.seek(0)
            raw = file_stream.read()
            text_parts.append(raw.decode('utf-8', errors='ignore'))
        except Exception:
            pass
    return "\n".join(text_parts)

# helper: normalize text and match skills (simple token/phrase match)
def extract_skills_from_text(text):
    found = set()
    t = text.lower()
    # normalize punctuation
    t = re.sub(r'[^a-z0-9\s]', ' ', t)
    for skill in SKILLS:
        # match whole words or phrases
        if re.search(r'\b' + re.escape(skill.lower()) + r'\b', t):
            found.add(skill)
    return sorted(found)

# endpoint: health
@app.route('/')
def health():
    return jsonify({"status": "ok", "message": "Resume Evaluator API running"})

# endpoint: upload resume and get extracted skills (POST multipart/form-data)
@app.route('/upload_resume', methods=['POST'])
def upload_resume():
    # optional fields from frontend
    experience = request.form.get('experience')
    experience = float(experience) if experience not in (None, '', 'null') else None
    # file
    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
    f = request.files['file']
    if f.filename == '':
        return jsonify({"error": "No selected file"}), 400

    # read pdf bytes
    file_bytes = io.BytesIO(f.read())
    text = extract_text_from_pdf(file_bytes)
    skills = extract_skills_from_text(text)

    # if no experience provided, try to parse "years" mention in resume (simple heuristic)
    if experience is None:
        # search for patterns like "X years" or "X+ years"
        m = re.search(r'(\d{1,2})\s*\+\s*years|\b(\d{1,2})\s+years\b', text.lower())
        if m:
            years = m.group(1) or m.group(2)
            try:
                experience = float(years)
            except:
                experience = 0.0
        else:
            experience = 0.0

    return jsonify({
        "skills": skills,
        "experience": experience,
        "raw_text_snippet": text[:800]  # small preview for debugging
    })

# endpoint: predict salary from experience and skill_count (POST JSON)
@app.route('/predict', methods=['POST'])
def predict():
    data = request.get_json(force=True)
    experience = float(data.get('experience', 0))
    skills = data.get('skills', [])  # list
    skill_count = len(skills)

    X = np.array([[experience, skill_count]])
    pred = model.predict(X)[0]
    pred = max(0.0, float(pred))

    # provide simple recommendations: top skills not present
    missing = [s for s in SKILLS if s not in skills]
    # recommend top 5 missing technical skills
    recommend = missing[:5]

    return jsonify({
        "predicted_salary": round(pred, 2),
        "skill_count": skill_count,
        "recommended_upskilling": recommend
    })

if __name__ == '__main__':
    app.run(debug=True)
