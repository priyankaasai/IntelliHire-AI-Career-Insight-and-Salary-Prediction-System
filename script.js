// script.js
const UPLOAD_URL = "http://127.0.0.1:5000/upload_resume";
const PREDICT_URL = "http://127.0.0.1:5000/predict";

const uploadForm = document.getElementById('uploadForm');
const resumeFile = document.getElementById('resumeFile');
const expInput = document.getElementById('expInput');

const skillsListEl = document.getElementById('skillsList');
const salaryValueEl = document.getElementById('salaryValue');
const skillCountEl = document.getElementById('skillCount'); // not in DOM but safe
const recommendList = document.getElementById('recommendList');
const uploadMessage = document.getElementById('uploadMessage');

uploadForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  uploadMessage.textContent = '';
  if (!resumeFile.files || resumeFile.files.length === 0) {
    uploadMessage.textContent = 'Please select a PDF resume.';
    return;
  }

  const formData = new FormData();
  formData.append('file', resumeFile.files[0]);
  const expVal = expInput.value;
  if (expVal) formData.append('experience', expVal);

  uploadMessage.textContent = 'Analyzing resume...';
  try {
    const res = await fetch(UPLOAD_URL, { method: 'POST', body: formData });
    if (!res.ok) {
      const err = await res.json();
      uploadMessage.textContent = 'Error: ' + (err.error || 'Upload failed');
      return;
    }
    const data = await res.json();
    displaySkills(data.skills);
    uploadMessage.textContent = 'Skills extracted. Estimating salary...';

    // call predict
    const predictRes = await fetch(PREDICT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ experience: data.experience || 0, skills: data.skills })
    });
    const p = await predictRes.json();
    displayPrediction(p);

    uploadMessage.textContent = 'Done';
  } catch (err) {
    console.error(err);
    uploadMessage.textContent = 'Unexpected error. Check backend server.';
  }
});

function displaySkills(skills) {
  skillsListEl.innerHTML = '';
  if (!skills || skills.length === 0) {
    skillsListEl.innerHTML = '<div class="muted">No skills detected.</div>';
    return;
  }
  skills.forEach(s => {
    const el = document.createElement('div');
    el.className = 'skill-pill';
    el.textContent = s;
    skillsListEl.appendChild(el);
  });
}

function displayPrediction(p) {
  salaryValueEl.textContent = `₹ ${Number(p.predicted_salary).toLocaleString('en-IN')}`;
  // skill count box (optional)
  // show recommendations
  recommendList.innerHTML = '';
  if (p.recommended_upskilling && p.recommended_upskilling.length) {
    p.recommended_upskilling.forEach(r => {
      const li = document.createElement('li');
      li.textContent = r;
      recommendList.appendChild(li);
    });
  } else {
    recommendList.innerHTML = '<li class="muted">No suggestions available.</li>';
  }
}
