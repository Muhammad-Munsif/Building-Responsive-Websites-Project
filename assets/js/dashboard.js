/* ============================================================
   dashboard.js — Dashboard logic + Chart.js
   ============================================================ */
(function () {
  'use strict';
  if (!document.getElementById('userTableBody')) return;

  /* ---------- STORAGE ---------- */
  const DB = {
    get(key, fallback = []) {
      try { return JSON.parse(localStorage.getItem(`nexus_${key}`)) ?? fallback; }
      catch { return fallback; }
    },
    set(key, val) { localStorage.setItem(`nexus_${key}`, JSON.stringify(val)); },
    nextId(key) {
      const cur = +(localStorage.getItem(`nexus_${key}_nextId`) || 1);
      localStorage.setItem(`nexus_${key}_nextId`, cur + 1);
      return cur;
    },
  };

  /* ---------- TOAST ---------- */
  function toast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const icons = { success: 'fa-circle-check', error: 'fa-circle-exclamation', warning: 'fa-triangle-exclamation' };
    const el = document.createElement('div');
    el.className = `toast-notification ${type}`;
    el.innerHTML = `
      <i class="fas ${icons[type] || icons.success} text-lg"></i>
      <span>${message}</span>
      <button class="toast-close" aria-label="Close"><i class="fas fa-xmark"></i></button>`;
    el.querySelector('.toast-close').onclick = () => el.remove();
    container.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }
  window.showToast = toast;

  /* ---------- CHARTS ---------- */
  let orderChartInstance = null;
  
  function initChart() {
    const ctx = document.getElementById('orderChart');
    if (!ctx) return;
    const isDark = document.documentElement.classList.contains('dark');
    const textColor = isDark ? '#cbd5e1' : '#475569';

    const orders = DB.get('orders');
    const counts = { Completed: 0, Pending: 0, Cancelled: 0 };
    orders.forEach(o => { if (counts[o.status] !== undefined) counts[o.status]++; });

    if (orderChartInstance) orderChartInstance.destroy();

    orderChartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Completed', 'Pending', 'Cancelled'],
        datasets: [{
          data: [counts.Completed, counts.Pending, counts.Cancelled],
          backgroundColor: ['#06d6a0', '#ffbe0b', '#ef476f'],
          borderWidth: 0,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '75%',
        plugins: {
          legend: { position: 'bottom', labels: { color: textColor, usePointStyle: true, boxWidth: 8 } }
        }
      }
    });
  }

  // Expose to nexus.js for theme toggle updates
  window.updateChartTheme = function(isDark) {
    if (orderChartInstance) {
      const textColor = isDark ? '#cbd5e1' : '#475569';
      orderChartInstance.options.plugins.legend.labels.color = textColor;
      orderChartInstance.update();
    }
  };

  /* ---------- HELPERS ---------- */
  const statusBadge = (status) => {
    const map = { active: 'success', pending: 'warning', inactive: 'danger', completed: 'success', cancelled: 'danger', generating: 'warning', ready: 'success', failed: 'danger' };
    return `<span class="badge-status ${map[status.toLowerCase()] || 'warning'}">${status}</span>`;
  };

  /* ---------- RENDER: USERS ---------- */
  function renderUsers() {
    const tbody = document.getElementById('userTableBody');
    if (!tbody) return;
    const q = (document.getElementById('userSearch')?.value || '').toLowerCase();
    const filter = document.getElementById('userFilter')?.value || 'all';
    const list = DB.get('users').filter((u) => {
      const matchQ = u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchF = filter === 'all' || u.status.toLowerCase() === filter;
      return matchQ && matchF;
    });

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty-state"><i class="fas fa-users text-3xl mb-2 block opacity-30"></i>No users match your filters.</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map((u) => `
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
        <td class="px-4 py-3"><div class="flex items-center gap-2"><span class="user-avatar-sm">${u.name.split(' ').map((n) => n[0]).join('').toUpperCase()}</span><span class="font-medium">${u.name}</span></div></td>
        <td class="px-4 py-3 text-slate-600 dark:text-slate-400">${u.email}</td>
        <td class="px-4 py-3">${u.role}</td>
        <td class="px-4 py-3">${statusBadge(u.status)}</td>
        <td class="px-4 py-3 text-slate-500">${u.joined}</td>
        <td class="px-4 py-3"><div class="action-btn-group">
            <button class="btn-edit" onclick="editRecord('user', ${u.id})" aria-label="Edit"><i class="fas fa-pen"></i></button>
            <button class="btn-delete" onclick="deleteUser(${u.id})" aria-label="Delete"><i class="fas fa-trash"></i></button>
        </div></td>
      </tr>`).join('');
  }

  /* ---------- RENDER: ORDERS ---------- */
  function renderOrders() {
    const tbody = document.getElementById('orderTableBody');
    if (!tbody) return;
    const q = (document.getElementById('orderSearch')?.value || '').toLowerCase();
    const filter = document.getElementById('orderFilter')?.value || 'all';
    const list = DB.get('orders').filter((o) => {
      const matchQ = o.customer.toLowerCase().includes(q) || String(o.id).includes(q);
      const matchF = filter === 'all' || o.status.toLowerCase() === filter;
      return matchQ && matchF;
    });

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty-state"><i class="fas fa-cart-shopping text-3xl mb-2 block opacity-30"></i>No orders match your filters.</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map((o) => `
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
        <td class="px-4 py-3 font-bold">#${o.id}</td>
        <td class="px-4 py-3">${o.customer}</td>
        <td class="px-4 py-3">$${Number(o.amount).toFixed(2)}</td>
        <td class="px-4 py-3">${statusBadge(o.status)}</td>
        <td class="px-4 py-3 text-slate-500">${o.date}</td>
        <td class="px-4 py-3"><div class="action-btn-group">
            <button class="btn-edit" onclick="editRecord('order', ${o.id})" aria-label="Edit"><i class="fas fa-pen"></i></button>
            <button class="btn-delete" onclick="deleteOrder(${o.id})" aria-label="Delete"><i class="fas fa-trash"></i></button>
        </div></td>
      </tr>`).join('');
  }

  /* ---------- RENDER: REPORTS ---------- */
  function renderReports() {
    const tbody = document.getElementById('reportTableBody');
    if (!tbody) return;
    const q = (document.getElementById('reportSearch')?.value || '').toLowerCase();
    const filter = document.getElementById('reportFilter')?.value || 'all';
    const list = DB.get('reports').filter((r) => {
      const matchQ = r.name.toLowerCase().includes(q) || r.type.toLowerCase().includes(q);
      const matchF = filter === 'all' || r.status.toLowerCase() === filter;
      return matchQ && matchF;
    });

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="empty-state"><i class="fas fa-file-lines text-3xl mb-2 block opacity-30"></i>No reports match your filters.</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map((r) => `
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
        <td class="px-4 py-3 font-medium">${r.name}</td>
        <td class="px-4 py-3">${r.type}</td>
        <td class="px-4 py-3 text-slate-500">${r.generated}</td>
        <td class="px-4 py-3">${statusBadge(r.status)}</td>
        <td class="px-4 py-3"><div class="action-btn-group">
            ${r.status === 'Ready' ? `<button class="btn-view" onclick="showToast('Downloading ${r.name}','success')" aria-label="Download"><i class="fas fa-download"></i></button>` : ''}
            <button class="btn-delete" onclick="deleteReport(${r.id})" aria-label="Delete"><i class="fas fa-trash"></i></button>
        </div></td>
      </tr>`).join('');
  }

  /* ---------- STATS & ACTIVITY ---------- */
  function updateStats() {
    const users = DB.get('users');
    const orders = DB.get('orders');
    const reports = DB.get('reports');
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    
    set('statTotalUsers', users.length);
    set('statActiveUsers', users.filter((u) => u.status === 'Active').length);
    set('dashOrders', orders.length);
    set('dashRevenue', '$' + orders.reduce((s, o) => s + Number(o.amount), 0).toFixed(0));

    const badges = { userCount: users.length, orderCount: orders.length, reportCount: reports.length };
    Object.entries(badges).forEach(([id, v]) => set(id, v));
  }

  function updateActivity() {
    const list = document.getElementById('activityList');
    if (!list) return;
    const activities = DB.get('activity', []);
    if (!activities.length) { list.innerHTML = '<li class="text-slate-400 text-sm">No recent activity yet.</li>'; return; }
    
    list.innerHTML = activities.slice(0, 6).map((a) => `
        <li class="flex items-start gap-3">
          <span class="w-2 h-2 rounded-full bg-primary mt-2 shrink-0"></span>
          <div><div>${a.text}</div><div class="text-xs text-slate-400">${a.time}</div></div>
        </li>`).join('');
  }
  
  function addActivity(text) {
    const activities = DB.get('activity', []);
    activities.unshift({ text, time: new Date().toLocaleString() });
    DB.set('activity', activities.slice(0, 30));
    updateActivity();
  }

  function renderAll() {
    renderUsers();
    renderOrders();
    renderReports();
    updateStats();
    updateActivity();
    initChart(); // Re-render chart on data change
  }

  /* ---------- SORT & FILTER ---------- */
  const sortState = { user: { key: 'name', asc: true }, order: { key: 'id', asc: true }, report: { key: 'name', asc: true } };
  
  window.sortTable = function (type, key) {
    if (!sortState[type]) return;
    if (sortState[type].key === key) sortState[type].asc = !sortState[type].asc;
    else { sortState[type].key = key; sortState[type].asc = true; }
    const coll = type === 'user' ? 'users' : type === 'order' ? 'orders' : 'reports';
    const arr = DB.get(coll);
    const { key: k, asc } = sortState[type];
    arr.sort((a, b) => {
      let va = a[k], vb = b[k];
      if (typeof va === 'string') va = va.toLowerCase();
      if (typeof vb === 'string') vb = vb.toLowerCase();
      if (va < vb) return asc ? -1 : 1;
      if (va > vb) return asc ? 1 : -1;
      return 0;
    });
    DB.set(coll, arr);
    renderAll();
  };
  window.filterTable = function () { renderAll(); };

  /* ---------- FORM MODAL & DOUBLE-SAVE FIX ---------- */
  let editingType = null;
  let editingId = null;

  window.openAddModal = function (type) {
    editingType = type;
    editingId = null;
    const title = document.getElementById('formModalTitle');
    const body = document.getElementById('formModalBody');
    const modal = document.getElementById('formModal');

    title.textContent = type === 'user' ? 'Add user' : type === 'order' ? 'Add order' : 'New report';
    body.innerHTML = `
      ${getFormFields(type, {})}
      <div class="flex justify-end gap-2 pt-2">
         <button type="button" onclick="closeFormModal()" class="px-4 py-2 rounded-full border border-slate-300 dark:border-slate-700 text-sm">Cancel</button>
         <button type="submit" id="modalSubmitBtn" class="px-4 py-2 rounded-full bg-gradient-to-br from-primary to-secondary text-white text-sm font-semibold">Save</button>
      </div>`;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  };

  window.editRecord = function (type, id) {
    editingType = type;
    editingId = id;
    const coll = type === 'user' ? 'users' : type === 'order' ? 'orders' : 'reports';
    const record = DB.get(coll).find((r) => r.id === id);
    if (!record) return;

    const title = document.getElementById('formModalTitle');
    const body = document.getElementById('formModalBody');
    const modal = document.getElementById('formModal');
    
    title.textContent = type === 'user' ? 'Edit user' : type === 'order' ? 'Edit order' : 'Edit report';
    body.innerHTML = `
      ${getFormFields(type, record)}
      <div class="flex justify-end gap-2 pt-2">
         <button type="button" onclick="closeFormModal()" class="px-4 py-2 rounded-full border border-slate-300 dark:border-slate-700 text-sm">Cancel</button>
         <button type="submit" id="modalSubmitBtn" class="px-4 py-2 rounded-full bg-gradient-to-br from-primary to-secondary text-white text-sm font-semibold">Update</button>
       </div>`;
    
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  };

  window.closeFormModal = function () {
    const m = document.getElementById('formModal');
    m.classList.add('hidden');
    m.classList.remove('flex');
    document.body.style.overflow = '';
    editingType = null;
    editingId = null;
  };

  // Attach this ONCE in the main scope, not inside the openAddModal function
  document.getElementById('formModalBody').addEventListener('submit', function(e) {
    e.preventDefault(); // Prevents the browser from submitting and reloading
    if (!editingType) return;

    const submitBtn = document.getElementById('modalSubmitBtn');
    if (submitBtn.disabled) return; // Prevent multiple rapid clicks
    
    submitBtn.disabled = true; // Disable button to prevent double clicks
    submitForm(editingType, editingId);
    submitBtn.disabled = false;
  });

  function getFormFields(type, r) {
    const inp = (name, label, value = '', type = 'text', required = true) => `
      <label class="block mb-3">
        <span class="text-sm font-medium mb-1 block">${label}</span>
        <input name="${name}" type="${type}" value="${value}" ${required ? 'required' : ''}
          class="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-primary outline-none transition" />
      </label>`;

    if (type === 'user') {
      return inp('name', 'Full name', r.name || '') +
             inp('email', 'Email', r.email || '', 'email') +
             `<label class="block mb-3"><span class="text-sm font-medium mb-1 block">Role</span>
                <select name="role" class="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none">
                  ${['Admin', 'Editor', 'Viewer'].map((role) => `<option ${r.role === role ? 'selected' : ''}>${role}</option>`).join('')}
                </select>
              </label>
              <label class="block mb-3"><span class="text-sm font-medium mb-1 block">Status</span>
                <select name="status" class="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none">
                  ${['Active', 'Pending', 'Inactive'].map((st) => `<option ${r.status === st ? 'selected' : ''}>${st}</option>`).join('')}
                </select>
              </label>`;
    }
    if (type === 'order') {
      return inp('customer', 'Customer', r.customer || '') +
             inp('amount', 'Amount ($)', r.amount || '', 'number') +
             `<label class="block mb-3"><span class="text-sm font-medium mb-1 block">Status</span>
                <select name="status" class="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none">
                  ${['Pending', 'Completed', 'Cancelled'].map((st) => `<option ${r.status === st ? 'selected' : ''}>${st}</option>`).join('')}
                </select>
              </label>`;
    }
    return inp('name', 'Report name', r.name || '') +
           `<label class="block mb-3"><span class="text-sm font-medium mb-1 block">Type</span>
              <select name="type" class="w-full px-4 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none">
                ${['Sales', 'Analytics', 'Financial', 'Survey', 'Operations'].map((t) => `<option ${r.type === t ? 'selected' : ''}>${t}</option>`).join('')}
              </select>
            </label>`;
  }

  function submitForm(type, id) {
    const form = document.getElementById('formModalBody');
    const data = Object.fromEntries(new FormData(form).entries());

    if (type === 'user') {
      if (id) {
        DB.set('users', DB.get('users').map((u) => u.id === id ? { ...u, ...data } : u));
        toast(`User "${data.name}" updated`, 'success');
        addActivity(`User <strong>${data.name}</strong> updated`);
      } else {
        DB.set('users', [...DB.get('users'), { id: DB.nextId('users'), ...data, joined: 'Today' }]);
        toast(`User "${data.name}" added`, 'success');
        addActivity(`User <strong>${data.name}</strong> added`);
      }
    } else if (type === 'order') {
      data.amount = parseFloat(data.amount);
      if (id) {
        DB.set('orders', DB.get('orders').map((o) => o.id === id ? { ...o, ...data } : o));
        toast(`Order #${id} updated`, 'success');
      } else {
        const newId = DB.nextId('orders');
        DB.set('orders', [...DB.get('orders'), { id: newId, ...data, date: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
        toast(`Order #${newId} created`, 'success');
        addActivity(`Order <strong>#${newId}</strong> created`);
      }
    } else {
      if (id) {
        DB.set('reports', DB.get('reports').map((r) => r.id === id ? { ...r, ...data } : r));
        toast(`Report "${data.name}" updated`, 'success');
      } else {
        const newId = DB.nextId('reports');
        const record = { id: newId, ...data, generated: 'Today', status: 'Generating' };
        DB.set('reports', [...DB.get('reports'), record]);
        toast(`"${data.name}" generating`, 'warning');
        addActivity(`Report <strong>${data.name}</strong> generating`);
        setTimeout(() => {
          DB.set('reports', DB.get('reports').map((r) => r.id === newId ? { ...r, status: 'Ready' } : r));
          renderAll();
          toast(`"${data.name}" ready`, 'success');
          addActivity(`Report <strong>${data.name}</strong> completed`);
        }, 2000);
      }
    }
    closeFormModal();
    renderAll();
  }

  /* ---------- DELETE ---------- */
  window.deleteUser = function (id) {
    if (!confirm('Delete this user?')) return;
    const user = DB.get('users').find((u) => u.id === id);
    DB.set('users', DB.get('users').filter((u) => u.id !== id));
    renderAll();
    toast('User deleted', 'warning');
    if (user) addActivity(`User <strong>${user.name}</strong> deleted`);
  };
  window.deleteOrder = function (id) {
    if (!confirm('Delete this order?')) return;
    DB.set('orders', DB.get('orders').filter((o) => o.id !== id));
    renderAll();
    toast(`Order #${id} deleted`, 'warning');
  };
  window.deleteReport = function (id) {
    if (!confirm('Delete this report?')) return;
    DB.set('reports', DB.get('reports').filter((r) => r.id !== id));
    renderAll();
    toast('Report deleted', 'warning');
  };

  /* ---------- SEED ---------- */
  if (DB.get('users').length === 0) {
    DB.set('users', [
      { id: 1, name: 'John Doe',    email: 'john@nexus.digital',  role: 'Admin',  status: 'Active',   joined: 'Jan 15, 2025' },
      { id: 2, name: 'Sarah Miles', email: 'sarah@nexus.digital', role: 'Editor', status: 'Active',   joined: 'Feb 3, 2025'  },
      { id: 3, name: 'Alex Kim',    email: 'alex@nexus.digital',  role: 'Viewer', status: 'Pending',  joined: 'Mar 10, 2025' },
      { id: 4, name: 'Elena Rios',  email: 'elena@nexus.digital', role: 'Editor', status: 'Inactive', joined: 'Apr 22, 2025' },
    ]);
    localStorage.setItem('nexus_users_nextId', 5);
  }
  if (DB.get('orders').length === 0) {
    DB.set('orders', [
      { id: 1284, customer: 'John Doe',    amount: 245,  status: 'Completed', date: 'Today, 2:30 PM' },
      { id: 1283, customer: 'Sarah Miles', amount: 89.5, status: 'Pending',   date: 'Today, 11:15 AM' },
      { id: 1282, customer: 'Alex Kim',    amount: 1250, status: 'Completed', date: 'Yesterday, 4:45 PM' },
      { id: 1281, customer: 'Elena Rios',  amount: 430,  status: 'Cancelled', date: 'Yesterday, 9:20 AM' },
    ]);
    localStorage.setItem('nexus_orders_nextId', 1285);
  }
  if (DB.get('reports').length === 0) {
    DB.set('reports', [
      { id: 1, name: 'Q1 Sales Summary',   type: 'Sales',      generated: 'Apr 1, 2025',  status: 'Ready' },
      { id: 2, name: 'User Growth Report', type: 'Analytics',  generated: 'Mar 28, 2025', status: 'Ready' },
      { id: 3, name: 'Revenue Breakdown',  type: 'Financial',  generated: '-',            status: 'Generating' },
      { id: 4, name: 'Customer Feedback',  type: 'Survey',     generated: 'Mar 25, 2025', status: 'Ready' },
      { id: 5, name: 'Inventory Status',   type: 'Operations', generated: '-',            status: 'Failed' },
    ]);
    localStorage.setItem('nexus_reports_nextId', 6);
  }
  if (DB.get('activity').length === 0) {
    DB.set('activity', [
      { text: 'Order <strong>#1284</strong> completed', time: 'Today, 2:35 PM' },
      { text: 'User <strong>Alex Kim</strong> joined',  time: 'Today, 11:10 AM' },
      { text: 'Report <strong>Q1 Sales Summary</strong> ready', time: 'Yesterday' },
    ]);
  }

  /* ---------- BOOT ---------- */
  renderAll();
})();