# train_model.py
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
import pickle
import json

# Create a small synthetic dataset for demo
# Features: experience (years), skill_count (number of relevant skills)
np.random.seed(42)
n = 200
experience = np.random.randint(0, 16, n)  # 0..15 years
skill_count = np.random.randint(0, 12, n)  # number of matched skills
# base salary
salary = 30000 + experience * 5000 + skill_count * 4000 + (np.random.randn(n) * 8000)
salary = np.maximum(salary, 15000)  # ensure positive

df = pd.DataFrame({
    'experience': experience,
    'skill_count': skill_count,
    'salary': salary
})

X = df[['experience', 'skill_count']]
y = df['salary']

model = RandomForestRegressor(n_estimators=100, random_state=42)
model.fit(X, y)

# Save model
with open('model.pkl', 'wb') as f:
    pickle.dump(model, f)

print("Model trained and saved to model.pkl")

# Write a realistic skill list (extend as needed)
skills = [
    "python","java","c++","sql","machine learning","deep learning","pytorch",
    "tensorflow","nlp","data analysis","pandas","numpy","scikit-learn",
    "computer vision","aws","azure","docker","kubernetes","git","rest api",
    "javascript","react","node","django","flask","cloud","big data","spark",
    "hadoop","linux","excel","communication","problem solving"
]

with open('skill_list.json', 'w', encoding='utf-8') as f:
    json.dump(skills, f, ensure_ascii=False, indent=2)

print("Skill list saved to skill_list.json")
