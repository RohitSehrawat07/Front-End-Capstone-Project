// =============================================
//  EduRank — quiz.js
//  Quiz functionality and game logic
// =============================================

// Quiz state variables
let currentQuiz = {
  questions: [],
  currentQuestionIndex: 0,
  score: 0,
  correctAnswers: 0,
  totalQuestions: 5,
  timeRemaining: 30,
  timerInterval: null,
  subject: '',
  difficulty: 'Easy',
  answers: [],
  startTime: null
};

// Sample questions database (in a real app, this would come from a server)
const QUESTIONS_DATABASE = {
  "Mathematics": {
    "Easy": [
      {
        question: "What is 2 + 2?",
        options: ["3", "4", "5", "6"],
        correct: 1
      },
      {
        question: "What is 5 × 3?",
        options: ["8", "15", "12", "18"],
        correct: 1
      },
      {
        question: "What is 10 ÷ 2?",
        options: ["3", "5", "8", "4"],
        correct: 1
      }
    ],
    "Medium": [
      {
        question: "What is the square root of 16?",
        options: ["2", "4", "6", "8"],
        correct: 1
      },
      {
        question: "What is 15% of 200?",
        options: ["20", "25", "30", "35"],
        correct: 2
      }
    ],
    "Hard": [
      {
        question: "What is the derivative of x²?",
        options: ["x", "2x", "x²", "2"],
        correct: 1
      }
    ]
  },
  "Science": {
    "Easy": [
      {
        question: "What is the chemical symbol for water?",
        options: ["H2O", "CO2", "O2", "N2"],
        correct: 0
      },
      {
        question: "How many planets are in our solar system?",
        options: ["7", "8", "9", "10"],
        correct: 1
      }
    ],
    "Medium": [
      {
        question: "What is the powerhouse of the cell?",
        options: ["Nucleus", "Mitochondria", "Ribosome", "Golgi Body"],
        correct: 1
      }
    ],
    "Hard": [
      {
        question: "What is the speed of light?",
        options: ["299,792 km/s", "300,000 km/s", "250,000 km/s", "350,000 km/s"],
        correct: 0
      }
    ]
  },
  "Geography": {
    "Easy": [
      {
        question: "What is the capital of India?",
        options: ["Mumbai", "Delhi", "Kolkata", "Chennai"],
        correct: 1
      }
    ],
    "Medium": [
      {
        question: "Which is the longest river in the world?",
        options: ["Amazon", "Nile", "Yangtze", "Mississippi"],
        correct: 1
      }
    ],
    "Hard": [
      {
        question: "What is the smallest country in the world?",
        options: ["Monaco", "Vatican City", "San Marino", "Liechtenstein"],
        correct: 1
      }
    ]
  },
  "History": {
    "Easy": [
      {
        question: "Who was the first President of India?",
        options: ["Jawaharlal Nehru", "Rajendra Prasad", "Sardar Patel", "Mahatma Gandhi"],
        correct: 1
      }
    ],
    "Medium": [
      {
        question: "In which year did India gain independence?",
        options: ["1945", "1947", "1950", "1952"],
        correct: 1
      }
    ],
    "Hard": [
      {
        question: "Who was the first woman Prime Minister of India?",
        options: ["Indira Gandhi", "Sarojini Naidu", "Rajkumari Amrit Kaur", "Vijaya Lakshmi Pandit"],
        correct: 0
      }
    ]
  },
  "English": {
    "Easy": [
      {
        question: "What is the plural of 'child'?",
        options: ["Childs", "Children", "Childes", "Childrens"],
        correct: 1
      }
    ],
    "Medium": [
      {
        question: "What is the synonym of 'happy'?",
        options: ["Sad", "Joyful", "Angry", "Tired"],
        correct: 1
      }
    ],
    "Hard": [
      {
        question: "What is the meaning of 'ephemeral'?",
        options: ["Permanent", "Short-lived", "Colorful", "Heavy"],
        correct: 1
      }
    ]
  },
  "Computer Science": {
    "Easy": [
      {
        question: "What does CPU stand for?",
        options: ["Central Processing Unit", "Computer Personal Unit", "Central Program Utility", "Computer Processing Utility"],
        correct: 0
      }
    ],
    "Medium": [
      {
        question: "What is the binary representation of decimal 5?",
        options: ["101", "110", "111", "100"],
        correct: 0
      }
    ],
    "Hard": [
      {
        question: "What is the time complexity of binary search?",
        options: ["O(n)", "O(log n)", "O(n²)", "O(1)"],
        correct: 1
      }
    ]
  }
};

// ── Initialize quiz page ──
document.addEventListener('DOMContentLoaded', function() {
  requireLogin();
  setupQuiz();
});

function setupQuiz() {
  // Set up event listeners
  document.getElementById('startQuizBtn').addEventListener('click', startQuiz);
  document.getElementById('nextBtn').addEventListener('click', nextQuestion);
  document.getElementById('retakeQuizBtn').addEventListener('click', resetQuiz);
  document.getElementById('backToDashboardBtn').addEventListener('click', goToDashboard);

  // Load user data
  const student = getCurrentStudent();
  if (student) {
    // Could display user stats here if needed
  }
}

// ── Start the quiz ──
function startQuiz() {
  const subject = document.getElementById('quizSubject').value;
  const difficulty = document.getElementById('quizDifficulty').value;
  const numQuestions = parseInt(document.getElementById('quizQuestions').value);

  // Load questions
  currentQuiz.questions = loadQuestions(subject, difficulty, numQuestions);
  currentQuiz.totalQuestions = currentQuiz.questions.length;
  currentQuiz.subject = subject;
  currentQuiz.difficulty = difficulty;
  currentQuiz.currentQuestionIndex = 0;
  currentQuiz.score = 0;
  currentQuiz.correctAnswers = 0;
  currentQuiz.answers = [];
  currentQuiz.startTime = Date.now();

  // Switch to quiz in progress view
  document.getElementById('quizStart').style.display = 'none';
  document.getElementById('quizInProgress').style.display = 'block';
  document.getElementById('quizResults').style.display = 'none';

  // Start the quiz
  loadQuestion();
  startTimer();
}

// ── Load questions based on filters ──
function loadQuestions(subject, difficulty, numQuestions) {
  let questions = [];

  if (subject && QUESTIONS_DATABASE[subject]) {
    // Load from specific subject
    questions = QUESTIONS_DATABASE[subject][difficulty] || [];
  } else {
    // Load from all subjects
    Object.keys(QUESTIONS_DATABASE).forEach(subj => {
      if (QUESTIONS_DATABASE[subj][difficulty]) {
        questions = questions.concat(QUESTIONS_DATABASE[subj][difficulty]);
      }
    });
  }

  // Shuffle and limit questions
  questions = shuffleArray(questions);
  return questions.slice(0, Math.min(numQuestions, questions.length));
}

// ── Load current question ──
function loadQuestion() {
  const question = currentQuiz.questions[currentQuiz.currentQuestionIndex];

  document.getElementById('questionText').textContent = question.question;
  document.getElementById('currentQuestion').textContent = currentQuiz.currentQuestionIndex + 1;
  document.getElementById('totalQuestions').textContent = currentQuiz.totalQuestions;

  // Update progress bar
  const progressPercent = ((currentQuiz.currentQuestionIndex + 1) / currentQuiz.totalQuestions) * 100;
  document.getElementById('progressFill').style.width = progressPercent + '%';

  // Load options
  const optionsContainer = document.getElementById('optionsContainer');
  optionsContainer.innerHTML = '';

  question.options.forEach((option, index) => {
    const optionDiv = document.createElement('div');
    optionDiv.className = 'option';
    optionDiv.textContent = option;
    optionDiv.onclick = () => selectAnswer(index);
    optionsContainer.appendChild(optionDiv);
  });

  // Reset timer
  currentQuiz.timeRemaining = 30;
  updateTimerDisplay();

  // Disable next button
  document.getElementById('nextBtn').disabled = true;
}

// ── Handle answer selection ──
function selectAnswer(selectedIndex) {
  const question = currentQuiz.questions[currentQuiz.currentQuestionIndex];
  const options = document.querySelectorAll('.option');

  // Remove previous selections
  options.forEach(option => option.classList.remove('selected', 'correct', 'incorrect'));

  // Mark selected option
  options[selectedIndex].classList.add('selected');

  // Check if answer is correct
  const isCorrect = selectedIndex === question.correct;
  if (isCorrect) {
    currentQuiz.correctAnswers++;
    currentQuiz.score += Math.max(10, currentQuiz.timeRemaining);
    options[selectedIndex].classList.add('correct');
  } else {
    options[selectedIndex].classList.add('incorrect');
    options[question.correct].classList.add('correct');
  }

  // Store answer
  currentQuiz.answers.push({
    question: question.question,
    selected: selectedIndex,
    correct: question.correct,
    isCorrect: isCorrect,
    timeTaken: 30 - currentQuiz.timeRemaining
  });

  // Enable next button
  document.getElementById('nextBtn').disabled = false;

  // Stop timer
  clearInterval(currentQuiz.timerInterval);
}

// ── Move to next question ──
function nextQuestion() {
  currentQuiz.currentQuestionIndex++;

  if (currentQuiz.currentQuestionIndex >= currentQuiz.totalQuestions) {
    // Quiz finished
    showResults();
  } else {
    // Load next question
    loadQuestion();
    startTimer();
  }
}

// ── Start timer ──
function startTimer() {
  clearInterval(currentQuiz.timerInterval);
  currentQuiz.timerInterval = setInterval(() => {
    currentQuiz.timeRemaining--;

    if (currentQuiz.timeRemaining <= 0) {
      // Time's up - auto select wrong answer
      selectAnswer(-1); // No selection
    }

    updateTimerDisplay();
  }, 1000);
}

// ── Update timer display ──
function updateTimerDisplay() {
  const timerElement = document.getElementById('timer');
  timerElement.textContent = currentQuiz.timeRemaining + 's';

  // Color coding
  if (currentQuiz.timeRemaining <= 5) {
    timerElement.style.color = 'var(--red)';
  } else if (currentQuiz.timeRemaining <= 10) {
    timerElement.style.color = 'var(--gold)';
  } else {
    timerElement.style.color = 'var(--green)';
  }
}

// ── Show quiz results ──
function showResults() {
  // Hide quiz in progress
  document.getElementById('quizInProgress').style.display = 'none';
  document.getElementById('quizResults').style.display = 'block';

  // Calculate final score
  const accuracy = Math.round((currentQuiz.correctAnswers / currentQuiz.totalQuestions) * 100);
  const timeBonus = Math.max(0, 300 - (Date.now() - currentQuiz.startTime) / 1000); // Bonus for speed
  const finalScore = currentQuiz.score + Math.floor(timeBonus);

  // Update display
  document.getElementById('resultsScore').textContent = `${currentQuiz.correctAnswers}/${currentQuiz.totalQuestions}`;
  document.getElementById('correctAnswers').textContent = currentQuiz.correctAnswers;
  document.getElementById('accuracyPercent').textContent = accuracy + '%';
  document.getElementById('timeBonus').textContent = Math.floor(timeBonus);

  // Update results icon based on performance
  const resultsIcon = document.getElementById('resultsIcon');
  if (accuracy >= 80) {
    resultsIcon.textContent = '🏆';
  } else if (accuracy >= 60) {
    resultsIcon.textContent = '🎉';
  } else if (accuracy >= 40) {
    resultsIcon.textContent = '👍';
  } else {
    resultsIcon.textContent = '💪';
  }

  // Calculate ELO change
  const student = getCurrentStudent();
  if (student) {
    const difficultyLower = currentQuiz.difficulty.toLowerCase();
    console.log('Updating ELO for student:', student.name, 'accuracy:', accuracy, 'difficulty:', difficultyLower);
    const eloResult = updateELOAfterQuiz(student.name, accuracy, difficultyLower);

    if (eloResult) {
      console.log('ELO update result:', eloResult);
      document.getElementById('eloChangeValue').textContent = (eloResult.change >= 0 ? '+' : '') + eloResult.change;
      document.getElementById('newEloRating').textContent = eloResult.newElo;

      // Color code ELO change
      const eloChangeValue = document.getElementById('eloChangeValue');
      if (eloResult.change > 0) {
        eloChangeValue.style.color = 'var(--green)';
      } else if (eloResult.change < 0) {
        eloChangeValue.style.color = 'var(--red)';
      } else {
        eloChangeValue.style.color = 'var(--muted)';
      }
    } else {
      console.error('ELO update failed - no result returned');
    }
  } else {
    console.error('No current student found for ELO update');
  }

  // Update student stats
  updateStudentStats(student.name, accuracy, currentQuiz.correctAnswers);
}

// ── Update student statistics ──
function updateStudentStats(studentName, accuracy, correctAnswers) {
  const student = getStudent(studentName);
  if (!student) return;

  // Update stats
  const newAccuracy = Math.round(((student.accuracy * student.quizzes) + accuracy) / (student.quizzes + 1));
  const newQuizzes = student.quizzes + 1;

  updateStudent(studentName, {
    accuracy: newAccuracy,
    quizzes: newQuizzes,
    activity: Math.min(100, student.activity + 10) // Increase activity
  });
}

// ── Reset quiz to start screen ──
function resetQuiz() {
  clearInterval(currentQuiz.timerInterval);

  document.getElementById('quizStart').style.display = 'block';
  document.getElementById('quizInProgress').style.display = 'none';
  document.getElementById('quizResults').style.display = 'none';
}

// ── Go back to dashboard ──
function goToDashboard() {
  window.location.href = 'dashboard.html';
}

// ── Utility function to shuffle array ──
function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}