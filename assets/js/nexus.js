// ============================================================
// nexus.js — Shared: theme, auth, nav, FAQ, contact
// ============================================================
document.addEventListener('DOMContentLoaded', () => {

  /* ---------- THEME ---------- */
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const applyTheme = (dark) => {
    root.classList.toggle('dark', dark);
    localStorage.setItem('nexus-theme', dark ? 'dark' : 'light');
    if (themeToggle) themeToggle.innerHTML =
      dark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    if (typeof window.updateCharts === 'function') window.updateCharts();
  };
  applyTheme(localStorage.getItem('nexus-theme') === 'dark');
  themeToggle?.addEventListener('click', () =>
    applyTheme(!root.classList.contains('dark')));

  /* ---------- MOBILE MENU (single source of truth) ---------- */
  const mobileToggle = document.getElementById('mobileToggle');
  const mainNav = document.getElementById('mainNav');
  const setNavOpen = (open) => {
    if (!mainNav) return;
    mainNav.dataset.open = String(open);
    mobileToggle?.setAttribute('aria-expanded', String(open));
    if (mobileToggle) mobileToggle.innerHTML =
      open ? '<i class="fas fa-xmark"></i>' : '<i class="fas fa-bars"></i>';
  };
  mobileToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    setNavOpen(mainNav?.dataset.open !== 'true');
  });
  document.addEventListener('click', (e) => {
    if (window.innerWidth > 768) return;
    if (mainNav?.contains(e.target) || mobileToggle?.contains(e.target)) return;
    setNavOpen(false);
  });
  mainNav?.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => setNavOpen(false)));

  /* ---------- AUTH (login / signup) ---------- */
  const loginBtn = document.getElementById('loginBtn');
  const loginModal = document.getElementById('loginModal') &&
    new bootstrap.Modal(document.getElementById('loginModal'));
  const signupModal = document.getElementById('signupModal') &&
    new bootstrap.Modal(document.getElementById('signupModal'));

  const refreshAuthUI = () => {
    const token = localStorage.getItem('token');
    const user  = JSON.parse(localStorage.getItem('user') || 'null');
    if (!loginBtn) return;
    if (token && user) {
      loginBtn.innerHTML = `<i class="fas fa-user-check"></i> ${user.name}`;
      loginBtn.classList.add('logged-in');
    } else {
      loginBtn.innerHTML = '<i class="fas fa-user"></i> Login';
      loginBtn.classList.remove('logged-in');
    }
  };
  refreshAuthUI();

  loginBtn?.addEventListener('click', () => {
    if (localStorage.getItem('token')) {
      if (confirm('Logout?')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        location.reload();
      }
    } else loginModal?.show();
  });

  document.getElementById('showSignupLink')?.addEventListener('click', (e) => {
    e.preventDefault(); loginModal?.hide(); signupModal?.show();
  });
  document.getElementById('showLoginLink')?.addEventListener('click', (e) => {
    e.preventDefault(); signupModal?.hide(); loginModal?.show();
  });

  // Login form
  document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    const msg = document.getElementById('loginMessage');
    if (!email || !password) { msg.innerHTML = '<span class="text-danger">All fields required</span>'; return; }

    const btn = e.submitter || e.target.querySelector('button[type=submit]');
    const orig = btn.innerHTML; btn.disabled = true; btn.innerHTML = 'Logging in...';

    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        msg.innerHTML = '<span class="text-success">Login successful!</span>';
        setTimeout(() => location.reload(), 800);
      } else msg.innerHTML = `<span class="text-danger">${data.message}</span>`;
    } catch {
      msg.innerHTML = '<span class="text-danger">Server error. Is backend running?</span>';
    }
    btn.disabled = false; btn.innerHTML = orig;
  });

  // Signup form
  document.getElementById('signupForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const msg = document.getElementById('signupMessage');
    if (!name || !email || !password) { msg.innerHTML = '<span class="text-danger">All fields required</span>'; return; }
    if (password.length < 6) { msg.innerHTML = '<span class="text-danger">Password min 6 characters</span>'; return; }

    const btn = e.submitter || e.target.querySelector('button[type=submit]');
    const orig = btn.innerHTML; btn.disabled = true; btn.innerHTML = 'Creating...';

    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        msg.innerHTML = '<span class="text-success">Account created!</span>';
        setTimeout(() => location.reload(), 800);
      } else msg.innerHTML = `<span class="text-danger">${data.message}</span>`;
    } catch {
      msg.innerHTML = '<span class="text-danger">Server error</span>';
    }
    btn.disabled = false; btn.innerHTML = orig;
  });

  /* ---------- FAQ ---------- */
  document.querySelectorAll('.faq-item').forEach(item => {
    const q = item.querySelector('.faq-question');
    q?.addEventListener('click', () => {
      document.querySelectorAll('.faq-item').forEach(o => o !== item && o.classList.remove('active'));
      item.classList.toggle('active');
    });
  });

  /* ---------- BACK TO TOP ---------- */
  const backTop = document.getElementById('backToTop');
  window.addEventListener('scroll', () => backTop?.classList.toggle('visible', scrollY > 500));
  backTop?.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- CONTACT ---------- */
  document.getElementById('quickContact')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fb = document.getElementById('formFeedback');
    fb.innerHTML = '<span class="text-success">Message sent. We will reply soon.</span>';
    e.target.reset();
    setTimeout(() => (fb.innerHTML = ''), 4000);
  });

  /* ---------- SCROLL REVEAL ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => en.isIntersecting && en.target.classList.add('visible'));
  }, { threshold: 0.1 });
  document.querySelectorAll('.feature-card, .service-card, .testimonial-card, .team-card, .pricing-card')
    .forEach(el => io.observe(el));
});