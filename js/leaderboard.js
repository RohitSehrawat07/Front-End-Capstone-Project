// =============================================
//  EduRank — leaderboard.js
//  Render full class leaderboard
// =============================================

document.addEventListener('DOMContentLoaded', function() {
  requireLogin();
  renderLeaderboard();
});

function renderLeaderboard() {
  const students = getAllStudents().slice().sort((a, b) => (b.elo || 1200) - (a.elo || 1200));
  const currentStudent = getCurrentStudent();
  const container = document.getElementById('leaderboardTable');
  if (!container) return;

  container.innerHTML = students.map((student, index) => `
    <div class="leaderboard-row ${currentStudent?.name === student.name ? 'highlight' : ''}">
      <div class="leaderboard-rank">#${index + 1}</div>
      <div class="leaderboard-name">${student.name}</div>
      <div class="leaderboard-elo">${student.elo} ELO</div>
      <div class="leaderboard-tier">${student.tier || getTier(student.elo)}</div>
    </div>
  `).join('');
}
