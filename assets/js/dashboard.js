// ============================================================
// dashboard.js — runs only on dashboard.html
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('userTableBody')) return; // not dashboard

  const DB = {
    get: (k, d=[]) => JSON.parse(localStorage.getItem(`nexus_${k}`) || JSON.stringify(d)),
    set: (k, v) => localStorage.setItem(`nexus_${k}`, JSON.stringify(v)),
    nextId(k) { const i = +(localStorage.getItem(`nexus_${k}_nextId`)||1); localStorage.setItem(`nexus_${k}_nextId`, i+1); return i; },
  };

  const toast = (msg, type='success') => {
    const c = document.getElementById('toastContainer'); if (!c) return;
    const icons = { success:'fa-check-circle', error:'fa-circle-exclamation', warning:'fa-triangle-exclamation' };
    const el = document.createElement('div');
    el.className = `toast-notification ${type}`;
    el.innerHTML = `<i class="fas ${icons[type]||icons.success}"></i><span>${msg}</span>
                    <button class="toast-close" aria-label="Close">&times;</button>`;
    el.querySelector('.toast-close').onclick = () => el.remove();
    c.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  };
  window.showToast = toast;

  /* ---- CRUD ---- */
  window.addUser = (d) => { const u = DB.get('users'); u.push({ id: DB.nextId('users'), ...d, joined:'Today' }); DB.set('users', u); renderAll(); toast(`User "${d.name}" added`, 'success'); };
  window.updateUser = (id, d) => { const u = DB.get('users').map(x => x.id===id ? { ...x, ...d } : x); DB.set('users', u); renderAll(); toast(`User "${d.name}" updated`, 'success'); };
  window.deleteUser = (id) => { if (!confirm('Delete this user?')) return; DB.set('users', DB.get('users').filter(x => x.id!==id)); renderAll(); toast('User deleted', 'warning'); };

  window.addOrder = (d) => { const o = DB.get('orders'); o.push({ id: DB.nextId('orders'), ...d, amount:+d.amount, date: 'Today, ' + new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) }); DB.set('orders', o); renderAll(); toast(`Order for "${d.customer}" added`, 'success'); };
  window.updateOrder = (id, d) => { const o = DB.get('orders').map(x => x.id===id ? { ...x, ...d, amount:+d.amount } : x); DB.set('orders', o); renderAll(); toast(`Order #${id} updated`, 'success'); };
  window.deleteOrder = (id) => { if (!confirm('Delete this order?')) return; DB.set('orders', DB.get('orders').filter(x => x.id!==id)); renderAll(); toast(`Order #${id} deleted`, 'warning'); };

  window.addReport = (d) => {
    const r = DB.get('reports'); const nr = { id: DB.nextId('reports'), ...d, generated:'Today', status:'Generating' };
    r.push(nr); DB.set('reports', r); renderAll(); toast(`"${d.name}" generating`, 'warning');
    setTimeout(() => {
      DB.set('reports', DB.get('reports').map(x => x.id===nr.id ? { ...x, status:'Ready' } : x));
      renderAll(); toast(`"${d.name}" ready`, 'success');
    }, 2000);
  };
  window.deleteReport = (id) => { if (!confirm('Delete this report?')) return; DB.set('reports', DB.get('reports').filter(x => x.id!==id)); renderAll(); toast('Report deleted', 'warning'); };

  /* ---- Render helpers (extracted from your duplicated blocks) ---- */
  const statusBadge = (s) => {
    const map = { active:'success', pending:'warning', inactive:'danger',
                  completed:'success', cancelled:'danger',
                  generating:'warning', ready:'success', failed:'danger' };
    return `<span class="badge-status ${map[s.toLowerCase()]||'warning'}">${s}</span>`;
  };

  const renderUsers = () => {
    const users = DB.get('users');
    const q = (document.getElementById('userSearch')?.value || '').toLowerCase();
    const f = document.getElementById('userFilter')?.value || 'all';
    const list = users.filter(u =>
      (u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)) &&
      (f === 'all' || u.status.toLowerCase() === f));
    const tb = document.getElementById('userTableBody'); if (!tb) return;
    tb.innerHTML = list.length ? list.map(u => `
      <tr>
        <td><div class="flex items-center gap-2">
          <span class="user-avatar-sm">${u.name.split(' ').map(n => n[0]).join('').toUpperCase()}</span>${u.name}
        </div></td>
        <td>${u.email}</td><td>${u.role}</td><td>${statusBadge(u.status)}</td><td>${u.joined}</td>
        <td class="text-end"><div class="action-btn-group">
          <button class="btn-edit" onclick="editRecord('user', ${u.id})"><i class="fas fa-pen"></i></button>
          <button class="btn-delete" onclick="deleteUser(${u.id})"><i class="fas fa-trash"></i></button>
        </div></td>
      </tr>`).join('')
      : `<tr><td colspan="6" class="empty-state">No users found.</td></tr>`;
  };

  const renderOrders = () => {
    const orders = DB.get('orders');
    const q = (document.getElementById('orderSearch')?.value || '').toLowerCase();
    const f = document.getElementById('orderFilter')?.value || 'all';
    const list = orders.filter(o =>
      (o.customer.toLowerCase().includes(q) || String(o.id).includes(q)) &&
      (f === 'all' || o.status.toLowerCase() === f));
    const tb = document.getElementById('orderTableBody'); if (!tb) return;
    tb.innerHTML = list.length ? list.map(o => `
      <tr>
        <td><strong>#${o.id}</strong></td><td>${o.customer}</td>
        <td>$${o.amount.toFixed(2)}</td><td>${statusBadge(o.status)}</td><td>${o.date}</td>
        <td class="text-end"><div class="action-btn-group">
          <button class="btn-edit" onclick="editRecord('order', ${o.id})"><i class="fas fa-pen"></i></button>
          <button class="btn-delete" onclick="deleteOrder(${o.id})"><i class="fas fa-trash"></i></button>
        </div></td>
      </tr>`).join('')
      : `<tr><td colspan="6" class="empty-state">No orders found.</td></tr>`;
  };

  const renderReports = () => {
    const reports = DB.get('reports');
    const q = (document.getElementById('reportSearch')?.value || '').toLowerCase();
    const f = document.getElementById('reportFilter')?.value || 'all';
    const list = reports.filter(r =>
      (r.name.toLowerCase().includes(q) || r.type.toLowerCase().includes(q)) &&
      (f === 'all' || r.status.toLowerCase() === f));
    const tb = document.getElementById('reportTableBody'); if (!tb) return;
    tb.innerHTML = list.length ? list.map(r => `
      <tr>
        <td>${r.name}</td><td>${r.type}</td><td>${r.generated}</td><td>${statusBadge(r.status)}</td>
        <td class="text-end"><div class="action-btn-group">
          ${r.status === 'Ready'
            ? `<button class="btn-view" onclick="showToast('Downloading ${r.name}', 'success')"><i class="fas fa-download"></i></button>`
            : `<span class="text-xs text-slate-500">Processing</span>`}
          <button class="btn-delete" onclick="deleteReport(${r.id})"><i class="fas fa-trash"></i></button>
        </div></td>
      </tr>`).join('')
      : `<tr><td colspan="5" class="empty-state">No reports found.</td></tr>`;
  };

  const updateStats = () => {
    const users = DB.get('users'), orders = DB.get('orders'), reports = DB.get('reports');
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('statTotalUsers', users.length);
    set('statActiveUsers', users.filter(u => u.status === 'Active').length);
    set('dashUsers', users.length);
    set('dashOrders', orders.length);
    set('dashRevenue', '$' + orders.reduce((s, o) => s + o.amount, 0).toFixed(0));
  };

  const renderAll = () => { renderUsers(); renderOrders(); renderReports(); updateStats(); };
  window.updateStats = updateStats;
  window.updateCharts = () => { /* chart redraw if present */ };

  /* ---- Seed once ---- */
  if (DB.get('users').length === 0) DB.set('users', [
    { id:1, name:'John Doe',   email:'john@nexus.digital',  role:'Admin',  status:'Active',   joined:'Jan 15, 2025' },
    { id:2, name:'Sarah Miles',email:'sarah@nexus.digital', role:'Editor', status:'Active',   joined:'Feb 3, 2025' },
    { id:3, name:'Alex Kim',   email:'alex@nexus.digital',  role:'Viewer', status:'Pending',  joined:'Mar 10, 2025' },
    { id:4, name:'Elena Rios', email:'elena@nexus.digital', role:'Editor', status:'Inactive', joined:'Apr 22, 2025' },
  ]);
  if (DB.get('orders').length === 0) DB.set('orders', [
    { id:1284, customer:'John Doe',   amount:245,   status:'Completed', date:'Today, 2:30 PM' },
    { id:1283, customer:'Sarah Miles',amount:89.5,  status:'Pending',   date:'Today, 11:15 AM' },
    { id:1282, customer:'Alex Kim',   amount:1250,  status:'Completed', date:'Yesterday, 4:45 PM' },
    { id:1281, customer:'Elena Rios', amount:430,   status:'Cancelled', date:'Yesterday, 9:20 AM' },
  ]);
  if (DB.get('reports').length === 0) DB.set('reports', [
    { id:1, name:'Q1 Sales Summary',  type:'Sales',       generated:'Apr 1, 2025', status:'Ready' },
    { id:2, name:'User Growth Report',type:'Analytics',   generated:'Mar 28, 2025',status:'Ready' },
    { id:3, name:'Revenue Breakdown', type:'Financial',   generated:'-',           status:'Generating' },
    { id:4, name:'Customer Feedback', type:'Survey',      generated:'Mar 25, 2025',status:'Ready' },
    { id:5, name:'Inventory Status',  type:'Operations',  generated:'-',           status:'Failed' },
  ]);

  renderAll();
});