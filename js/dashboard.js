// =============================================
//  EduRank — dashboard.js
//  Dashboard functionality and UI updates
// =============================================

document.addEventListener('DOMContentLoaded', function() {
  const currentStudent = getCurrentStudent();
  if (!currentStudent) {
    window.location.href = 'index.html';
    return;
  }
  loadDashboardData(currentStudent);
});

function loadDashboardData(currentStudent) {
  const name = currentStudent.name;
  document.getElementById('navName').textContent = name || 'Student';
  document.getElementById('titleName').textContent = name || 'Student';
  document.getElementById('navElo').textContent = `${currentStudent.elo || 1200} ELO`;
  document.getElementById('eloDisplay').textContent = currentStudent.elo || 1200;
  const tier = getTier(currentStudent.elo || 1200);
  document.getElementById('tierDisplay').textContent = `${getTierIcon(currentStudent.elo || 1200)} ${tier}`;
  document.getElementById('statAccuracy').textContent = `${currentStudent.accuracy || 0}%`;
  document.getElementById('statStreak').textContent = currentStudent.streak || 0;
  document.getElementById('statRank').textContent = getRank(name) || '—';

  renderMiniLeaderboard();
  renderPredictionSummary(currentStudent);
}

function renderMiniLeaderboard() {
  const students = getAllStudents().slice().sort((a, b) => (b.elo || 1200) - (a.elo || 1200));
  const container = document.getElementById('lbMini');
  if (!container) return;
  container.innerHTML = students.slice(0, 3).map((student, index) => `
    <div class="prediction-card">
      <div class="prediction-rank">#${index + 1}</div>
      <div class="prediction-name">${student.name}</div>
      <div class="prediction-elo">${student.elo} ELO</div>
    </div>
  `).join('');
}

function renderPredictionSummary(currentStudent) {
  const prediction = predictStudent(currentStudent);
  const container = document.getElementById('predMini');
  if (!container) return;
  container.innerHTML = `
    <div class="prediction-card">
      <div class="prediction-name">${currentStudent.name}</div>
      <div class="prediction-tier">${prediction.label}</div>
      <div class="prediction-elo">${currentStudent.elo || 1200} ELO</div>
      <div class="prediction-label" style="color:${prediction.color}">${prediction.icon} ${prediction.label}</div>
    </div>
  `;
}

function getRank(name) {
  const students = getAllStudents();
  const sorted = students
    .slice()
    .sort((a, b) => (b.elo || 1200) - (a.elo || 1200))
    .map(student => student.name);
  const rank = sorted.indexOf(name);
  return rank === -1 ? '—' : rank + 1;
}

function doLogout(event) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  localStorage.removeItem('edurank_current');
  window.location.href = 'index.html';
}

function showTab(tabName) {
  document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(btn => btn.classList.remove('active'));
  document.getElementById(tabName + 'Tab')?.classList.add('active');
}
