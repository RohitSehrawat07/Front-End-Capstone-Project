window.onload=function(){
    const name=localStorage.getItem('edurank_current');
    if(!name){window.location.href='index.html';return;}
    const students=JSON.parse(localStorage.getItem('edurank_students')||'[]');
    const sorted=[...students].sort((a,b)=>b.elo-a.elo);
    const preds=students.map(s=>predictStudent(s));
    const atRisk=students.filter(
      s => predictStudent(s).label === "At Risk"
    );
    const avgElo=Math.round(students.reduce((a,s)=>a+s.elo,0)/students.length);
    const avgAcc=Math.round(students.reduce((a,s)=>a+s.accuracy,0)/students.length);

    // STATS
    document.getElementById('statsRow').innerHTML=`
      <div class="stat-box s1"><div class="stat-num">${students.length}</div><div class="stat-key">Total Students</div></div>
      <div class="stat-box s2"><div class="stat-num" style="color:var(--red)">${atRisk.length}</div><div class="stat-key">At Risk</div></div>
      <div class="stat-box s3"><div class="stat-num" style="color:var(--green)">${avgAcc}%</div><div class="stat-key">Avg Accuracy</div></div>
      <div class="stat-box s4"><div class="stat-num" style="color:var(--cyan)">${avgElo}</div><div class="stat-key">Avg ELO</div></div>
    `;

    // AT RISK ALERTS
    const alertsEl=document.getElementById('alertsWrap');
    if(atRisk.length===0){
      alertsEl.innerHTML='<div class="no-alerts">✅ No at-risk students detected. Class is performing well.</div>';
    } else {
      alertsEl.innerHTML=atRisk.map(s=>`
        <div class="alert-card">
          <div class="alert-icon">🚨</div>
          <div>
            <div class="alert-name">${s.name} — Needs Attention</div>
            <div class="alert-detail">Accuracy: ${s.accuracy}% · Streak: ${s.streak} days · Activity: ${s.activity}%</div>
          </div>
          <div class="alert-elo">${s.elo}</div>
        </div>
      `).join('');
    }

    // CLASS TABLE
    document.getElementById('classTable').innerHTML=sorted.map((s,i)=>{
      const tier=getTier(s.elo);
      const col=getTierColor(tier);
      const p=predictStudent(s);
      return`<div class="tr" style="animation:fadeUp 0.4s ${i*0.06}s ease both;opacity:0">
        <div class="td-rank">${i+1}</div>
        <div class="td-name">${s.name}</div>
        <div class="td-tier" style="color:${col}">${tier}</div>
        <div class="td-elo" style="color:${col}">${s.elo}</div>
        <div class="td-acc">${s.accuracy}%</div>
        <div class="td-streak">🔥${s.streak}</div>
        <div class="td-quiz">${s.quizzes||0}</div>
        <div class="td-pred" style="color:${p.color}">${p.icon} ${p.label}</div>
      </div>`;
    }).join('');

    // Initialize questions tab
    loadQuestions();
    setupQuestionForm();
    setupFilters();
  };

// Tab switching functionality
function showTab(tabName) {
    // Hide all tabs
    document.getElementById('overviewTab').style.display = 'none';
    document.getElementById('questionsTab').style.display = 'none';

    // Remove active class from all tabs
    document.querySelectorAll('.nav-tab').forEach(tab => tab.classList.remove('active'));

    // Show selected tab
    if (tabName === 'overview') {
        document.getElementById('overviewTab').style.display = 'block';
        document.querySelector('.nav-tab:first-child').classList.add('active');
    } else if (tabName === 'questions') {
        document.getElementById('questionsTab').style.display = 'block';
        document.querySelector('.nav-tab:last-child').classList.add('active');
    }
}

// Question management functions
function toggleQuestionForm() {
    const form = document.getElementById('addQuestionForm');
    form.style.display = form.style.display === 'none' ? 'block' : 'none';
}

function setupQuestionForm() {
    const form = document.getElementById('addQuestionForm');
    form.addEventListener('submit', function(e) {
        e.preventDefault();

        const questionData = {
            question: document.getElementById('questionText').value,
            options: [
                document.getElementById('option1').value,
                document.getElementById('option2').value,
                document.getElementById('option3').value,
                document.getElementById('option4').value
            ],
            correctAnswer: parseInt(document.getElementById('correctAnswer').value),
            subject: document.getElementById('subject').value,
            difficulty: document.getElementById('difficulty').value,
            timeLimit: parseInt(document.getElementById('timeLimit').value),
            createdBy: 'Teacher'
        };

        addQuestion(questionData);
        form.reset();
        toggleQuestionForm();
        loadQuestions();
        alert('Question added successfully!');
    });
}

function setupFilters() {
    document.getElementById('filterSubject').addEventListener('change', loadQuestions);
    document.getElementById('filterDifficulty').addEventListener('change', loadQuestions);
}

function loadQuestions() {
    const subjectFilter = document.getElementById('filterSubject').value;
    const difficultyFilter = document.getElementById('filterDifficulty').value;

    let questions = getAllQuestions();

    if (subjectFilter) {
        questions = questions.filter(q => q.subject === subjectFilter);
    }

    if (difficultyFilter) {
        questions = questions.filter(q => q.difficulty === difficultyFilter);
    }

    const container = document.getElementById('questionsContainer');
    container.innerHTML = questions.map(q => `
        <div class="question-card">
            <div class="question-header">
                <div class="question-meta">
                    <span class="subject-tag">${q.subject}</span>
                    <span class="difficulty-tag ${q.difficulty.toLowerCase()}">${q.difficulty}</span>
                    <span class="time-limit">${q.timeLimit}s</span>
                </div>
                <div class="question-actions">
                    <button class="btn-small" onclick="editQuestion(${q.id})">Edit</button>
                    <button class="btn-small danger" onclick="deleteQuestion(${q.id})">Delete</button>
                </div>
            </div>
            <div class="question-text">${q.question}</div>
            <div class="question-options">
                ${q.options.map((option, index) => `
                    <div class="option ${index === q.correctAnswer ? 'correct' : ''}">
                        ${String.fromCharCode(65 + index)}. ${option}
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');
}

function editQuestion(id) {
    const question = getQuestion(id);
    if (!question) return;

    // Populate form with question data
    document.getElementById('questionText').value = question.question;
    document.getElementById('option1').value = question.options[0];
    document.getElementById('option2').value = question.options[1];
    document.getElementById('option3').value = question.options[2];
    document.getElementById('option4').value = question.options[3];
    document.getElementById('correctAnswer').value = question.correctAnswer;
    document.getElementById('subject').value = question.subject;
    document.getElementById('difficulty').value = question.difficulty;
    document.getElementById('timeLimit').value = question.timeLimit;

    // Show form
    toggleQuestionForm();

    // Change form submission to update
    const form = document.getElementById('addQuestionForm');
    form.onsubmit = function(e) {
        e.preventDefault();

        const updatedData = {
            question: document.getElementById('questionText').value,
            options: [
                document.getElementById('option1').value,
                document.getElementById('option2').value,
                document.getElementById('option3').value,
                document.getElementById('option4').value
            ],
            correctAnswer: parseInt(document.getElementById('correctAnswer').value),
            subject: document.getElementById('subject').value,
            difficulty: document.getElementById('difficulty').value,
            timeLimit: parseInt(document.getElementById('timeLimit').value)
        };

        updateQuestion(id, updatedData);
        form.reset();
        toggleQuestionForm();
        loadQuestions();
        form.onsubmit = setupQuestionForm; // Reset to add mode
        alert('Question updated successfully!');
    };
}

function deleteQuestion(id) {
    if (confirm('Are you sure you want to delete this question?')) {
        deleteQuestion(id);
        loadQuestions();
        alert('Question deleted successfully!');
    }
}