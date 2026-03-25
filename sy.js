/**
 * BudgetEase UG — Shared Database (localStorage)
 * This file is included in every page.
 * It acts as the backend — storing and retrieving all user data.
 */

const DB = {
  get: (k, def) => { try { const v = localStorage.getItem('be_' + k); return v ? JSON.parse(v) : def; } catch(e) { return def; } },
  set: (k, v)   => { try { localStorage.setItem('be_' + k, JSON.stringify(v)); } catch(e) {} },
  del: (k)       => { try { localStorage.removeItem('be_' + k); } catch(e) {} }
};

const API = {
  /* ── AUTH ── */
  register(fn, ln, em, ph, pw) {
    let users = DB.get('users', []);
    if (users.find(u => u.email === em)) return { ok: false, msg: 'Email already registered' };
    const user = { id: Date.now(), firstName: fn, lastName: ln, email: em, phone: ph, password: btoa(pw), income: 2500000, createdAt: new Date().toISOString() };
    users.push(user); DB.set('users', users);
    return { ok: true, user };
  },
  login(em, pw) {
    const users = DB.get('users', []);
    const u = users.find(x => x.email === em && x.password === btoa(pw));
    if (!u) return { ok: false, msg: 'Invalid email or password' };
    DB.set('session', { userId: u.id });
    return { ok: true, user: u };
  },
  logout() { DB.del('session'); },
  currentUser() {
    const sess = DB.get('session', null); if (!sess) return null;
    return DB.get('users', []).find(u => u.id === sess.userId) || null;
  },
  updateUser(data) {
    const u = this.currentUser(); if (!u) return;
    let users = DB.get('users', []);
    const idx = users.findIndex(x => x.id === u.id);
    if (idx < 0) return;
    users[idx] = { ...users[idx], ...data };
    DB.set('users', users);
    return users[idx];
  },
  requireAuth() {
    if (!this.currentUser()) { window.location.href = 'BudgetEaseUg.html'; }
  },

  /* ── EXPENSES ── */
  getExpenses() {
    const u = this.currentUser(); if (!u) return [];
    return DB.get('exp_' + u.id, []);
  },
  addExpense(exp) {
    const u = this.currentUser(); if (!u) return null;
    let exps = DB.get('exp_' + u.id, []);
    const e = { id: Date.now(), ...exp };
    exps.unshift(e); DB.set('exp_' + u.id, exps);
    return e;
  },
  updateExpense(id, data) {
    const u = this.currentUser(); if (!u) return;
    let exps = DB.get('exp_' + u.id, []);
    const idx = exps.findIndex(e => e.id === id);
    if (idx >= 0) { exps[idx] = { ...exps[idx], ...data }; DB.set('exp_' + u.id, exps); }
  },
  deleteExpense(id) {
    const u = this.currentUser(); if (!u) return;
    let exps = DB.get('exp_' + u.id, []);
    DB.set('exp_' + u.id, exps.filter(e => e.id !== id));
  },

  /* ── GOALS ── */
  getGoals() {
    const u = this.currentUser(); if (!u) return [];
    return DB.get('goals_' + u.id, []);
  },
  addGoal(goal) {
    const u = this.currentUser(); if (!u) return null;
    let goals = DB.get('goals_' + u.id, []);
    const g = { id: Date.now(), ...goal };
    goals.push(g); DB.set('goals_' + u.id, goals);
    return g;
  },
  deleteGoal(id) {
    const u = this.currentUser(); if (!u) return;
    let goals = DB.get('goals_' + u.id, []);
    DB.set('goals_' + u.id, goals.filter(g => g.id !== id));
  },

  /* ── SEED DEFAULT DATA for new users ── */
  seedDefaults() {
    const u = this.currentUser(); if (!u) return;
    if (DB.get('seeded_' + u.id, false)) return;
    const defExps = [
      { id: 1001, name:'Rent Payment',       cat:'housing',       amount:750000,  date:'2026-03-01', notes:'' },
      { id: 1002, name:'Grocery Shopping',   cat:'food',          amount:180000,  date:'2026-03-05', notes:'' },
      { id: 1003, name:'SafeBoda Rides',     cat:'transport',     amount:45000,   date:'2026-03-07', notes:'Weekly commute' },
      { id: 1004, name:'UMEME Electricity',  cat:'utilities',     amount:85000,   date:'2026-03-10', notes:'' },
      { id: 1005, name:'School Fees',        cat:'education',     amount:320000,  date:'2026-03-12', notes:'' },
      { id: 1006, name:'DStv Subscription',  cat:'entertainment', amount:65000,   date:'2026-03-15', notes:'' },
      { id: 1007, name:'Clinic Visit',       cat:'health',        amount:55000,   date:'2026-03-17', notes:'Checkup' },
      { id: 1008, name:'MTN Data Bundle',    cat:'utilities',     amount:30000,   date:'2026-03-18', notes:'' },
      { id: 1009, name:'Glovo Delivery',     cat:'food',          amount:47000,   date:'2026-03-19', notes:'' },
      { id: 1010, name:'Airtel Airtime',     cat:'utilities',     amount:20000,   date:'2026-03-20', notes:'' },
    ];
    const defGoals = [
      { id: 2001, name:'Emergency Fund', icon:'🛡️', color:'#34D399', target:3000000, saved:1750000 },
      { id: 2002, name:'New Laptop',     icon:'💻', color:'#60A5FA', target:800000,  saved:320000  },
      { id: 2003, name:'Family Holiday', icon:'✈️', color:'#F472B6', target:2000000, saved:450000  },
    ];
    DB.set('exp_' + u.id, defExps);
    DB.set('goals_' + u.id, defGoals);
    DB.set('seeded_' + u.id, true);
  }
};

/* ── SHARED HELPERS ── */
const CATS = {
  housing:       { label:'Housing',       emoji:'🏠', color:'#F5C518', bg:'rgba(245,197,24,0.15)' },
  food:          { label:'Food',          emoji:'🍽️', color:'#60A5FA', bg:'rgba(96,165,250,0.15)'  },
  transport:     { label:'Transport',     emoji:'🚗', color:'#34D399', bg:'rgba(52,211,153,0.15)'  },
  utilities:     { label:'Utilities',     emoji:'⚡', color:'#F472B6', bg:'rgba(244,114,182,0.15)' },
  education:     { label:'Education',     emoji:'📚', color:'#A78BFA', bg:'rgba(167,139,250,0.15)' },
  entertainment: { label:'Entertainment', emoji:'🎬', color:'#FB923C', bg:'rgba(251,146,60,0.15)'  },
  health:        { label:'Health',        emoji:'🏥', color:'#F87171', bg:'rgba(248,113,113,0.15)' },
  other:         { label:'Other',         emoji:'📦', color:'#94A3B8', bg:'rgba(148,163,184,0.15)' },
};

function fmt(n)      { return 'UGX ' + Number(n).toLocaleString(); }
function fmtS(n)     { if(n>=1e6) return 'UGX '+(n/1e6).toFixed(1)+'M'; if(n>=1e3) return 'UGX '+(n/1e3).toFixed(0)+'K'; return 'UGX '+n; }
function todayStr()  { return new Date().toISOString().split('T')[0]; }
function fmtDate(d)  { try{ return new Date(d+'T00:00:00').toLocaleDateString('en-UG',{day:'numeric',month:'short',year:'numeric'}); }catch(e){ return d; } }
function initials(u) { return ((u.firstName||'')[0]||'U').toUpperCase()+((u.lastName||'')[0]||'').toUpperCase(); }

function showToast(msg, type='ok') {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id='toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.className = 'toast ' + type + ' show';
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 3200);
}

/* ── SHARED SIDEBAR USER FILL ── */
function fillSidebarUser() {
  const u = API.currentUser(); if (!u) return;
  const av = document.getElementById('sb-avatar');
  const nm = document.getElementById('sb-name');
  const em = document.getElementById('sb-email');
  if (av) av.textContent = initials(u);
  if (nm) nm.textContent = u.firstName + ' ' + u.lastName;
  if (em) em.textContent = u.email;
}

/* ── SHARED MOBILE SIDEBAR ── */
function initMobileSidebar() {
  const btn = document.getElementById('hamburger');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sideOverlay');
  if (btn) btn.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('open');
  });
  if (overlay) overlay.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('open');
  });
  const close = document.getElementById('sb-close');
  if (close) close.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('open');
  });
}