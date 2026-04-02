/* ============================================
   Safe-ED — לוגיקת האפליקציה
   פלטפורמת בטיחות בית ספר — עברית
   ============================================ */

'use strict';

// ===== מצב האפליקציה =====
const state = {
  currentScreen: 'landing',
  user: null,
  authMode: 'login',
  selectedRole: 'student',
  reportFlow: {
    type: 'standard',
    urgency: null,
    location: null,
    situationType: null,
    reporterRole: null,
    grades: [],
    isOngoing: null,
    description: '',
    names: '',
    step: 1,
  },
  activeTab: 'all',
  notifications: 3,
};

// ===== נתוני הדגמה =====
const DEMO_USERS = {
  'student@school.edu': { name: 'עלי כהן', role: 'student', grade: 'י"א', school: 'תיכון הרצליה', password: 'demo123', initials: 'ע.כ' },
  'teacher@school.edu': { name: 'גב\' לוי', role: 'teacher', school: 'תיכון הרצליה', password: 'demo123', initials: 'ג.ל' },
  'admin@school.edu': { name: 'מנהל כץ', role: 'admin', school: 'תיכון הרצליה', password: 'demo123', initials: 'מ.כ' },
};

const SCHOOL_LOCATIONS = [
  { id: 1, name: 'חצר ראשית', icon: '🏫', popular: true },
  { id: 2, name: 'קפיטריה', icon: '🍽️', popular: true },
  { id: 3, name: 'מסדרון א\'', icon: '🚪', popular: false },
  { id: 4, name: 'מגרש כדורסל', icon: '🏀', popular: true },
  { id: 5, name: 'מגרש כדורגל', icon: '⚽', popular: false },
  { id: 6, name: 'אזור חדר כושר', icon: '🏋️', popular: false },
  { id: 7, name: 'אזור כיתות ט\'', icon: '9️⃣', popular: false },
  { id: 8, name: 'אזור כיתות י\'', icon: '🔟', popular: false },
  { id: 9, name: 'אזור כיתות י"א', icon: '📚', popular: false },
  { id: 10, name: 'אזור כיתות י"ב', icon: '🎓', popular: false },
  { id: 11, name: 'שער צהוב', icon: '🚧', popular: false },
  { id: 12, name: 'כיתה 204', icon: '🏫', popular: false },
];

const SITUATION_TYPES = [
  { id: 'verbal',   label: 'סכסוך מילולי',          icon: '💬' },
  { id: 'threat',   label: 'התנהגות מאיימת',          icon: '⚠️' },
  { id: 'physical', label: 'מתח פיזי / דחיפות',       icon: '👊' },
  { id: 'bullying', label: 'בריונות',                 icon: '😰' },
  { id: 'group',    label: 'עימות קבוצתי',            icon: '👥' },
  { id: 'unsafe',   label: 'משהו מרגיש מסוכן',        icon: '🚨' },
];

const URGENCY_LABELS = { high: 'גבוהה', medium: 'בינונית', low: 'נמוכה' };
const STATUS_LABELS = { new: 'חדש', viewed: 'נצפה', progress: 'בטיפול', resolved: 'נסגר' };
const REPORTER_ROLES = ['עד / צופה', 'מעורב', 'חבר של מעורב', 'קורבן / מטרה', 'אחר'];
const GRADES = ['ט\'', 'י\'', 'י"א', 'י"ב'];
const ONGOING_OPTIONS = [
  { id: 'new',      label: 'מצב חדש',                icon: '🆕' },
  { id: 'repeated', label: 'מתח חוזר',               icon: '🔄' },
  { id: 'ongoing',  label: 'סכסוך מתמשך (ימים/שבועות)', icon: '📅' },
];

const MOCK_REPORTS = [
  {
    id: 'RPT-2847', urgency: 'high', location: 'חצר ראשית', type: 'עימות קבוצתי',
    status: 'new', time: 'לפני 2 דקות', date: '02/04/2026 14:32',
    note: 'קבוצה גדולה מתכנסת ליד הקיר המזרחי, מתח מתלקח במהירות.',
    reporterRole: 'עד / צופה', grades: ['י\'', 'י"א'], isOngoing: false,
    description: 'כ-15 תלמידים התאספו ליד הקיר המזרחי של החצר. שני תלמידים מכיתות י"א נראים במרכז העימות.',
    staffNotes: [], handledBy: null,
  },
  {
    id: 'RPT-2846', urgency: 'medium', location: 'מסדרון א\'', type: 'סכסוך מילולי',
    status: 'progress', time: 'לפני 18 דקות', date: '02/04/2026 14:16',
    note: 'ויכוח מחומם בין שני תלמידים מכיתות שונות.',
    reporterRole: 'עד / צופה', grades: ['ט\'', 'י\''], isOngoing: false,
    description: 'שני תלמידים היו בויכוח מילולי רועש. שמות לא סופקו אבל אחד לובש קפוצ\'ון אדום.',
    staffNotes: [{ author: 'גב\' לוי', text: 'דיברתי עם שני התלמידים, מפרידה אותם כעת.', time: '14:20' }],
    handledBy: 'גב\' לוי',
  },
  {
    id: 'RPT-2845', urgency: 'low', location: 'קפיטריה', type: 'בריונות',
    status: 'viewed', time: 'לפני שעה', date: '02/04/2026 13:28',
    note: 'הדרה וצחוק חוזר על תלמיד אחד על ידי קבוצה.',
    reporterRole: 'חבר של מעורב', grades: ['ט\''], isOngoing: true,
    description: 'תלמיד מכיתה ט\' ממוקד שוב ושוב על ידי קבוצה בשעת ההפסקה. זה נמשך כבר שבועיים.',
    staffNotes: [], handledBy: null,
  },
  {
    id: 'RPT-2844', urgency: 'high', location: 'מגרש כדורסל', type: 'מתח פיזי / דחיפות',
    status: 'resolved', time: 'לפני 3 שעות', date: '02/04/2026 11:41',
    note: 'דחיפות במהלך משחק שכמעט הפכו לקטטה.',
    reporterRole: 'עד / צופה', grades: ['י"א', 'י"ב'], isOngoing: false,
    description: 'המשחק התלקח, שני תלמידים מי"ב דחפו. הצוות הגיע בזמן.',
    staffNotes: [
      { author: 'מר כהן', text: 'התערבתי מיד. שני התלמידים נרגעו.', time: '11:45' },
      { author: 'מנהל כץ', text: 'ההורים עודכנו. המצב נסגר.', time: '12:10' },
    ],
    handledBy: 'מנהל כץ',
  },
  {
    id: 'RPT-2843', urgency: 'medium', location: 'שער צהוב', type: 'התנהגות מאיימת',
    status: 'progress', time: 'אתמול', date: '01/04/2026 15:55',
    note: 'תלמיד עקב אחרי ואיים על תלמיד/ה אחרי בית הספר ליד השער.',
    reporterRole: 'קורבן / מטרה', grades: ['י\''], isOngoing: true,
    description: 'מישהו מבית ספר אחר עקב אחריי. הם איימו על מה שיקרה מחר.',
    staffNotes: [{ author: 'גב\' לוי', text: 'דחוף — מדברת עם המנהל וההורים.', time: '16:10' }],
    handledBy: 'גב\' לוי',
  },
];

const STUDENT_REPORTS = [
  { id: 'RPT-2841', urgency: 'medium', type: 'סכסוך מילולי', location: 'מסדרון א\'', status: 'closed', time: 'לפני 3 ימים' },
  { id: 'RPT-2839', urgency: 'low', type: 'בריונות', location: 'קפיטריה', status: 'handling', time: 'לפני 5 ימים' },
];

const SAFETY_TIPS = [
  { title: 'סמוך על האינסטינקט שלך', text: 'אם משהו מרגיש לא בסדר, כנראה שהוא לא. דיווח מוקדם עוזר.' },
  { title: 'אתה לא לבד', text: 'צוות בית הספר כאן כדי לעזור. הדיווח שלך חשוב.' },
  { title: 'אנונימי — זה בסדר', text: 'תוכל לדווח מבלי לזהות את עצמך.' },
  { title: 'פעל לפני שמתלקח', text: 'סימנים קטנים חשובים. דווח מוקדם — גם אם אתה לא בטוח.' },
];

// ===== ניווט =====
function navigate(screenId, data = {}) {
  const current = document.querySelector('.screen.active');
  if (current) current.classList.remove('active');
  const next = document.getElementById(screenId);
  if (next) {
    next.classList.add('active');
    state.currentScreen = screenId;
    window.scrollTo(0, 0);
    if (next.scrollTop) next.scrollTop = 0;
  }
  updateNav(screenId);
  if (data.report) openReportDetail(data.report);
}

function updateNav(screenId) {
  const studentNav = document.getElementById('student-nav');
  const staffNav = document.getElementById('staff-nav');
  if (!studentNav || !staffNav) return;
  if (!state.user) { studentNav.style.display = 'none'; staffNav.style.display = 'none'; return; }
  if (state.user.role === 'student') {
    studentNav.style.display = 'flex'; staffNav.style.display = 'none';
    document.querySelectorAll('#student-nav .nav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.screen === screenId);
    });
  } else {
    staffNav.style.display = 'flex'; studentNav.style.display = 'none';
    document.querySelectorAll('#staff-nav .nav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.screen === screenId);
    });
  }
}

// ===== הודעות Toast =====
function showToast(message, type = 'default', duration = 3500) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const icons = { success: '✓', error: '✕', warning: '⚠', default: 'ℹ' };
  toast.innerHTML = `<span style="font-size:1rem">${icons[type] || icons.default}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// ===== אימות =====
function handleLogin(role) {
  const emails = { student: 'student@school.edu', teacher: 'teacher@school.edu', admin: 'admin@school.edu' };
  const user = DEMO_USERS[emails[role]];
  state.user = user;
  const firstName = user.name.split(' ')[0];
  showToast(`ברוך הבא, ${firstName}!`, 'success');
  if (role === 'student') {
    renderStudentDashboard();
    navigate('student-dashboard');
  } else {
    renderStaffDashboard();
    navigate('staff-dashboard');
  }
}

function handleAuthSubmit(role) {
  const email = document.getElementById('auth-email')?.value || '';
  const password = document.getElementById('auth-password')?.value || '';
  if (!email || !password) { showToast('נא להזין אימייל וסיסמה', 'error'); return; }
  const user = DEMO_USERS[email];
  if (!user || user.password !== password) {
    const matched = Object.values(DEMO_USERS).find(u => u.role === state.selectedRole);
    if (matched) {
      state.user = matched;
      showToast(`כניסה בתור ${matched.name}`, 'success');
    } else {
      showToast('פרטים שגויים. נסה חשבונות הדגמה.', 'error');
      return;
    }
  } else {
    state.user = user;
    showToast(`ברוך הבא, ${user.name.split(' ')[0]}!`, 'success');
  }
  if (state.user.role === 'student') {
    renderStudentDashboard();
    navigate('student-dashboard');
  } else {
    renderStaffDashboard();
    navigate('staff-dashboard');
  }
}

// ===== לוח בקרה — תלמיד =====
function renderStudentDashboard() {
  if (!state.user) return;
  const u = state.user;
  const greetingEl = document.getElementById('sd-greeting');
  const nameEl = document.getElementById('sd-name');
  if (greetingEl) greetingEl.textContent = getGreeting();
  if (nameEl) nameEl.textContent = u.name;
  const tip = SAFETY_TIPS[Math.floor(Math.random() * SAFETY_TIPS.length)];
  const tipEl = document.getElementById('safety-tip-content');
  if (tipEl) {
    const titleEl = tipEl.querySelector('.stc-title');
    const textEl = tipEl.querySelector('.stc-text');
    if (titleEl) titleEl.textContent = tip.title;
    if (textEl) textEl.textContent = tip.text;
  }
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'בוקר טוב';
  if (h < 17) return 'צהריים טובים';
  return 'ערב טוב';
}

// ===== זרימת דיווח =====
function startReport(type) {
  state.reportFlow = {
    type, urgency: null, location: null, situationType: null,
    reporterRole: null, grades: [], isOngoing: null,
    description: '', names: '', step: 1,
  };
  if (type === 'urgent') {
    renderUrgentFlow();
    navigate('urgent-report');
  } else {
    renderStandardFlow();
    navigate('standard-report');
  }
}

function renderUrgentFlow() {
  const body = document.getElementById('urgent-flow-body');
  if (!body) return;
  const f = state.reportFlow;
  body.innerHTML = `
    <div>
      <div class="flow-step-title">⚡ מה רמת הדחיפות?</div>
      <div class="option-grid option-grid-3">
        ${['high','medium','low'].map(u => `
          <div class="option-pill urgency-${u} ${f.urgency===u?'selected':''}" onclick="selectUrgency('${u}','urgent')">
            <span class="pill-icon">${u==='high'?'🔴':u==='medium'?'🟡':'🔵'}</span>
            <span class="pill-label">${URGENCY_LABELS[u]}</span>
          </div>`).join('')}
      </div>
    </div>
    <div>
      <div class="flow-step-title">📍 איפה זה קורה?</div>
      <div class="location-grid">
        ${SCHOOL_LOCATIONS.filter(l => l.popular || f.location === l.name).map(l => `
          <div class="location-chip ${l.popular?'popular':''} ${f.location===l.name?'selected':''}" onclick="selectLocation('${l.name}','urgent')">
            ${l.icon} ${l.name}
          </div>`).join('')}
        <div class="location-chip" onclick="showAllLocations('urgent')">+ מיקומים נוספים</div>
      </div>
    </div>
    <div>
      <div class="flow-step-title">🚨 מה קורה שם?</div>
      <div class="option-grid option-grid-2">
        ${SITUATION_TYPES.map(s => `
          <div class="option-pill ${f.situationType===s.id?'selected':''}" onclick="selectSituation('${s.id}','urgent')">
            <span class="pill-icon">${s.icon}</span>
            <span class="pill-label">${s.label}</span>
          </div>`).join('')}
      </div>
    </div>
    <div>
      <div class="flow-step-title">📝 הערה קצרה (לא חובה)</div>
      <textarea class="form-textarea" placeholder="כל פרט שיכול לעזור... (לא נדרש)"
        oninput="state.reportFlow.description=this.value" rows="2">${f.description}</textarea>
    </div>
  `;
}

function renderStandardFlow() {
  const body = document.getElementById('standard-flow-body');
  if (!body) return;
  const f = state.reportFlow;
  const step = f.step;
  updateStepIndicator('standard', step, 4);
  const steps = [
    renderStepUrgencyLocation,
    renderStepSituationType,
    renderStepDetails,
    renderStepDescription,
  ];
  if (steps[step - 1]) {
    body.innerHTML = '';
    steps[step - 1](body, f);
  }
  const backBtn = document.getElementById('std-back-btn');
  const nextBtn = document.getElementById('std-next-btn');
  if (backBtn) backBtn.style.display = step > 1 ? 'flex' : 'none';
  if (nextBtn) nextBtn.textContent = step < 4 ? 'המשך ←' : 'שלח דיווח';
}

function renderStepUrgencyLocation(body, f) {
  body.innerHTML = `
    <div>
      <div class="flow-step-title">רמת דחיפות</div>
      <div class="option-grid option-grid-3">
        ${['high','medium','low'].map(u => `
          <div class="option-pill urgency-${u} ${f.urgency===u?'selected':''}" onclick="selectUrgency('${u}','standard')">
            <span class="pill-icon">${u==='high'?'🔴':u==='medium'?'🟡':'🔵'}</span>
            <span class="pill-label">${URGENCY_LABELS[u]}</span>
          </div>`).join('')}
      </div>
    </div>
    <div>
      <div class="flow-step-title">מיקום</div>
      <div class="location-grid">
        ${SCHOOL_LOCATIONS.map(l => `
          <div class="location-chip ${l.popular?'popular':''} ${f.location===l.name?'selected':''}" onclick="selectLocation('${l.name}','standard')">
            ${l.icon} ${l.name}
          </div>`).join('')}
      </div>
    </div>
  `;
}

function renderStepSituationType(body, f) {
  body.innerHTML = `
    <div>
      <div class="flow-step-title">סוג המצב</div>
      <div class="option-grid option-grid-2">
        ${SITUATION_TYPES.map(s => `
          <div class="option-pill ${f.situationType===s.id?'selected':''}" onclick="selectSituation('${s.id}','standard')">
            <span class="pill-icon">${s.icon}</span>
            <span class="pill-label">${s.label}</span>
          </div>`).join('')}
      </div>
    </div>
    <div>
      <div class="flow-step-title">התפקיד שלך במצב</div>
      <div class="option-grid option-grid-2">
        ${REPORTER_ROLES.map(r => `
          <div class="option-pill ${f.reporterRole===r?'selected':''}" onclick="selectReporterRole('${r}')">
            <span class="pill-label">${r}</span>
          </div>`).join('')}
      </div>
    </div>
  `;
}

function renderStepDetails(body, f) {
  body.innerHTML = `
    <div>
      <div class="flow-step-title">כיתות מעורבות</div>
      <div class="option-grid" style="grid-template-columns:1fr 1fr 1fr 1fr">
        ${GRADES.map(g => `
          <div class="option-pill ${f.grades.includes(g)?'selected':''}" onclick="toggleGrade('${g}')">
            <span class="pill-label">${g}</span>
          </div>`).join('')}
      </div>
    </div>
    <div>
      <div class="flow-step-title">המצב הזה הוא...</div>
      <div class="option-grid">
        ${ONGOING_OPTIONS.map(o => `
          <div class="option-pill ${f.isOngoing===o.id?'selected':''}" onclick="selectOngoing('${o.id}')">
            <span class="pill-icon">${o.icon}</span>
            <span class="pill-label">${o.label}</span>
          </div>`).join('')}
      </div>
    </div>
  `;
}

function renderStepDescription(body, f) {
  const sitLabel = f.situationType ? SITUATION_TYPES.find(s => s.id === f.situationType)?.label : '—';
  body.innerHTML = `
    <div>
      <div class="flow-step-title">תאר מה ראית או חווית</div>
      <textarea class="form-textarea" placeholder="תאר את המצב במילים שלך..."
        oninput="state.reportFlow.description=this.value" rows="4" style="min-height:120px">${f.description}</textarea>
    </div>
    <div>
      <div class="flow-step-title">שמות / מזהים (לא חובה)</div>
      <input type="text" class="form-input" placeholder="לדוג׳ כיתה י׳, קפוצ׳ון אדום — או השאר ריק"
        value="${f.names}" oninput="state.reportFlow.names=this.value">
      <p class="text-xs text-muted mt-8">תוכל להישאר אנונימי. שמות אינם נדרשים.</p>
    </div>
    <div class="card-flat card" style="background:rgba(26,58,107,0.04)">
      <h4 style="font-size:0.82rem;margin-bottom:8px">📋 סיכום הדיווח</h4>
      <div style="display:flex;flex-direction:column;gap:4px">
        <p class="text-sm"><strong>דחיפות:</strong> ${f.urgency ? URGENCY_LABELS[f.urgency] : '—'}</p>
        <p class="text-sm"><strong>מיקום:</strong> ${f.location || '—'}</p>
        <p class="text-sm"><strong>סוג:</strong> ${sitLabel}</p>
        <p class="text-sm"><strong>תפקיד:</strong> ${f.reporterRole || '—'}</p>
        <p class="text-sm"><strong>כיתות:</strong> ${f.grades.length ? f.grades.join(', ') : '—'}</p>
      </div>
    </div>
  `;
}

function selectUrgency(val, flowType) {
  state.reportFlow.urgency = val;
  flowType === 'urgent' ? renderUrgentFlow() : renderStandardFlow();
}

function selectLocation(val, flowType) {
  state.reportFlow.location = val;
  flowType === 'urgent' ? renderUrgentFlow() : renderStandardFlow();
}

function selectSituation(val, flowType) {
  state.reportFlow.situationType = val;
  flowType === 'urgent' ? renderUrgentFlow() : renderStandardFlow();
}

function selectReporterRole(val) {
  state.reportFlow.reporterRole = val;
  renderStandardFlow();
}

function toggleGrade(g) {
  const idx = state.reportFlow.grades.indexOf(g);
  if (idx >= 0) state.reportFlow.grades.splice(idx, 1);
  else state.reportFlow.grades.push(g);
  renderStandardFlow();
}

function selectOngoing(val) {
  state.reportFlow.isOngoing = val;
  renderStandardFlow();
}

function updateStepIndicator(flow, current, total) {
  const id = flow === 'urgent' ? 'urgent-step-indicator' : 'std-step-indicator';
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = Array.from({length: total}, (_, i) => {
    const num = i + 1;
    const cls = num < current ? 'done' : num === current ? 'active' : 'pending';
    const icon = num < current ? '✓' : num;
    return `
      ${i > 0 ? `<div class="step-line ${num <= current ? 'done' : ''}"></div>` : ''}
      <div class="step-dot ${cls}">${icon}</div>
    `;
  }).join('');
}

function advanceStandardFlow() {
  const f = state.reportFlow;
  if (f.step < 4) {
    f.step++;
    renderStandardFlow();
    const flowBody = document.getElementById('standard-flow-body');
    if (flowBody) flowBody.scrollTop = 0;
  } else {
    submitReport();
  }
}

function goBackStandardFlow() {
  if (state.reportFlow.step > 1) {
    state.reportFlow.step--;
    renderStandardFlow();
  }
}

function submitReport() {
  const f = state.reportFlow;
  if (!f.urgency || !f.location || !f.situationType) {
    showToast('נא לבחור דחיפות, מיקום וסוג מצב', 'warning');
    return;
  }
  const urgentBtn = document.getElementById('urgent-submit-btn');
  const stdBtn = document.getElementById('std-next-btn');
  const submitBtn = urgentBtn || stdBtn;
  if (submitBtn) {
    submitBtn.innerHTML = '<span class="spinner"></span> שולח...';
    submitBtn.disabled = true;
  }
  setTimeout(() => {
    const newReport = {
      id: `RPT-${2848 + Math.floor(Math.random() * 10)}`,
      urgency: f.urgency, location: f.location,
      type: SITUATION_TYPES.find(s => s.id === f.situationType)?.label || f.situationType,
      status: 'new', time: 'הרגע', date: new Date().toLocaleString('he-IL'),
      note: f.description || 'ללא הערות נוספות.',
      reporterRole: f.reporterRole || 'עד / צופה',
      grades: f.grades, isOngoing: f.isOngoing === 'ongoing' || f.isOngoing === 'repeated',
      description: f.description, staffNotes: [], handledBy: null,
    };
    MOCK_REPORTS.unshift(newReport);
    STUDENT_REPORTS.unshift({
      id: newReport.id, urgency: f.urgency, type: newReport.type,
      location: f.location, status: 'sent', time: 'הרגע',
    });
    if (f.urgency === 'high') {
      state.notifications++;
      showToast('🚨 דיווח דחוף נשלח — הצוות קיבל התראה מיידית!', 'warning', 5000);
    } else {
      showToast('הדיווח הוגש בהצלחה', 'success');
    }
    const idEl = document.getElementById('success-report-id');
    if (idEl) idEl.textContent = newReport.id;
    navigate('submit-success');
  }, 1200);
}

function showAllLocations(flow) {
  const modal = document.getElementById('locations-modal');
  if (!modal) return;
  const list = document.getElementById('modal-locations-list');
  list.innerHTML = SCHOOL_LOCATIONS.map(l => `
    <div class="location-chip" style="justify-content:flex-start;padding:12px 14px" onclick="selectLocation('${l.name}','${flow}');closeModal()">
      ${l.icon} ${l.name} ${l.popular ? '<span class="loc-popular">פופולרי</span>' : ''}
    </div>
  `).join('');
  modal.classList.add('open');
}

function closeModal() {
  document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('open'));
}

// ===== לוח בקרה — צוות =====
function renderStaffDashboard() {
  const u = state.user;
  if (!u) return;
  const nameEl = document.getElementById('staff-dash-name');
  if (nameEl) nameEl.textContent = u.name;
  const roleEl = document.getElementById('staff-role-badge');
  if (roleEl) roleEl.textContent = u.role === 'teacher' ? 'מורה' : 'מנהל';

  const newCount = MOCK_REPORTS.filter(r => r.status === 'new').length;
  const urgentCount = MOCK_REPORTS.filter(r => r.urgency === 'high').length;
  const inProgress = MOCK_REPORTS.filter(r => r.status === 'progress').length;

  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('stat-total', MOCK_REPORTS.length);
  set('stat-new', newCount);
  set('stat-urgent', urgentCount);
  set('stat-inprogress', inProgress);

  renderReportsList('all');

  const hasBanner = MOCK_REPORTS.some(r => r.urgency === 'high' && r.status === 'new');
  const banner = document.getElementById('urgent-alert-banner');
  if (banner) banner.style.display = hasBanner ? 'flex' : 'none';

  const badge = document.getElementById('staff-notif-badge');
  if (badge) badge.textContent = state.notifications;
  const navBadge = document.getElementById('nav-badge');
  if (navBadge) navBadge.textContent = state.notifications;
}

function renderReportsList(filter) {
  state.activeTab = filter;
  document.querySelectorAll('.filter-tab').forEach(el => {
    el.classList.toggle('active', el.dataset.filter === filter);
  });
  const list = document.getElementById('reports-feed');
  if (!list) return;
  const filtered = filter === 'all' ? MOCK_REPORTS
    : filter === 'urgent' ? MOCK_REPORTS.filter(r => r.urgency === 'high')
    : filter === 'new' ? MOCK_REPORTS.filter(r => r.status === 'new')
    : filter === 'progress' ? MOCK_REPORTS.filter(r => r.status === 'progress')
    : MOCK_REPORTS.filter(r => r.status === 'resolved');
  list.innerHTML = filtered.length
    ? filtered.map(r => renderReportCard(r)).join('')
    : `<div style="text-align:center;padding:40px 20px;color:var(--text-muted)"><div style="font-size:2rem;margin-bottom:12px">📭</div><p>אין דיווחים בקטגוריה זו</p></div>`;
}

function renderReportCard(r) {
  const urgIcon = r.urgency === 'high' ? '🔴' : r.urgency === 'medium' ? '🟡' : '🔵';
  return `
    <div class="report-card ${r.urgency==='high'?'urgent':''}" onclick="openReportDetail('${r.id}')">
      <div class="urgency-bar ${r.urgency}"></div>
      <div style="padding-right:8px">
        <div class="rc-header">
          <div>
            <span class="chip chip-${r.urgency}" style="margin-bottom:6px;display:inline-flex">
              ${urgIcon} ${URGENCY_LABELS[r.urgency]}
            </span>
            <h3 style="font-size:0.92rem">${r.type}</h3>
          </div>
          <span class="chip chip-${r.status==='progress'?'progress':r.status}">${STATUS_LABELS[r.status]}</span>
        </div>
        <div class="rc-meta">
          <span class="rc-location">📍 ${r.location}</span>
          <span class="rc-time">🕐 ${r.time}</span>
          ${r.isOngoing ? '<span class="chip chip-progress" style="font-size:0.65rem">מתמשך</span>' : ''}
        </div>
        <p class="rc-note">${r.note}</p>
        <div class="rc-actions">
          ${r.status === 'new' ? `<button class="btn btn-sm btn-ghost" onclick="event.stopPropagation();updateReportStatus('${r.id}','viewed')">סמן כנצפה</button>` : ''}
          ${r.status !== 'resolved' ? `<button class="btn btn-sm btn-secondary" style="font-size:0.72rem" onclick="event.stopPropagation();updateReportStatus('${r.id}','${r.status==='new'||r.status==='viewed'?'progress':'resolved'}')">
            ${r.status === 'progress' ? '✓ סגור' : '▶ קח לטיפול'}
          </button>` : '<span class="chip chip-resolved">✓ נסגר</span>'}
        </div>
      </div>
    </div>
  `;
}

function updateReportStatus(id, newStatus) {
  const report = MOCK_REPORTS.find(r => r.id === id);
  if (!report) return;
  report.status = newStatus;
  const labels = {
    viewed: 'סומן כנצפה',
    progress: 'עבר לטיפול',
    resolved: 'הדיווח נסגר',
  };
  showToast(labels[newStatus] || 'הסטטוס עודכן', 'success');
  renderReportsList(state.activeTab);
  renderStaffDashboard();
}

function openReportDetail(reportId) {
  const report = MOCK_REPORTS.find(r => r.id === reportId);
  if (!report) return;
  const el = document.getElementById('report-detail-content');
  if (!el) return;
  const urgIcon = report.urgency === 'high' ? '🔴' : report.urgency === 'medium' ? '🟡' : '🔵';
  el.innerHTML = `
    <div class="detail-hero">
      <div class="dh-chips">
        <span class="chip chip-${report.urgency}">${urgIcon} דחיפות ${URGENCY_LABELS[report.urgency]}</span>
        <span class="chip chip-${report.status==='progress'?'progress':report.status}">${STATUS_LABELS[report.status]}</span>
        ${report.isOngoing ? '<span class="chip chip-progress">מצב מתמשך</span>' : ''}
      </div>
      <h2>${report.type}</h2>
      <div class="dh-meta">
        <span class="dh-meta-item">📍 ${report.location}</span>
        <span class="dh-meta-item">🕐 ${report.date}</span>
        <span class="dh-meta-item">🆔 ${report.id}</span>
      </div>
    </div>
    <div class="detail-section">
      <h3>פרטי הדיווח</h3>
      <div class="detail-field"><div class="df-label">תפקיד המדווח</div><div class="df-val">${report.reporterRole}</div></div>
      <div class="detail-field"><div class="df-label">כיתות מעורבות</div><div class="df-val">${report.grades.length ? report.grades.join(', ') : 'לא צוין'}</div></div>
      <div class="detail-field"><div class="df-label">היסטוריית המצב</div><div class="df-val">${report.isOngoing ? 'מתמשך / חוזר' : 'מצב חדש'}</div></div>
      <div class="detail-field"><div class="df-label">תיאור</div><div class="df-val" style="white-space:pre-wrap">${report.description}</div></div>
    </div>
    <div class="detail-section">
      <h3>ציר זמן הטיפול</h3>
      <div class="timeline">
        <div class="timeline-item">
          <div class="tl-dot-wrap"><div class="tl-dot" style="background:var(--primary)"></div><div class="tl-line"></div></div>
          <div class="tl-content">
            <h4>הדיווח הוגש</h4>
            <p class="tl-time">${report.date}</p>
          </div>
        </div>
        ${report.staffNotes.map(n => `
          <div class="timeline-item">
            <div class="tl-dot-wrap"><div class="tl-dot" style="background:var(--secondary)"></div><div class="tl-line"></div></div>
            <div class="tl-content">
              <h4>${n.author}</h4>
              <p>${n.text}</p>
              <p class="tl-time">${n.time}</p>
            </div>
          </div>
        `).join('')}
        ${report.status === 'resolved' ? `
          <div class="timeline-item">
            <div class="tl-dot-wrap"><div class="tl-dot" style="background:var(--success)"></div></div>
            <div class="tl-content"><h4 style="color:var(--success)">הדיווח נסגר</h4></div>
          </div>
        ` : ''}
      </div>
    </div>
    <div class="detail-section">
      <h3>פעולות צוות</h3>
      <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:16px">
        <div class="switch-row">
          <div><div class="font-semibold" style="font-size:0.88rem">נדרש מעקב</div><p class="text-xs text-muted">סמן למעקב מתמשך</p></div>
          <label class="switch"><input type="checkbox"><span class="switch-track"></span></label>
        </div>
        <div class="switch-row">
          <div><div class="font-semibold" style="font-size:0.88rem">נדרשת שיחה עם הורים</div><p class="text-xs text-muted">יצירת קשר עם הורי המעורבים</p></div>
          <label class="switch"><input type="checkbox"><span class="switch-track"></span></label>
        </div>
        <div class="switch-row">
          <div><div class="font-semibold" style="font-size:0.88rem">נדרשת שיחה עם תלמידים</div><p class="text-xs text-muted">שיחה עם התלמידים המעורבים</p></div>
          <label class="switch"><input type="checkbox" checked><span class="switch-track"></span></label>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">הוסף הערת צוות</label>
        <textarea class="staff-note-input" id="new-staff-note" placeholder="הוסף הערה גלויה לצוות בלבד..." rows="3"></textarea>
        <button class="btn btn-primary btn-sm" onclick="addStaffNote('${report.id}')" style="align-self:flex-start;margin-top:8px">הוסף הערה</button>
      </div>
    </div>
    <div class="detail-section" style="padding-bottom:30px">
      <h3>עדכון סטטוס</h3>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${['new','viewed','progress','resolved'].map(s => `
          <button class="btn btn-sm ${report.status===s?'btn-primary':'btn-ghost'}" onclick="updateReportStatus('${report.id}','${s}');openReportDetail('${report.id}')">
            ${STATUS_LABELS[s]}
          </button>
        `).join('')}
      </div>
    </div>
  `;
  navigate('report-detail');
}

function addStaffNote(reportId) {
  const report = MOCK_REPORTS.find(r => r.id === reportId);
  const input = document.getElementById('new-staff-note');
  if (!report || !input || !input.value.trim()) { showToast('נא להזין הערה', 'warning'); return; }
  report.staffNotes.push({
    author: state.user?.name || 'צוות',
    text: input.value.trim(),
    time: new Date().toLocaleTimeString('he-IL', {hour:'2-digit',minute:'2-digit'}),
  });
  showToast('ההערה נוספה', 'success');
  openReportDetail(reportId);
}

// ===== ניתוח נתונים =====
function renderAnalytics() {
  const chartEl = document.getElementById('weekly-chart');
  if (chartEl) {
    const days = ['א\'', 'ב\'', 'ג\'', 'ד\'', 'ה\'', 'ו\'', 'ש\''];
    const vals = [3, 7, 5, 12, 8, 2, 4];
    const max = Math.max(...vals);
    chartEl.innerHTML = `
      <div class="bar-chart">
        ${days.map((d, i) => `
          <div class="bar-item">
            <div class="bar" style="height:${Math.max(8, (vals[i]/max)*70)}px;background:${vals[i]===max?'var(--accent)':'var(--primary)'};opacity:${vals[i]===max?1:0.6}"></div>
            <span class="bar-label">${d}</span>
          </div>
        `).join('')}
      </div>
    `;
  }
  const listEl = document.getElementById('analytics-reports-list');
  if (listEl) {
    listEl.innerHTML = MOCK_REPORTS.slice(0, 4).map(r => `
      <div class="report-card" onclick="openReportDetail('${r.id}')">
        <div class="urgency-bar ${r.urgency}"></div>
        <div style="padding-right:8px">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <h3 style="font-size:0.88rem">${r.type}</h3>
            <span class="chip chip-${r.urgency}">${URGENCY_LABELS[r.urgency]}</span>
          </div>
          <div style="font-size:0.75rem;color:var(--text-muted);margin-top:4px">📍 ${r.location} · ${r.time}</div>
        </div>
      </div>
    `).join('');
  }
}

// ===== הגדרת מיקומים =====
let editingLocations = [...SCHOOL_LOCATIONS];

function renderLocationConfig() {
  const list = document.getElementById('locations-list');
  if (!list) return;
  list.innerHTML = editingLocations.map((l) => `
    <div class="loc-item" data-id="${l.id}">
      <span class="drag-handle">⠿</span>
      <span class="loc-icon">${l.icon}</span>
      <span class="loc-name">${l.name}</span>
      ${l.popular ? '<span class="loc-popular">⭐ פופולרי</span>' : ''}
      <div class="loc-actions">
        <button class="loc-action-btn edit" onclick="togglePopular(${l.id})" title="שנה פופולרי">⭐</button>
        <button class="loc-action-btn delete" onclick="removeLocation(${l.id})">✕</button>
      </div>
    </div>
  `).join('');
  const header = document.querySelector('#location-config .section-header h3');
  if (header) header.textContent = `כל המיקומים (${editingLocations.length})`;
}

function removeLocation(id) {
  editingLocations = editingLocations.filter(l => l.id !== id);
  renderLocationConfig();
  showToast('המיקום הוסר', 'default');
}

function togglePopular(id) {
  const loc = editingLocations.find(l => l.id === id);
  if (loc) { loc.popular = !loc.popular; renderLocationConfig(); }
}

function addNewLocation() {
  const input = document.getElementById('new-location-name');
  const val = input?.value?.trim();
  if (!val) { showToast('נא להזין שם מיקום', 'warning'); return; }
  editingLocations.push({ id: Date.now(), name: val, icon: '📍', popular: false });
  if (input) input.value = '';
  renderLocationConfig();
  showToast(`"${val}" נוסף`, 'success');
}

// ===== היסטוריית תלמיד =====
function renderStudentHistory() {
  const list = document.getElementById('student-reports-list');
  if (!list) return;
  const statusLabels = { sent: 'נשלח', reviewed: 'נסקר', handling: 'בטיפול', closed: 'נסגר' };
  const statusColor = { sent: 'chip-viewed', reviewed: 'chip-medium', handling: 'chip-progress', closed: 'chip-resolved' };
  if (!STUDENT_REPORTS.length) {
    list.innerHTML = `<div class="history-empty"><div class="empty-icon">📭</div><h3>אין דיווחים עדיין</h3><p>הדיווחים שהגשת יופיעו כאן.</p></div>`;
    return;
  }
  list.innerHTML = STUDENT_REPORTS.map(r => `
    <div class="student-report-card">
      <div class="urgency-bar ${r.urgency}"></div>
      <div style="padding-right:8px">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
          <span class="chip chip-${r.urgency}">${URGENCY_LABELS[r.urgency]}</span>
          <span class="chip ${statusColor[r.status]}">${statusLabels[r.status]}</span>
        </div>
        <h3 style="font-size:0.92rem;margin-bottom:4px">${r.type}</h3>
        <div style="display:flex;gap:10px;font-size:0.75rem;color:var(--text-muted)">
          <span>📍 ${r.location}</span>
          <span>🕐 ${r.time}</span>
        </div>
        <p class="text-xs" style="margin-top:6px;color:var(--text-muted)">מזהה: ${r.id}</p>
      </div>
      <div class="src-status-bar ${r.status}"></div>
    </div>
  `).join('');
}

// ===== הגדרות =====
function renderSettings() {
  const u = state.user;
  if (!u) return;
  const roleMap = {
    student: `תלמיד/ה · כיתה ${u.grade || ''}`,
    teacher: 'מורה',
    admin: 'מנהל / ממונה',
  };
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('settings-profile-name', u.name);
  set('settings-profile-role', roleMap[u.role]);
  set('settings-profile-school', u.school);
  set('settings-profile-initials', u.initials);
}

function logout() {
  state.user = null;
  const sNav = document.getElementById('student-nav');
  const stNav = document.getElementById('staff-nav');
  if (sNav) sNav.style.display = 'none';
  if (stNav) stNav.style.display = 'none';
  showToast('יצאת מהחשבון', 'default');
  navigate('landing');
}

// ===== אתחול =====
document.addEventListener('DOMContentLoaded', () => {
  navigate('landing');

  // טאבי כניסה
  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      state.authMode = tab.dataset.mode;
    });
  });

  // בחירת תפקיד
  document.querySelectorAll('.role-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.role-chip').forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
      state.selectedRole = chip.dataset.role;
    });
  });

  // סגירת מודל עם Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });

  // סגירת מודל על לחיצה על הרקע
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => {
      if (e.target === overlay) closeModal();
    });
  });
});
