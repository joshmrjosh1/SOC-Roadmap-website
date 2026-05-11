// ── State ─────────────────────────────────────────────────────────────────
const STATE_KEY = 'soc_roadmap_completed';

function getCompleted() {
  try { return JSON.parse(localStorage.getItem(STATE_KEY) || '[]'); }
  catch { return []; }
}

function saveCompleted(arr) {
  localStorage.setItem(STATE_KEY, JSON.stringify(arr));
}

function isCompleted(id) { return getCompleted().includes(id); }

function toggleCompleted(id) {
  const arr = getCompleted();
  const idx = arr.indexOf(id);
  if (idx === -1) arr.push(id);
  else arr.splice(idx, 1);
  saveCompleted(arr);
  return arr.includes(id);
}

// ── Render ────────────────────────────────────────────────────────────────
const PHASE_COLORS = { 1: 'green', 2: 'amber', 3: 'red' };
const PHASE_LABELS = {
  1: 'Phase 1 — Foundations',
  2: 'Phase 2 — Intermediate Detection',
  3: 'Phase 3 — Windows & Enterprise'
};
const PHASE_TIMES = { 1: 'Weeks 1–3', 2: 'Weeks 4–10', 3: 'Weeks 11–20' };

function updateProgressBar() {
  const done = getCompleted().length;
  const total = PROJECTS.length;
  const pct = Math.round((done / total) * 100);
  document.getElementById('completed-count').textContent = done;
  const fill = document.getElementById('progress-fill');
  if (fill) fill.style.width = pct + '%';
  const pctEl = document.getElementById('progress-pct');
  if (pctEl) pctEl.textContent = pct + '%';
}

function renderAll() {
  const main = document.getElementById('main');
  main.innerHTML = '';

  // Global progress bar
  const prog = document.createElement('div');
  prog.className = 'global-progress';
  prog.innerHTML = `
    <span class="progress-label mono">Overall progress</span>
    <div class="progress-track"><div class="progress-fill" id="progress-fill" style="width:0%"></div></div>
    <span class="progress-pct mono" id="progress-pct">0%</span>
  `;
  main.appendChild(prog);

  // Group by phase
  const phases = [1, 2, 3];
  phases.forEach(ph => {
    const section = document.createElement('section');
    section.className = 'phase-section';
    const color = PHASE_COLORS[ph];

    section.innerHTML = `
      <div class="phase-header">
        <div class="phase-label ${color}">${PHASE_LABELS[ph]}</div>
        <div class="phase-divider"></div>
        <div class="phase-time mono">${PHASE_TIMES[ph]}</div>
      </div>
      <div class="project-grid" id="grid-phase-${ph}"></div>
    `;
    main.appendChild(section);

    const grid = section.querySelector(`#grid-phase-${ph}`);
    PROJECTS.filter(p => p.phase === ph).forEach(proj => {
      grid.appendChild(renderCard(proj));
    });
  });

  updateProgressBar();
}

function renderCard(proj) {
  const done = isCompleted(proj.id);
  const card = document.createElement('div');
  card.className = `card ${proj.color}${done ? ' done' : ''}`;
  card.id = `card-${proj.id}`;

  const tags = proj.tags.map(t => `<span class="tag ${t.color}">${t.label}</span>`).join('');

  card.innerHTML = `
    <div class="card-top">
      <div class="card-num mono">${String(proj.id).padStart(2, '0')}</div>
      <div class="card-title-wrap">
        <div class="card-title">${proj.title}</div>
        <div class="card-skills mono">${proj.skills}</div>
      </div>
      <button class="complete-btn ${done ? 'done' : ''}" 
        onclick="event.stopPropagation(); handleComplete(${proj.id})"
        title="${done ? 'Mark as incomplete' : 'Mark as complete'}">
        ${done ? '✓' : '○'}
      </button>
    </div>
    <div class="card-tags">${tags}</div>
    <div class="card-bottom">
      <span class="medium-hint">${proj.medium}</span>
      <button class="guide-btn" onclick="event.stopPropagation(); openModal(${proj.id})">
        View guide →
      </button>
    </div>
    ${done ? '<div class="done-stamp">✓ Completed</div>' : ''}
  `;

  card.addEventListener('click', () => openModal(proj.id));
  return card;
}

// ── Complete handler ──────────────────────────────────────────────────────
function handleComplete(id) {
  const nowDone = toggleCompleted(id);
  const card = document.getElementById(`card-${id}`);
  if (card) {
    card.classList.toggle('done', nowDone);
    const btn = card.querySelector('.complete-btn');
    btn.classList.toggle('done', nowDone);
    btn.textContent = nowDone ? '✓' : '○';
    btn.title = nowDone ? 'Mark as incomplete' : 'Mark as complete';
    const stamp = card.querySelector('.done-stamp');
    if (nowDone && !stamp) {
      const s = document.createElement('div');
      s.className = 'done-stamp';
      s.textContent = '✓ Completed';
      card.appendChild(s);
    } else if (!nowDone && stamp) {
      stamp.remove();
    }
  }
  // Update modal button if open
  const modalBtn = document.querySelector('.modal-complete-btn');
  if (modalBtn && parseInt(modalBtn.dataset.id) === id) {
    updateModalCompleteBtn(modalBtn, id, nowDone);
  }
  updateProgressBar();
}

function updateModalCompleteBtn(btn, id, done) {
  btn.classList.toggle('done', done);
  btn.innerHTML = done
    ? `<span class="check">✓</span> Marked as complete — click to undo`
    : `<span class="circle"></span> Mark this project as complete`;
}

// ── Modal ─────────────────────────────────────────────────────────────────
function openModal(id) {
  const proj = PROJECTS.find(p => p.id === id);
  if (!proj) return;

  const done = isCompleted(id);
  const tags = proj.tags.map(t => `<span class="tag ${t.color}">${t.label}</span>`).join('');

  const stepsHTML = proj.steps.map((s, i) => `
    <div class="step">
      <div class="step-line-wrap">
        <div class="step-dot">${i + 1}</div>
        <div class="step-connector"></div>
      </div>
      <div class="step-body">
        <div class="step-title">${s.title}</div>
        <div class="step-desc">${s.desc}</div>
        ${s.code ? `<div class="step-code">${escapeHtml(s.code)}</div>` : ''}
      </div>
    </div>
  `).join('');

  const challengesHTML = proj.challenges.map(c => `
    <div class="challenge">
      <div class="challenge-prob">${c.problem}</div>
      <div class="challenge-fix"><strong>Fix:</strong> ${c.fix}</div>
    </div>
  `).join('');

  const mediumTipsHTML = proj.mediumTips.map(t => `<li>${t}</li>`).join('');

  document.getElementById('modal-content').innerHTML = `
    <div class="modal-header">
      <div class="modal-num mono">Project ${String(proj.id).padStart(2, '0')} · Phase ${proj.phase}</div>
      <div class="modal-title">${proj.title}</div>
      <div class="modal-tags">${tags}</div>
      <div class="modal-tools"><strong>Tools:</strong> ${proj.tools}</div>
    </div>

    <div class="modal-section">
      <div class="modal-section-title">Step-by-step guide</div>
      <div class="steps">${stepsHTML}</div>
    </div>

    <div class="modal-section">
      <div class="modal-section-title">Possible challenges & how to fix them</div>
      <div class="challenges">${challengesHTML}</div>
    </div>

    <div class="modal-section">
      <div class="modal-section-title">Medium article tips</div>
      <div class="medium-block">
        <div class="medium-block-title">SUGGESTED ARTICLE TITLE</div>
        <div class="medium-block-angle">${proj.medium}</div>
        <ul class="medium-tips">${mediumTipsHTML}</ul>
      </div>
    </div>

    <button class="modal-complete-btn ${done ? 'done' : ''}" data-id="${id}" onclick="handleComplete(${id})">
      ${done
        ? `<span class="check">✓</span> Marked as complete — click to undo`
        : `<span class="circle"></span> Mark this project as complete`}
    </button>
  `;

  document.getElementById('modal-overlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
  document.body.style.overflow = '';
}

// Close on Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

// ── Util ──────────────────────────────────────────────────────────────────
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Init ──────────────────────────────────────────────────────────────────
renderAll();
