// /* ============================================================
//    nexus.js — Shared logic: theme, nav, auth, FAQ, contact,
//    back-to-top, reveal animations.
//    No emojis anywhere. Font Awesome icons only.
//    ============================================================ */
// (function () {
//   'use strict';

//   /* ---------- THEME ---------- */
//   const root = document.documentElement;
//   const themeToggle = document.getElementById('themeToggle');

//   function applyTheme(isDark) {
//     root.classList.toggle('dark', isDark);
//     localStorage.setItem('nexus-theme', isDark ? 'dark' : 'light');
//     if (themeToggle) {
//       themeToggle.innerHTML = isDark
//         ? '<i class="fas fa-sun"></i>'
//         : '<i class="fas fa-moon"></i>';
//     }
//   }
//   applyTheme(localStorage.getItem('nexus-theme') === 'dark');
//   themeToggle?.addEventListener('click', () =>
//     applyTheme(!root.classList.contains('dark'))
//   );

//   /* ---------- MOBILE NAV (landing) ---------- */
//   const mobileToggle = document.getElementById('mobileToggle');
//   const mainNav = document.getElementById('mainNav');

//   function setNavOpen(open) {
//     if (!mainNav) return;
//     mainNav.dataset.open = String(open);
//     mobileToggle?.setAttribute('aria-expanded', String(open));
//     if (mobileToggle) {
//       mobileToggle.innerHTML = open
//         ? '<i class="fas fa-xmark"></i>'
//         : '<i class="fas fa-bars"></i>';
//     }
//   }
//   mobileToggle?.addEventListener('click', (e) => {
//     e.stopPropagation();
//     setNavOpen(mainNav?.dataset.open !== 'true');
//   });
//   document.addEventListener('click', (e) => {
//     if (window.innerWidth > 768 || !mainNav) return;
//     if (mainNav.contains(e.target) || mobileToggle?.contains(e.target)) return;
//     setNavOpen(false);
//   });
//   mainNav?.querySelectorAll('a').forEach((a) =>
//     a.addEventListener('click', () => setNavOpen(false))
//   );

//   /* ---------- SIDEBAR (dashboard) ---------- */
//   const sidebarToggle = document.getElementById('sidebarToggle');
//   const sidebar = document.getElementById('sidebar');
//   const sidebarOverlay = document.getElementById('sidebarOverlay');

//   function setSidebarOpen(open) {
//     if (!sidebar) return;
//     sidebar.dataset.open = String(open);
//     sidebarToggle?.setAttribute('aria-expanded', String(open));
//     sidebarOverlay?.classList.toggle('hidden', !open);
//     if (sidebarToggle) {
//       sidebarToggle.innerHTML = open
//         ? '<i class="fas fa-xmark"></i>'
//         : '<i class="fas fa-bars"></i>';
//     }
//   }
//   sidebarToggle?.addEventListener('click', () =>
//     setSidebarOpen(sidebar?.dataset.open !== 'true')
//   );
//   sidebarOverlay?.addEventListener('click', () => setSidebarOpen(false));

//   /* Dashboard panel switching */
//   const panels = document.querySelectorAll('[data-panel-content]');
//   const navItems = document.querySelectorAll('#sidebarNav .nav-item');
//   navItems.forEach((btn) => {
//     btn.addEventListener('click', () => {
//       const name = btn.dataset.panel;
//       navItems.forEach((b) => b.classList.toggle('active', b === btn));
//       panels.forEach((p) =>
//         p.classList.toggle('hidden', p.dataset.panelContent !== name)
//       );
//       setSidebarOpen(false);
//     });
//   });

//   /* ---------- AUTH (custom modal, no Bootstrap) ---------- */
//   const loginBtn = document.getElementById('loginBtn');
//   const loginModal = document.getElementById('loginModal');
//   const signupModal = document.getElementById('signupModal');

//   function showModal(el) {
//     if (!el) return;
//     el.classList.remove('hidden');
//     el.classList.add('flex');
//     document.body.style.overflow = 'hidden';
//   }
//   function hideModal(el) {
//     if (!el) return;
//     el.classList.add('hidden');
//     el.classList.remove('flex');
//     document.body.style.overflow = '';
//   }
//   document.querySelectorAll('[data-close-modal]').forEach((b) =>
//     b.addEventListener('click', () =>
//       hideModal(document.getElementById(b.dataset.closeModal))
//     )
//   );
//   [loginModal, signupModal].forEach((m) =>
//     m?.addEventListener('click', (e) => {
//       if (e.target === m) hideModal(m);
//     })
//   );

//   function refreshAuthUI() {
//     const token = localStorage.getItem('token');
//     const user = JSON.parse(localStorage.getItem('user') || 'null');
//     if (!loginBtn) return;
//     if (token && user) {
//       loginBtn.innerHTML = `<i class="fas fa-user-check"></i> ${user.name}`;
//       loginBtn.classList.add('logged-in');
//     } else {
//       loginBtn.innerHTML = '<i class="fas fa-user"></i> Login';
//       loginBtn.classList.remove('logged-in');
//     }
//   }
//   refreshAuthUI();

//   loginBtn?.addEventListener('click', () => {
//     if (localStorage.getItem('token')) {
//       if (confirm('Logout?')) {
//         localStorage.removeItem('token');
//         localStorage.removeItem('user');
//         location.reload();
//       }
//     } else {
//       showModal(loginModal);
//     }
//   });

//   document.getElementById('showSignupLink')?.addEventListener('click', (e) => {
//     e.preventDefault();
//     hideModal(loginModal);
//     showModal(signupModal);
//   });
//   document.getElementById('showLoginLink')?.addEventListener('click', (e) => {
//     e.preventDefault();
//     hideModal(signupModal);
//     showModal(loginModal);
//   });

//   /* Login form */
//   document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
//     e.preventDefault();
//     const email = document.getElementById('loginEmail').value.trim();
//     const password = document.getElementById('loginPassword').value.trim();
//     const msg = document.getElementById('loginMessage');
//     if (!email || !password) {
//       msg.innerHTML = '<span class="text-red-500">All fields required</span>';
//       return;
//     }
//     const btn = e.target.querySelector('button[type="submit"]');
//     const orig = btn.innerHTML;
//     btn.disabled = true;
//     btn.innerHTML = 'Logging in...';
//     try {
//       const res = await fetch('http://localhost:5000/api/auth/login', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ email, password }),
//       });
//       const data = await res.json();
//       if (res.ok) {
//         localStorage.setItem('token', data.token);
//         localStorage.setItem('user', JSON.stringify(data.user));
//         msg.innerHTML = '<span class="text-green-500">Login successful</span>';
//         setTimeout(() => location.reload(), 700);
//       } else {
//         msg.innerHTML = `<span class="text-red-500">${data.message || 'Login failed'}</span>`;
//       }
//     } catch {
//       msg.innerHTML = '<span class="text-red-500">Server error. Is backend running?</span>';
//     }
//     btn.disabled = false;
//     btn.innerHTML = orig;
//   });

//   /* Signup form */
//   document.getElementById('signupForm')?.addEventListener('submit', async (e) => {
//     e.preventDefault();
//     const name = document.getElementById('signupName').value.trim();
//     const email = document.getElementById('signupEmail').value.trim();
//     const password = document.getElementById('signupPassword').value;
//     const msg = document.getElementById('signupMessage');
//     if (!name || !email || !password) {
//       msg.innerHTML = '<span class="text-red-500">All fields required</span>';
//       return;
//     }
//     if (password.length < 6) {
//       msg.innerHTML = '<span class="text-red-500">Password must be at least 6 characters</span>';
//       return;
//     }
//     const btn = e.target.querySelector('button[type="submit"]');
//     const orig = btn.innerHTML;
//     btn.disabled = true;
//     btn.innerHTML = 'Creating...';
//     try {
//       const res = await fetch('http://localhost:5000/api/auth/register', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ name, email, password }),
//       });
//       const data = await res.json();
//       if (res.ok) {
//         localStorage.setItem('token', data.token);
//         localStorage.setItem('user', JSON.stringify(data.user));
//         msg.innerHTML = '<span class="text-green-500">Account created</span>';
//         setTimeout(() => location.reload(), 700);
//       } else {
//         msg.innerHTML = `<span class="text-red-500">${data.message || 'Signup failed'}</span>`;
//       }
//     } catch {
//       msg.innerHTML = '<span class="text-red-500">Server error</span>';
//     }
//     btn.disabled = false;
//     btn.innerHTML = orig;
//   });

//   /* ---------- FAQ ---------- */
//   document.querySelectorAll('.faq-item').forEach((item) => {
//     item.querySelector('.faq-question')?.addEventListener('click', () => {
//       document.querySelectorAll('.faq-item').forEach((o) => {
//         if (o !== item) o.classList.remove('active');
//       });
//       item.classList.toggle('active');
//     });
//   });

//   /* ---------- BACK TO TOP ---------- */
//   const backTop = document.getElementById('backToTop');
//   window.addEventListener('scroll', () =>
//     backTop?.classList.toggle('visible', window.scrollY > 500)
//   );
//   backTop?.addEventListener('click', () =>
//     window.scrollTo({ top: 0, behavior: 'smooth' })
//   );

//   /* ---------- CONTACT FORM ---------- */
//   document.getElementById('quickContact')?.addEventListener('submit', (e) => {
//     e.preventDefault();
//     const fb = document.getElementById('formFeedback');
//     if (fb) {
//       fb.innerHTML = '<span class="text-green-500">Message sent. We will reply soon.</span>';
//       setTimeout(() => (fb.innerHTML = ''), 4000);
//     }
//     e.target.reset();
//   });

//   /* ---------- REVEAL ON SCROLL ---------- */
//   if ('IntersectionObserver' in window) {
//     const io = new IntersectionObserver(
//       (entries) => {
//         entries.forEach((en) => {
//           if (en.isIntersecting) en.target.classList.add('visible');
//         });
//       },
//       { threshold: 0.1 }
//     );
//     document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
//   } else {
//     document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
//   }

//   /* ---------- DASHBOARD: logout & user display ---------- */
//   document.getElementById('logoutBtn')?.addEventListener('click', () => {
//     if (confirm('Are you sure you want to logout?')) {
//       localStorage.removeItem('token');
//       localStorage.removeItem('user');
//       location.href = 'index.html';
//     }
//   });

//   const savedUser = JSON.parse(localStorage.getItem('user') || 'null');
//   if (savedUser) {
//     const name = savedUser.name || 'User';
//     const initial = name.charAt(0).toUpperCase();
//     const avatar = document.getElementById('userAvatar');
//     const nameEl = document.getElementById('userNameDisplay');
//     if (avatar) avatar.textContent = initial;
//     if (nameEl) nameEl.textContent = name;
//   }
// })();/* ============================================================
//    nexus.js — Shared logic: theme, nav, auth, FAQ, contact,
//    back-to-top, reveal animations.
//    No emojis anywhere. Font Awesome icons only.
//    ============================================================ */
// (function () {
//   'use strict';

//   /* ---------- THEME ---------- */
//   const root = document.documentElement;
//   const themeToggle = document.getElementById('themeToggle');

//   function applyTheme(isDark) {
//     root.classList.toggle('dark', isDark);
//     localStorage.setItem('nexus-theme', isDark ? 'dark' : 'light');
//     if (themeToggle) {
//       themeToggle.innerHTML = isDark
//         ? '<i class="fas fa-sun"></i>'
//         : '<i class="fas fa-moon"></i>';
//     }
//   }
//   applyTheme(localStorage.getItem('nexus-theme') === 'dark');
//   themeToggle?.addEventListener('click', () =>
//     applyTheme(!root.classList.contains('dark'))
//   );

//   /* ---------- MOBILE NAV (landing) ---------- */
//   const mobileToggle = document.getElementById('mobileToggle');
//   const mainNav = document.getElementById('mainNav');

//   function setNavOpen(open) {
//     if (!mainNav) return;
//     mainNav.dataset.open = String(open);
//     mobileToggle?.setAttribute('aria-expanded', String(open));
//     if (mobileToggle) {
//       mobileToggle.innerHTML = open
//         ? '<i class="fas fa-xmark"></i>'
//         : '<i class="fas fa-bars"></i>';
//     }
//   }
//   mobileToggle?.addEventListener('click', (e) => {
//     e.stopPropagation();
//     setNavOpen(mainNav?.dataset.open !== 'true');
//   });
//   document.addEventListener('click', (e) => {
//     if (window.innerWidth > 768 || !mainNav) return;
//     if (mainNav.contains(e.target) || mobileToggle?.contains(e.target)) return;
//     setNavOpen(false);
//   });
//   mainNav?.querySelectorAll('a').forEach((a) =>
//     a.addEventListener('click', () => setNavOpen(false))
//   );

//   /* ---------- SIDEBAR (dashboard) ---------- */
//   const sidebarToggle = document.getElementById('sidebarToggle');
//   const sidebar = document.getElementById('sidebar');
//   const sidebarOverlay = document.getElementById('sidebarOverlay');

//   function setSidebarOpen(open) {
//     if (!sidebar) return;
//     sidebar.dataset.open = String(open);
//     sidebarToggle?.setAttribute('aria-expanded', String(open));
//     sidebarOverlay?.classList.toggle('hidden', !open);
//     if (sidebarToggle) {
//       sidebarToggle.innerHTML = open
//         ? '<i class="fas fa-xmark"></i>'
//         : '<i class="fas fa-bars"></i>';
//     }
//   }
//   sidebarToggle?.addEventListener('click', () =>
//     setSidebarOpen(sidebar?.dataset.open !== 'true')
//   );
//   sidebarOverlay?.addEventListener('click', () => setSidebarOpen(false));

//   /* Dashboard panel switching */
//   const panels = document.querySelectorAll('[data-panel-content]');
//   const navItems = document.querySelectorAll('#sidebarNav .nav-item');
//   navItems.forEach((btn) => {
//     btn.addEventListener('click', () => {
//       const name = btn.dataset.panel;
//       navItems.forEach((b) => b.classList.toggle('active', b === btn));
//       panels.forEach((p) =>
//         p.classList.toggle('hidden', p.dataset.panelContent !== name)
//       );
//       setSidebarOpen(false);
//     });
//   });

//   /* ---------- AUTH (custom modal, no Bootstrap) ---------- */
//   const loginBtn = document.getElementById('loginBtn');
//   const loginModal = document.getElementById('loginModal');
//   const signupModal = document.getElementById('signupModal');

//   function showModal(el) {
//     if (!el) return;
//     el.classList.remove('hidden');
//     el.classList.add('flex');
//     document.body.style.overflow = 'hidden';
//   }
//   function hideModal(el) {
//     if (!el) return;
//     el.classList.add('hidden');
//     el.classList.remove('flex');
//     document.body.style.overflow = '';
//   }
//   document.querySelectorAll('[data-close-modal]').forEach((b) =>
//     b.addEventListener('click', () =>
//       hideModal(document.getElementById(b.dataset.closeModal))
//     )
//   );
//   [loginModal, signupModal].forEach((m) =>
//     m?.addEventListener('click', (e) => {
//       if (e.target === m) hideModal(m);
//     })
//   );

//   function refreshAuthUI() {
//     const token = localStorage.getItem('token');
//     const user = JSON.parse(localStorage.getItem('user') || 'null');
//     if (!loginBtn) return;
//     if (token && user) {
//       loginBtn.innerHTML = `<i class="fas fa-user-check"></i> ${user.name}`;
//       loginBtn.classList.add('logged-in');
//     } else {
//       loginBtn.innerHTML = '<i class="fas fa-user"></i> Login';
//       loginBtn.classList.remove('logged-in');
//     }
//   }
//   refreshAuthUI();

//   loginBtn?.addEventListener('click', () => {
//     if (localStorage.getItem('token')) {
//       if (confirm('Logout?')) {
//         localStorage.removeItem('token');
//         localStorage.removeItem('user');
//         location.reload();
//       }
//     } else {
//       showModal(loginModal);
//     }
//   });

//   document.getElementById('showSignupLink')?.addEventListener('click', (e) => {
//     e.preventDefault();
//     hideModal(loginModal);
//     showModal(signupModal);
//   });
//   document.getElementById('showLoginLink')?.addEventListener('click', (e) => {
//     e.preventDefault();
//     hideModal(signupModal);
//     showModal(loginModal);
//   });

//   /* Login form */
//   document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
//     e.preventDefault();
//     const email = document.getElementById('loginEmail').value.trim();
//     const password = document.getElementById('loginPassword').value.trim();
//     const msg = document.getElementById('loginMessage');
//     if (!email || !password) {
//       msg.innerHTML = '<span class="text-red-500">All fields required</span>';
//       return;
//     }
//     const btn = e.target.querySelector('button[type="submit"]');
//     const orig = btn.innerHTML;
//     btn.disabled = true;
//     btn.innerHTML = 'Logging in...';
//     try {
//       const res = await fetch('http://localhost:5000/api/auth/login', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ email, password }),
//       });
//       const data = await res.json();
//       if (res.ok) {
//         localStorage.setItem('token', data.token);
//         localStorage.setItem('user', JSON.stringify(data.user));
//         msg.innerHTML = '<span class="text-green-500">Login successful</span>';
//         setTimeout(() => location.reload(), 700);
//       } else {
//         msg.innerHTML = `<span class="text-red-500">${data.message || 'Login failed'}</span>`;
//       }
//     } catch {
//       msg.innerHTML = '<span class="text-red-500">Server error. Is backend running?</span>';
//     }
//     btn.disabled = false;
//     btn.innerHTML = orig;
//   });

//   /* Signup form */
//   document.getElementById('signupForm')?.addEventListener('submit', async (e) => {
//     e.preventDefault();
//     const name = document.getElementById('signupName').value.trim();
//     const email = document.getElementById('signupEmail').value.trim();
//     const password = document.getElementById('signupPassword').value;
//     const msg = document.getElementById('signupMessage');
//     if (!name || !email || !password) {
//       msg.innerHTML = '<span class="text-red-500">All fields required</span>';
//       return;
//     }
//     if (password.length < 6) {
//       msg.innerHTML = '<span class="text-red-500">Password must be at least 6 characters</span>';
//       return;
//     }
//     const btn = e.target.querySelector('button[type="submit"]');
//     const orig = btn.innerHTML;
//     btn.disabled = true;
//     btn.innerHTML = 'Creating...';
//     try {
//       const res = await fetch('http://localhost:5000/api/auth/register', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ name, email, password }),
//       });
//       const data = await res.json();
//       if (res.ok) {
//         localStorage.setItem('token', data.token);
//         localStorage.setItem('user', JSON.stringify(data.user));
//         msg.innerHTML = '<span class="text-green-500">Account created</span>';
//         setTimeout(() => location.reload(), 700);
//       } else {
//         msg.innerHTML = `<span class="text-red-500">${data.message || 'Signup failed'}</span>`;
//       }
//     } catch {
//       msg.innerHTML = '<span class="text-red-500">Server error</span>';
//     }
//     btn.disabled = false;
//     btn.innerHTML = orig;
//   });

//   /* ---------- FAQ ---------- */
//   document.querySelectorAll('.faq-item').forEach((item) => {
//     item.querySelector('.faq-question')?.addEventListener('click', () => {
//       document.querySelectorAll('.faq-item').forEach((o) => {
//         if (o !== item) o.classList.remove('active');
//       });
//       item.classList.toggle('active');
//     });
//   });

//   /* ---------- BACK TO TOP ---------- */
//   const backTop = document.getElementById('backToTop');
//   window.addEventListener('scroll', () =>
//     backTop?.classList.toggle('visible', window.scrollY > 500)
//   );
//   backTop?.addEventListener('click', () =>
//     window.scrollTo({ top: 0, behavior: 'smooth' })
//   );

//   /* ---------- CONTACT FORM ---------- */
//   document.getElementById('quickContact')?.addEventListener('submit', (e) => {
//     e.preventDefault();
//     const fb = document.getElementById('formFeedback');
//     if (fb) {
//       fb.innerHTML = '<span class="text-green-500">Message sent. We will reply soon.</span>';
//       setTimeout(() => (fb.innerHTML = ''), 4000);
//     }
//     e.target.reset();
//   });

//   /* ---------- REVEAL ON SCROLL ---------- */
//   if ('IntersectionObserver' in window) {
//     const io = new IntersectionObserver(
//       (entries) => {
//         entries.forEach((en) => {
//           if (en.isIntersecting) en.target.classList.add('visible');
//         });
//       },
//       { threshold: 0.1 }
//     );
//     document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
//   } else {
//     document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
//   }

//   /* ---------- DASHBOARD: logout & user display ---------- */
//   document.getElementById('logoutBtn')?.addEventListener('click', () => {
//     if (confirm('Are you sure you want to logout?')) {
//       localStorage.removeItem('token');
//       localStorage.removeItem('user');
//       location.href = 'index.html';
//     }
//   });

//   const savedUser = JSON.parse(localStorage.getItem('user') || 'null');
//   if (savedUser) {
//     const name = savedUser.name || 'User';
//     const initial = name.charAt(0).toUpperCase();
//     const avatar = document.getElementById('userAvatar');
//     const nameEl = document.getElementById('userNameDisplay');
//     if (avatar) avatar.textContent = initial;
//     if (nameEl) nameEl.textContent = name;
//   }
// })();
/* ============================================================
   nexus.js — Shared logic: theme, nav, auth, FAQ, contact.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- THEME (Fixed) ---------- */
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');

  function applyTheme(isDark) {
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('nexus-theme', isDark ? 'dark' : 'light');
    
    if (themeToggle) {
      themeToggle.innerHTML = isDark
        ? '<i class="fas fa-sun"></i>'
        : '<i class="fas fa-moon"></i>';
    }
    // If a chart exists on the page, redraw it with new colors
    if (typeof window.updateChartTheme === 'function') {
      window.updateChartTheme(isDark);
    }
  }

  // Initialize theme on load
  const savedTheme = localStorage.getItem('nexus-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(savedTheme === 'dark' || (!savedTheme && prefersDark));

  // Toggle theme
  themeToggle?.addEventListener('click', () => {
    applyTheme(!root.classList.contains('dark'));
  });

  /* ---------- MOBILE NAV ---------- */
  const mobileToggle = document.getElementById('mobileToggle');
  const mainNav = document.getElementById('mainNav');

  function setNavOpen(open) {
    if (!mainNav) return;
    mainNav.dataset.open = String(open);
    mobileToggle?.setAttribute('aria-expanded', String(open));
    if (mobileToggle) {
      mobileToggle.innerHTML = open ? '<i class="fas fa-xmark"></i>' : '<i class="fas fa-bars"></i>';
    }
  }
  mobileToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    setNavOpen(mainNav?.dataset.open !== 'true');
  });
  document.addEventListener('click', (e) => {
    if (window.innerWidth > 768 || !mainNav) return;
    if (mainNav.contains(e.target) || mobileToggle?.contains(e.target)) return;
    setNavOpen(false);
  });
  mainNav?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setNavOpen(false)));

  /* ---------- SIDEBAR ---------- */
  const sidebarToggle = document.getElementById('sidebarToggle');
  const sidebar = document.getElementById('sidebar');
  const sidebarOverlay = document.getElementById('sidebarOverlay');

  function setSidebarOpen(open) {
    if (!sidebar) return;
    sidebar.dataset.open = String(open);
    sidebarToggle?.setAttribute('aria-expanded', String(open));
    sidebarOverlay?.classList.toggle('hidden', !open);
    if (sidebarToggle) {
      sidebarToggle.innerHTML = open ? '<i class="fas fa-xmark"></i>' : '<i class="fas fa-bars"></i>';
    }
  }
  sidebarToggle?.addEventListener('click', () => setSidebarOpen(sidebar?.dataset.open !== 'true'));
  sidebarOverlay?.addEventListener('click', () => setSidebarOpen(false));

  /* Dashboard panel switching */
  const panels = document.querySelectorAll('[data-panel-content]');
  const navItems = document.querySelectorAll('#sidebarNav .nav-item');
  navItems.forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.panel;
      navItems.forEach((b) => b.classList.toggle('active', b === btn));
      panels.forEach((p) => p.classList.toggle('hidden', p.dataset.panelContent !== name));
      setSidebarOpen(false);
    });
  });

  /* ---------- AUTH ---------- */
  const loginBtn = document.getElementById('loginBtn');
  const loginModal = document.getElementById('loginModal');
  const signupModal = document.getElementById('signupModal');

  function showModal(el) {
    if (!el) return;
    el.classList.remove('hidden');
    el.classList.add('flex');
    document.body.style.overflow = 'hidden';
  }
  function hideModal(el) {
    if (!el) return;
    el.classList.add('hidden');
    el.classList.remove('flex');
    document.body.style.overflow = '';
  }
  document.querySelectorAll('[data-close-modal]').forEach((b) =>
    b.addEventListener('click', () => hideModal(document.getElementById(b.dataset.closeModal)))
  );
  [loginModal, signupModal].forEach((m) =>
    m?.addEventListener('click', (e) => { if (e.target === m) hideModal(m); })
  );

  function refreshAuthUI() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!loginBtn) return;
    if (token && user) {
      loginBtn.innerHTML = `<i class="fas fa-user-check"></i> ${user.name}`;
      loginBtn.classList.add('logged-in');
    } else {
      loginBtn.innerHTML = '<i class="fas fa-user"></i> Login';
      loginBtn.classList.remove('logged-in');
    }
  }
  refreshAuthUI();

  loginBtn?.addEventListener('click', () => {
    if (localStorage.getItem('token')) {
      if (confirm('Logout?')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        location.reload();
      }
    } else {
      showModal(loginModal);
    }
  });

  document.getElementById('showSignupLink')?.addEventListener('click', (e) => {
    e.preventDefault(); hideModal(loginModal); showModal(signupModal);
  });
  document.getElementById('showLoginLink')?.addEventListener('click', (e) => {
    e.preventDefault(); hideModal(signupModal); showModal(loginModal);
  });

  /* Login form */
  document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    const msg = document.getElementById('loginMessage');
    if (!email || !password) { msg.innerHTML = '<span class="text-red-500">All fields required</span>'; return; }
    const btn = e.target.querySelector('button[type="submit"]');
    const orig = btn.innerHTML;
    btn.disabled = true; btn.innerHTML = 'Logging in...';
    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        msg.innerHTML = '<span class="text-green-500">Login successful</span>';
        setTimeout(() => location.reload(), 700);
      } else {
        msg.innerHTML = `<span class="text-red-500">${data.message || 'Login failed'}</span>`;
      }
    } catch {
      msg.innerHTML = '<span class="text-red-500">Server error. Is backend running?</span>';
    }
    btn.disabled = false; btn.innerHTML = orig;
  });

  /* Signup form */
  document.getElementById('signupForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const msg = document.getElementById('signupMessage');
    if (!name || !email || !password) { msg.innerHTML = '<span class="text-red-500">All fields required</span>'; return; }
    if (password.length < 6) { msg.innerHTML = '<span class="text-red-500">Password must be at least 6 characters</span>'; return; }
    const btn = e.target.querySelector('button[type="submit"]');
    const orig = btn.innerHTML;
    btn.disabled = true; btn.innerHTML = 'Creating...';
    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        msg.innerHTML = '<span class="text-green-500">Account created</span>';
        setTimeout(() => location.reload(), 700);
      } else {
        msg.innerHTML = `<span class="text-red-500">${data.message || 'Signup failed'}</span>`;
      }
    } catch {
      msg.innerHTML = '<span class="text-red-500">Server error</span>';
    }
    btn.disabled = false; btn.innerHTML = orig;
  });

  /* ---------- FAQ ---------- */
  document.querySelectorAll('.faq-item').forEach((item) => {
    item.querySelector('.faq-question')?.addEventListener('click', () => {
      document.querySelectorAll('.faq-item').forEach((o) => { if (o !== item) o.classList.remove('active'); });
      item.classList.toggle('active');
    });
  });

  /* ---------- BACK TO TOP ---------- */
  const backTop = document.getElementById('backToTop');
  window.addEventListener('scroll', () => backTop?.classList.toggle('visible', window.scrollY > 500));
  backTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- CONTACT FORM ---------- */
  document.getElementById('quickContact')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fb = document.getElementById('formFeedback');
    if (fb) {
      fb.innerHTML = '<span class="text-green-500">Message sent. We will reply soon.</span>';
      setTimeout(() => (fb.innerHTML = ''), 4000);
    }
    e.target.reset();
  });

  /* ---------- REVEAL ON SCROLL ---------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) en.target.classList.add('visible'); });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
  }

  /* ---------- DASHBOARD: logout & user display ---------- */
  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    if (confirm('Are you sure you want to logout?')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      location.href = 'index.html';
    }
  });

  const savedUser = JSON.parse(localStorage.getItem('user') || 'null');
  if (savedUser) {
    const name = savedUser.name || 'User';
    const initial = name.charAt(0).toUpperCase();
    const avatar = document.getElementById('userAvatar');
    const nameEl = document.getElementById('userNameDisplay');
    if (avatar) avatar.textContent = initial;
    if (nameEl) nameEl.textContent = name;
  }
})();