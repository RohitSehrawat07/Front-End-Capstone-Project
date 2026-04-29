// =============================================
//  EduRank — daily.js
//  Daily challenge and completion logic
// =============================================

const DAILY_QUESTION = {
  question: 'What is the powerhouse of the cell?',
  options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Golgi body'],
  answer: 1
};

function getDailyKey(name) {
  const date = new Date().toISOString().slice(0, 10);
  return `edurank_daily_${name}_${date}`;
}

function hasDailyAttempt(name) {
  return Boolean(localStorage.getItem(getDailyKey(name)));
}

function markDailyAttempt(name, data) {
  localStorage.setItem(getDailyKey(name), JSON.stringify(data));
}

function renderDaily() {
  requireLogin();
  const student = getCurrentStudent();
  if (!student) return;

  const status = document.getElementById('dailyStatus');
  const questionContainer = document.getElementById('dailyQuestion');
  const feedback = document.getElementById('dailyFeedback');

  if (hasDailyAttempt(student.name)) {
    status.textContent = 'You have already completed today’s daily challenge.';
    status.className = 'alert success';
    questionContainer.innerHTML = `<p>Come back tomorrow for a new challenge.</p>`;
    return;
  }

  status.textContent = 'One question per day. Answer correctly to earn +15 ELO.';
  status.className = 'alert info';
  feedback.textContent = '';

  questionContainer.innerHTML = `
    <div class="question-card">
      <div class="question-text">${DAILY_QUESTION.question}</div>
      <div class="options">${DAILY_QUESTION.options.map((option, index) => `
        <button class="btn-secondary" type="button" onclick="selectDailyAnswer(${index})" id="dailyOption${index}">${option}</button>
      `).join('')}</div>
    </div>
    <button class="btn-primary" onclick="submitDaily()">Submit Answer</button>
  `;
}

let selectedDailyIndex = null;

function selectDailyAnswer(index) {
  selectedDailyIndex = index;
  DAILY_QUESTION.options.forEach((_, i) => {
    const button = document.getElementById(`dailyOption${i}`);
    if (button) {
      button.classList.toggle('selected', i === index);
    }
  });
}

function submitDaily() {
  const student = getCurrentStudent();
  if (!student) return;
  const feedback = document.getElementById('dailyFeedback');

  if (selectedDailyIndex === null) {
    feedback.textContent = 'Please select an answer before submitting.';
    feedback.className = 'alert error';
    return;
  }

  const correct = selectedDailyIndex === DAILY_QUESTION.answer;
  markDailyAttempt(student.name, { correct, time: Date.now() });

  if (correct) {
    updateStudent(student.name, { elo: (student.elo || 1000) + 15, streak: (student.streak || 0) + 1 });
    feedback.textContent = 'Correct! +15 ELO added to your score.';
    feedback.className = 'alert success';
  } else {
    feedback.textContent = 'Incorrect. Try again tomorrow.';
    feedback.className = 'alert warning';
  }

  renderDaily();
}

window.addEventListener('DOMContentLoaded', renderDaily);
