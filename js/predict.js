// =============================================
//  EduRank — predict.js
//  AI Performance prediction functionality
// =============================================

document.addEventListener('DOMContentLoaded', function() {
  const currentStudent = getCurrentStudent();
  if (!currentStudent) {
    window.location.href = 'index.html';
    return;
  }
  loadPredictions();
});

function loadPredictions() {
  const students = getAllStudents();
  const predictions = Object.entries(students).map(([name, student]) => ({
    name,
    elo: student.elo || 1200,
    tier: getTierFromELO(student.elo || 1200),
    prediction: predictPerformance(student),
    accuracy: student.accuracy || 0
  }));

  predictions.sort((a, b) => b.elo - a.elo);
  displayPredictions(predictions);
}

function predictPerformance(student) {
  const elo = student.elo || 1200;
  const accuracy = student.accuracy || 50;
  let score = (elo / 1200) * 0.6 + (accuracy / 100) * 0.4;
  score = Math.round(score * 100);
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Average';
  if (score >= 20) return 'Below Average';
  return 'Needs Improvement';
}

function displayPredictions(predictions) {
  const container = document.getElementById('predictionsContainer');
  if (!container) return;
  container.innerHTML = predictions.map((p, index) => `
    <div class="prediction-card">
      <div class="prediction-rank">#${index + 1}</div>
      <div class="prediction-name">${p.name}</div>
      <div class="prediction-elo">${p.elo} ELO</div>
      <div class="prediction-tier">${p.tier}</div>
      <div class="prediction-label">${p.prediction}</div>
    </div>
  `).join('');
}
