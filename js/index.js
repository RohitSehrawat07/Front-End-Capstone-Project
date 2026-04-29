// =============================================
//  EduRank — index.js
//  Login and authentication functionality
// =============================================

document.addEventListener('DOMContentLoaded', function() {
  checkUserSession();
  setupLogoutButton();
  setupEnterKeyListener();
  setupThemeToggle();
});

function setupThemeToggle() {
  const themeButton = document.getElementById('themeToggleBtn');
  if (!themeButton) return;

  const savedTheme = localStorage.getItem('edurank_theme') || 'night';
  applyTheme(savedTheme);
  updateThemeButton(savedTheme, themeButton);

  themeButton.addEventListener('click', function() {
    const nextTheme = document.documentElement.classList.contains('light-theme') ? 'night' : 'day';
    applyTheme(nextTheme);
    localStorage.setItem('edurank_theme', nextTheme);
    updateThemeButton(nextTheme, themeButton);
  });
}

function updateThemeButton(theme, button) {
  if (!button) return;
  if (theme === 'day') {
    button.textContent = '☀️';
    button.title = 'Switch to night mode';
  } else {
    button.textContent = '🌙';
    button.title = 'Switch to day mode';
  }
}

function applyTheme(theme) {
  document.documentElement.classList.toggle('light-theme', theme === 'day');
  document.documentElement.classList.toggle('dark-theme', theme !== 'day');
}

function checkUserSession() {
  const currentStudent = getCurrentStudent();
  if (currentStudent) {
    showUserWidget(currentStudent.name, currentStudent);
  }
}

function openModal() {
  const modal = document.getElementById('modalOverlay');
  const input = document.getElementById('nameInput');
  if (!modal) return;
  modal.classList.add('active');
  if (input) {
    input.focus();
    input.value = '';
  }
  clearError();
}

function closeModal() {
  const modal = document.getElementById('modalOverlay');
  const input = document.getElementById('nameInput');
  if (modal) {
    modal.classList.remove('active');
  }
  if (input) {
    input.value = '';
  }
  clearError();
}

function handleOverlayClick(event) {
  if (event.target.id === 'modalOverlay') {
    closeModal();
  }
}

function setupEnterKeyListener() {
  const input = document.getElementById('nameInput');
  if (input) {
    input.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        enterPlatform();
      }
    });
  }
}

function enterPlatform() {
  const nameInput = document.getElementById('nameInput');
  if (!nameInput) {
    showError('Name input not found. Please refresh.');
    return;
  }

  const name = nameInput.value.trim();
  if (!name) {
    showError('Please enter your name to continue.');
    return;
  }

  if (name.length > 30) {
    showError('Name must be less than 30 characters.');
    return;
  }

  addStudent(name);
  setCurrentStudent(name);
  const student = getCurrentStudent();

  closeModal();
  showUserWidget(name, student);
  window.location.href = 'dashboard.html';
}

function showUserWidget(name, student) {
  const loginBtn = document.getElementById('loginBtn');
  const userWidget = document.getElementById('userWidget');
  const userInitial = document.getElementById('userInitial');
  const userNameLabel = document.getElementById('userNameLabel');
  const heroElo = document.getElementById('heroElo');
  const heroTier = document.querySelector('.tier-badge');

  if (userWidget) {
    if (loginBtn) loginBtn.style.display = 'none';
    userWidget.classList.remove('hidden');
    userWidget.style.display = 'flex';
  } else if (loginBtn) {
    loginBtn.style.display = 'inline-flex';
  }

  if (userInitial) userInitial.textContent = name.charAt(0).toUpperCase();
  if (userNameLabel) userNameLabel.textContent = name;

  if (heroElo && student) {
    heroElo.textContent = student.elo || '1200';
  }
  if (heroTier && student) {
    heroTier.textContent = `${student.tier || 'Bronze'}`;
  }
}

function doLogout() {
  localStorage.removeItem('edurank_current');
  window.location.href = 'index.html';
}

function setupLogoutButton() {
  const logoutButton = document.getElementById('logoutBtn');
  if (logoutButton) {
    logoutButton.addEventListener('click', doLogout);
  }
}

function showError(message) {
  const errorDiv = document.getElementById('modalError');
  if (errorDiv) {
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
  }
}

function clearError() {
  const errorDiv = document.getElementById('modalError');
  if (errorDiv) {
    errorDiv.style.display = 'none';
  }
}

document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    closeModal();
  }
});