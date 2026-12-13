/* ============================================================
   nexus.css — Custom styles
   ============================================================ */

/* Nav link */
.nav-link {
  padding: 0.5rem 1rem; border-radius: 9999px; font-size: 0.875rem;
  font-weight: 500; color: #475569; transition: all 0.2s ease; text-align: center;
}
.dark .nav-link { color: #cbd5e1; }
.nav-link:hover { background: linear-gradient(135deg, #4361ee, #f72585); color: #fff; }

/* Sidebar nav items */
.nav-item {
  display: flex; align-items: center; gap: 0.75rem; width: 100%;
  padding: 0.625rem 0.875rem; border-radius: 0.5rem; color: #94a3b8;
  font-size: 0.9rem; font-weight: 500; text-align: left;
  transition: all 0.2s ease; border: 0; background: transparent; cursor: pointer;
}
.nav-item i { width: 20px; text-align: center; }
.nav-item:hover { background: rgba(255,255,255,.06); color: #fff; }
.nav-item.active {
  background: linear-gradient(135deg, #4361ee, #f72585);
  color: #fff; box-shadow: 0 4px 12px rgba(67,97,238,.3);
}
.nav-item.active .bg-white\/10 { background: rgba(255,255,255,.2) !important; color: #fff; }

/* FAQ */
.faq-answer {
  max-height: 0; overflow: hidden; opacity: 0; transform: translateY(-8px);
  transition: max-height .5s cubic-bezier(.22,1,.36,1), opacity .4s, transform .4s, padding .3s;
}
.faq-item.active { border-color: #4361ee; box-shadow: 0 4px 12px rgba(0,0,0,.05); }
.faq-item.active .faq-answer { max-height: 300px; padding-bottom: 1.25rem; opacity: 1; transform: none; }
.faq-item.active .faq-question i { transform: rotate(180deg); }

/* Status Badges */
.badge-status {
  display: inline-block; font-size: 0.7rem; font-weight: 600;
  padding: 0.15rem 0.75rem; border-radius: 9999px; text-transform: capitalize;
}
.badge-status.success { background: rgba(6,214,160,.12); color: #059669; }
.badge-status.warning { background: rgba(255,190,11,.14); color: #b45309; }
.badge-status.danger  { background: rgba(239,71,111,.12); color: #dc2626; }
.dark .badge-status.success { color: #34d399; }
.dark .badge-status.warning { color: #fbbf24; }
.dark .badge-status.danger  { color: #f87171; }

/* Avatars */
.user-avatar-sm {
  width: 32px; height: 32px; border-radius: 50%; display: inline-flex;
  align-items: center; justify-content: center; font-size: 0.7rem;
  font-weight: 600; color: #fff; background: linear-gradient(135deg, #4361ee, #f72585);
  flex-shrink: 0;
}

/* Buttons */
.action-btn-group { display: flex; gap: 0.25rem; justify-content: flex-end; }
.action-btn-group button, .action-btn-group a {
  padding: 0.25rem 0.65rem; font-size: 0.75rem; border-radius: 9999px;
  border: 0; cursor: pointer; transition: all 0.2s ease;
}
.btn-edit   { background: rgba(67,97,238,.1); color: #4361ee; }
.btn-edit:hover { background: #4361ee; color: #fff; }
.btn-delete { background: rgba(239,71,111,.1); color: #ef476f; }
.btn-delete:hover { background: #ef476f; color: #fff; }
.btn-view   { background: rgba(6,214,160,.1); color: #059669; }
.btn-view:hover { background: #06d6a0; color: #fff; }

/* Toast */
.toast-notification {
  display: flex; align-items: center; gap: 0.75rem; padding: 0.875rem 1.125rem;
  border-left: 4px solid #4361ee; border-radius: 0.5rem; background: #fff;
  color: #0b1120; box-shadow: 0 12px 40px rgba(0,0,0,.12);
  animation: toastIn .3s ease; font-size: 0.9rem;
}
.dark .toast-notification { background: #1e293b; color: #e2e8f0; }
.toast-notification.success { border-left-color: #06d6a0; }
.toast-notification.error   { border-left-color: #ef476f; }
.toast-notification.warning { border-left-color: #ffbe0b; }
.toast-notification .toast-close {
  margin-left: auto; border: 0; background: transparent; color: #94a3b8; cursor: pointer; font-size: 1.1rem; line-height: 1;
}
@keyframes toastIn { from { transform: translateX(120%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }

/* Back to top */
.back-to-top {
  position: fixed; bottom: 1.5rem; right: 1.5rem; width: 44px; height: 44px;
  border-radius: 50%; display: flex; align-items: center; justify-content: center;
  color: #fff; background: linear-gradient(135deg, #4361ee, #f72585);
  box-shadow: 0 12px 40px rgba(0,0,0,.15); opacity: 0; visibility: hidden;
  transition: all .25s ease; z-index: 90; border: 0; cursor: pointer;
}
.back-to-top.visible { opacity: 1; visibility: visible; }
.back-to-top:hover { transform: translateY(-3px) scale(1.05); }

/* Reveal */
.reveal { opacity: 0; transform: translateY(20px); transition: opacity .6s ease, transform .6s ease; }
.reveal.visible { opacity: 1; transform: translateY(0); }

/* Animations */
.page-panel { animation: fadeUp .4s ease forwards; }
@keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }

/* Empty State */
.empty-state { text-align: center; padding: 2rem 1rem; color: #94a3b8; font-size: 0.9rem; }

/* Hide Spinners */
input[type=number]::-webkit-outer-spin-button,
input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
input[type=number] { -moz-appearance: textfield; }

/* Table Responsive Adjustments */
@media (max-width: 640px) {
  /* Shrink table padding on mobile */
  th, td { padding: 0.5rem 0.75rem !important; font-size: 0.8rem !important; }
  
  /* Hide less important columns on very small screens */
  .hide-mobile { display: none !important; }
}