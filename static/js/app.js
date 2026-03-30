/* ===================================================
   SmartLearn — Shared JavaScript
   =================================================== */

// ===== Particle Generator =====
function createParticles(container, count = 30) {
  const el = document.querySelector(container);
  if (!el) return;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.classList.add('particle');
    p.style.left = Math.random() * 100 + '%';
    p.style.animationDuration = (6 + Math.random() * 10) + 's';
    p.style.animationDelay = Math.random() * 8 + 's';
    p.style.width = (2 + Math.random() * 3) + 'px';
    p.style.height = p.style.width;
    el.appendChild(p);
  }
}

// ===== Toast Notification =====
function showToast(message, type = 'success', duration = 3000) {
  // Remove existing toasts
  document.querySelectorAll('.toast').forEach(t => t.remove());

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, duration);
}

// ===== Password Visibility Toggle =====
function initPasswordToggles() {
  document.querySelectorAll('.password-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.parentElement.querySelector('input');
      if (!input) return;
      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      btn.textContent = isPassword ? '🙈' : '👁️';
    });
  });
}

// ===== Simple Client-side Validation =====
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePassword(password) {
  return password.length >= 8;
}

// ===== Local Storage Helpers (mock auth) =====
const AUTH_KEY = 'smartlearn_users';
const SESSION_KEY = 'smartlearn_session';

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_KEY)) || [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(users));
}

function setSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({
    name: user.name,
    email: user.email,
    loggedInAt: new Date().toISOString()
  }));
}

function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

function requireAuth() {
  const session = getSession();
  if (!session) {
    window.location.href = 'login.html';
    return null;
  }
  return session;
}

// ===== Register Handler =====
function handleRegister(e) {
  e.preventDefault();
  const btn = e.target.querySelector('.btn-primary');
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const confirm = document.getElementById('reg-confirm').value;

  // Validate
  if (!name) return showToast('Please enter your full name.', 'error');
  if (!validateEmail(email)) return showToast('Please enter a valid email.', 'error');
  if (!validatePassword(password)) return showToast('Password must be at least 8 characters.', 'error');
  if (password !== confirm) return showToast('Passwords do not match.', 'error');

  // Check if user exists
  const users = getUsers();
  if (users.find(u => u.email === email)) {
    return showToast('An account with this email already exists.', 'error');
  }

  // Save user
  btn.classList.add('loading');
  setTimeout(() => {
    users.push({ name, email, password });
    saveUsers(users);
    showToast('Account created! Redirecting to login...', 'success');
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1500);
  }, 1200);
}

// ===== Login Handler =====
function handleLogin(e) {
  e.preventDefault();
  const btn = e.target.querySelector('.btn-primary');
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  if (!validateEmail(email)) return showToast('Please enter a valid email.', 'error');
  if (!password) return showToast('Please enter your password.', 'error');

  const users = getUsers();
  const user = users.find(u => u.email === email && u.password === password);

  btn.classList.add('loading');
  setTimeout(() => {
    if (user) {
      setSession(user);
      showToast(`Welcome back, ${user.name}!`, 'success');
      setTimeout(() => {
        window.location.href = 'home.html';
      }, 1200);
    } else {
      btn.classList.remove('loading');
      showToast('Invalid email or password.', 'error');
    }
  }, 1200);
}

// ===== Logout =====
function handleLogout() {
  clearSession();
  showToast('Logged out successfully.', 'success');
  setTimeout(() => {
    window.location.href = 'login.html';
  }, 800);
}

// ===== Navbar Scroll Effect =====
function initNavbarScroll() {
  const nav = document.querySelector('.navbar');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 20);
  });
}

// ===== Initialize on DOM Ready =====
document.addEventListener('DOMContentLoaded', () => {
  createParticles('.particles', 25);
  initPasswordToggles();
  initNavbarScroll();

  // Bind forms
  const loginForm = document.getElementById('login-form');
  if (loginForm) loginForm.addEventListener('submit', handleLogin);

  const registerForm = document.getElementById('register-form');
  if (registerForm) registerForm.addEventListener('submit', handleRegister);

  // Bind logout
  const logoutBtn = document.getElementById('btn-logout');
  if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);

  // Home page: populate user info
  const session = getSession();
  if (session) {
    const greetEl = document.getElementById('greeting-name');
    if (greetEl) greetEl.textContent = session.name.split(' ')[0];

    const avatarEl = document.getElementById('user-avatar');
    if (avatarEl) avatarEl.textContent = session.name.charAt(0).toUpperCase();
  }
});
