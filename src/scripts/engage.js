/* ==========================================================================
   Engagement layer
   --------------------------------------------------------------------------
   Turns the long modules into short lessons and adds what brings a learner
   back: resume-where-you-left-off, a home screen, a spaced review queue,
   a day streak, a daily puzzle, module missions, wins and badges.

   It sits on top of guide-runtime.js and uses its public pieces:
   showModule, gameState, saveProgress, updateGameHUD, adjustMastery,
   numericAnswerMatches, renderDynamicMath, redrawFns, masteryStats.
   ========================================================================== */
(function(){
'use strict';

const G = JSON.parse(document.getElementById('guide-data').textContent);
const MODS = G.modules;
const MOD = Object.fromEntries(MODS.map(m => [m.id, m]));
const CORE_MODS = MODS.filter(m => m.kind === 'core');
const STORE_KEY = 'probability-guide-engage-v1';
const DAY = 86400000;
const REVIEW_STEPS = [1, 3, 7, 16, 35];
const REVIEW_SESSION_MAX = 10;

/* ------------------------------------------------------------------ state */
function defaults(){
  return {v:1, done:{}, placed:{}, last:{}, current:null, days:[], reviews:{},
          missions:{}, puzzle:{}, placement:null, badges:{}, scroll:{}, game:null};
}
let S = defaults();
let saveTimer = null;

function readStored(){
  try{
    const raw = window.localStorage && window.localStorage.getItem(STORE_KEY);
    return Promise.resolve(raw);
  }catch(e){
    if(window.storage && typeof window.storage.get === 'function'){
      return window.storage.get(STORE_KEY, false).then(r => r && r.value ? r.value : null).catch(() => null);
    }
    return Promise.resolve(null);
  }
}
function writeStored(raw){
  try{ window.localStorage.setItem(STORE_KEY, raw); return; }catch(e){ /* fall through */ }
  if(window.storage && typeof window.storage.set === 'function'){
    window.storage.set(STORE_KEY, raw, false).catch(() => {});
  }
}
async function load(){
  const raw = await readStored();
  if(!raw) return;
  try{
    const parsed = JSON.parse(raw);
    if(parsed && typeof parsed === 'object') S = Object.assign(defaults(), parsed);
  }catch(e){ /* corrupt store: start fresh rather than break the page */ }
}
function saveNow(){ clearTimeout(saveTimer); saveTimer = null; writeStored(JSON.stringify(S)); }
function save(){ clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 250); }
window.addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'hidden') saveNow(); });

/* ------------------------------------------------------------------ dates */
function dateKey(d){
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function todayKey(){ return dateKey(new Date()); }
function startOfDay(ts){ const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); }
function addDays(ts, n){ const d = new Date(startOfDay(ts)); d.setDate(d.getDate() + n); return d.getTime(); }
function dayIndex(){ const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / DAY); }

/* ------------------------------------------------------------------ helpers */
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
// Line icons from the sprite build.py puts at the top of <body> (tools/icons.py).
function IC(name){ return '<svg class="ico ico-' + name + '" aria-hidden="true" focusable="false"><use href="#i-' + name + '"/></svg>'; }
function el(tag, cls, html){ const e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
function mathIn(node){
  if(!node) return;
  try{
    if(typeof window.renderDynamicMath === 'function') window.renderDynamicMath(node);
    else if(typeof window.renderMathInElement === 'function')
      window.renderMathInElement(node, {delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}], throwOnError:false});
  }catch(e){ console.error('Math render failed:', e); }
}
function redraw(){
  try{ if(typeof redrawFns !== 'undefined') redrawFns.forEach(fn => { try{ fn(); }catch(e){ console.error(e); } }); }
  catch(e){ console.error(e); }
}
function legacyXP(){ try{ return typeof gameState !== 'undefined' ? (gameState.xp || 0) : 0; }catch(e){ return 0; } }
function addLegacyXP(n){
  try{
    if(typeof gameState === 'undefined') return;
    gameState.xp = (gameState.xp || 0) + n;
    if(typeof updateGameHUD === 'function') updateGameHUD();
    if(typeof saveProgress === 'function') saveProgress();
  }catch(e){ console.error(e); }
}
function lessonEl(modId, n){ return document.getElementById('lesson-' + modId + '-' + n); }
function lid(modId, n){ return modId + '/' + n; }
function isDone(id){ return Boolean(S.done[id] || S.placed[id]); }
function coreLessons(mod){ return mod.lessons.filter(l => !l.optional); }
function modProgress(mod){
  const core = coreLessons(mod);
  const done = core.filter(l => isDone(l.id)).length;
  return {done, total: core.length, pct: core.length ? Math.round(done / core.length * 100) : 0};
}
function modComplete(mod){ const p = modProgress(mod); return p.total > 0 && p.done === p.total; }
function firstUndone(mod){
  const l = coreLessons(mod).find(x => !isDone(x.id));
  return l ? l.n : 1;
}
function overall(){
  let done = 0, total = 0;
  CORE_MODS.forEach(m => { const p = modProgress(m); done += p.done; total += p.total; });
  return {done, total, pct: total ? Math.round(done / total * 100) : 0};
}
function nextCoreModule(modId){
  const i = CORE_MODS.findIndex(m => m.id === modId);
  return i >= 0 ? CORE_MODS[i + 1] || null : null;
}
function resumeTarget(){
  const c = S.current;
  if(c && MOD[c.mod] && MOD[c.mod].lessons[c.n - 1]){
    const L = MOD[c.mod].lessons[c.n - 1];
    if(!isDone(L.id) || MOD[c.mod].kind !== 'core') return {mod: c.mod, n: c.n, fresh: false};
  }
  for(const m of CORE_MODS){
    const l = coreLessons(m).find(x => !isDone(x.id));
    if(l) return {mod: m.id, n: l.n, fresh: !c};
  }
  return null;
}

/* ------------------------------------------------------------------ toast + confetti */
let toastEl = null, toastTimer = null;
function toast(html, ms){
  if(!toastEl){ toastEl = el('div', 'eg-toast'); toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
  toastEl.innerHTML = html; toastEl.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms || 2600);
}
function reducedMotion(){ return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
function confetti(){
  if(reducedMotion()) return;
  const c = el('canvas', 'eg-confetti'); document.body.appendChild(c);
  const ctx = c.getContext('2d'); const W = c.width = window.innerWidth, H = c.height = window.innerHeight;
  const colours = ['#106B5C', '#9C7209', '#A8472E', '#416D83', '#F1C968', '#63B99A'];
  const parts = Array.from({length: 140}, () => ({
    x: W / 2 + (Math.random() - .5) * W * .3, y: H * .35, vx: (Math.random() - .5) * 13, vy: -Math.random() * 13 - 4,
    r: 4 + Math.random() * 5, a: Math.random() * 6.3, va: (Math.random() - .5) * .3, c: colours[Math.floor(Math.random() * colours.length)]
  }));
  const t0 = performance.now();
  (function frame(t){
    const age = t - t0; ctx.clearRect(0, 0, W, H);
    parts.forEach(p => { p.vy += .38; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va;
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - age / 1900); ctx.translate(p.x, p.y); ctx.rotate(p.a);
      ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore(); });
    if(age < 1900) requestAnimationFrame(frame); else c.remove();
  })(t0);
}

/* ------------------------------------------------------------------ streak */
function streak(){
  const days = new Set(S.days);
  const d = new Date(); let count = 0;
  if(!days.has(dateKey(d))) d.setDate(d.getDate() - 1);
  while(days.has(dateKey(d))){ count++; d.setDate(d.getDate() - 1); }
  return {count, today: days.has(todayKey())};
}
function recordActivity(){
  const k = todayKey();
  if(S.days.includes(k)) return;
  S.days.push(k); S.days = S.days.slice(-400); save();
  const s = streak();
  toast(s.count > 1 ? IC('flame') + ' ' + s.count + '-day streak! Nice to see you again.' : IC('flame') + ' Day 1. Come back tomorrow to start a streak.');
  renderStats();
}

/* ------------------------------------------------------------------ reviews */
function stepById(id){ return document.querySelector('.toy-step[data-toy-id="' + CSS.escape(id) + '"]'); }
function lessonOfStep(step){ const a = step && step.closest('.lesson'); return a ? a.dataset.lesson : null; }
function addReview(id, days, reason){
  const existing = S.reviews[id];
  if(existing && reason !== 'missed') return;
  S.reviews[id] = {due: addDays(Date.now(), days), interval: days, reason, lesson: lessonOfStep(stepById(id))};
  save(); renderStats();
}
function dueReviews(){
  const now = Date.now();
  return Object.entries(S.reviews)
    .filter(([id, r]) => r.due <= now && stepById(id))
    .sort((a, b) => a[1].due - b[1].due)
    .map(([id]) => id);
}
function upcomingReviews(){ return Object.keys(S.reviews).filter(id => stepById(id)).length; }

document.addEventListener('click', e => {
  const opt = e.target.closest && e.target.closest('.toy-option');
  if(opt && opt.closest('.lesson')){
    const step = opt.closest('.toy-step');
    setTimeout(() => afterAnswer(step, opt), 0);
  }
  const chk = e.target.closest && e.target.closest('.toy-check');
  if(chk && chk.closest('.lesson')){
    const step = chk.closest('.toy-step');
    setTimeout(() => afterAnswer(step, step.querySelector('.toy-input')), 0);
  }
  if(e.target.closest && e.target.closest('.check-option, .mission-option, .sp-option')) setTimeout(recordActivity, 0);
}, false);
document.addEventListener('keydown', e => {
  if(e.key !== 'Enter' || !e.target.classList || !e.target.classList.contains('toy-input')) return;
  const step = e.target.closest('.toy-step');
  setTimeout(() => afterAnswer(step, e.target), 0);
});
function afterAnswer(step, control){
  if(!step || !control) return;
  if(control.classList.contains('wrong') && step.dataset.toyId){
    addReview(step.dataset.toyId, 1, 'missed');
    recordActivity();
  }else if(control.classList.contains('correct') || step.classList.contains('done')){
    recordActivity();
  }
  const art = step.closest('.lesson');
  if(art && !art.hidden) renderFootProgress(art);
}

function reviewQuestionFrom(step){
  const q = step.querySelector('.toy-question, .toy-q');
  const opts = [...step.querySelectorAll('.toy-option')].map(b => ({index: Number(b.dataset.index), html: b.innerHTML}));
  // Lessons shuffle options when they are first shown; a review card must not rely on that.
  for(let i = opts.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
  const fb = step.querySelector('.toy-feedback');
  const correctOpt = opts.find(o => o.index === Number(step.dataset.correct));
  return {
    question: q ? q.innerHTML : esc(step.dataset.v10Question || ''),
    options: step.dataset.answer != null ? null : opts,
    answer: step.dataset.answer != null ? Number(step.dataset.answer) : Number(step.dataset.correct),
    tolerance: Number(step.dataset.tolerance || 0.001),
    explanation: fb ? (fb.dataset.explanation || '') : '',
    correctHtml: correctOpt ? correctOpt.html : esc(step.dataset.answer),
    concept: step.dataset.concept || (step.closest('.toy-ladder') || {dataset:{}}).dataset.concept
  };
}
function gradeReview(id, ok){
  const r = S.reviews[id] || {interval: 1};
  if(ok){
    const i = REVIEW_STEPS.indexOf(r.interval);
    const next = REVIEW_STEPS[i + 1];
    if(next == null) delete S.reviews[id];
    else S.reviews[id] = Object.assign({}, r, {interval: next, due: addDays(Date.now(), next)});
    try{ if(typeof adjustMastery === 'function') adjustMastery(reviewQuestionFrom(stepById(id)).concept || 'probability', 2, 'spaced review'); }catch(e){ console.error(e); }
    addLegacyXP(2);
    return next;
  }
  S.reviews[id] = Object.assign({}, r, {interval: 1, due: addDays(Date.now(), 1)});
  return 1;
}

/* ------------------------------------------------------------------ modal */
let modalClose = null;
function openModal(build){
  closeModal();
  const ov = el('div', 'eg-overlay');
  const box = el('div', 'eg-modal'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  ov.appendChild(box); document.body.appendChild(ov);
  const onKey = e => { if(e.key === 'Escape') closeModal(); };
  document.addEventListener('keydown', onKey);
  ov.addEventListener('click', e => { if(e.target === ov) closeModal(); });
  modalClose = () => { document.removeEventListener('keydown', onKey); ov.remove(); modalClose = null; renderStats(); if(isHome()) renderHome(); };
  build(box);
  const f = box.querySelector('button:not(.m-close), input'); if(f) f.focus();
  return box;
}
function closeModal(){ if(modalClose) modalClose(); }
function modalHeader(box, kicker, title){
  const top = el('div', 'm-top', '<div class="m-kicker">' + esc(kicker) + '</div>');
  const x = el('button', 'm-close', '×'); x.setAttribute('aria-label', 'Close'); x.addEventListener('click', closeModal);
  top.appendChild(x); box.appendChild(top);
  if(title) box.appendChild(el('h2', '', esc(title)));
}

function startReview(){
  const queue = dueReviews().slice(0, REVIEW_SESSION_MAX);
  if(!queue.length){ toast('No reviews due right now. Missed questions come back the next day.'); return; }
  let i = 0, right = 0;
  openModal(box => {
    modalHeader(box, 'Review', 'Quick review');
    const bar = el('div', 'm-progress', '<i style="width:0%"></i>'); box.appendChild(bar);
    const body = el('div'); box.appendChild(body);
    function show(){
      bar.firstChild.style.width = Math.round(i / queue.length * 100) + '%';
      body.innerHTML = '';
      if(i >= queue.length){
        recordActivity(); saveNow();
        body.appendChild(el('div', 'win-title', right === queue.length ? 'Perfect review! ' + IC('sparkle') : 'Review done'));
        body.appendChild(el('p', '', 'You got ' + right + ' of ' + queue.length + ' right. Correct cards come back after longer gaps; missed ones come back tomorrow.'));
        const a = el('div', 'm-actions'); const b = el('button', 'eg-btn', 'Done'); b.addEventListener('click', closeModal); a.appendChild(b); body.appendChild(a);
        if(right === queue.length) confetti();
        return;
      }
      const id = queue[i], step = stepById(id), R = reviewQuestionFrom(step);
      const lessonId = lessonOfStep(step); const [m, n] = (lessonId || '').split('/');
      const L = MOD[m] && MOD[m].lessons[Number(n) - 1];
      body.appendChild(el('div', 'm-from', 'Card ' + (i + 1) + ' of ' + queue.length + (L ? ' · from ' + esc(MOD[m].label) + ': ' + esc(L.title) : '')));
      body.appendChild(el('div', 'm-q', R.question));
      const feedback = el('div'); const actions = el('div', 'm-actions');
      const next = el('button', 'eg-btn', i + 1 < queue.length ? 'Next card →' : 'Finish'); next.hidden = true;
      next.addEventListener('click', () => { i++; show(); });
      actions.appendChild(next);
      const finish = ok => {
        if(ok) right++;
        const gap = gradeReview(id, ok); save();
        feedback.innerHTML = ok
          ? '<div class="why"><b>Correct.</b> ' + (gap ? 'See you again in ' + gap + ' day' + (gap === 1 ? '' : 's') + '.' : 'This card is now retired. You know it.') + '</div>'
          : '<div class="why"><b>Not this time.</b> The answer is ' + R.correctHtml + '. ' + esc(R.explanation) + ' It will come back tomorrow.</div>';
        mathIn(feedback); next.hidden = false; next.focus();
      };
      if(R.options){
        const wrap = el('div', 'puzzle-opts');
        R.options.forEach(o => {
          const b = el('button', 'choice', o.html);
          b.addEventListener('click', () => {
            const ok = o.index === R.answer;
            wrap.querySelectorAll('button').forEach(x => x.disabled = true);
            b.classList.add(ok ? 'right' : 'wrong');
            if(!ok){ const c = [...wrap.children][R.options.findIndex(x => x.index === R.answer)]; if(c) c.classList.add('right'); }
            finish(ok);
          });
          wrap.appendChild(b);
        });
        body.appendChild(wrap);
      }else{
        const row = el('div', 'm-input');
        const inp = el('input'); inp.type = 'text'; inp.inputMode = 'decimal'; inp.placeholder = 'number, fraction or %'; inp.setAttribute('aria-label', 'Your answer');
        const go = el('button', 'eg-btn small', 'Check');
        const submit = () => {
          if(!String(inp.value).trim()){ inp.focus(); return; }
          const ok = typeof numericAnswerMatches === 'function'
            ? numericAnswerMatches(inp.value, R.answer, R.tolerance)
            : Math.abs(Number(inp.value) - R.answer) <= R.tolerance;
          inp.disabled = true; go.disabled = true; finish(ok);
        };
        go.addEventListener('click', submit); inp.addEventListener('keydown', e => { if(e.key === 'Enter') submit(); });
        row.appendChild(inp); row.appendChild(go); body.appendChild(row);
      }
      body.appendChild(feedback); body.appendChild(actions);
      mathIn(body);
      const f = body.querySelector('button.choice, input'); if(f) f.focus();
    }
    show();
  });
}

/* ------------------------------------------------------------------ placement */
function startPlacement(){
  const P = G.placement; let i = 0, score = 0;
  openModal(box => {
    modalHeader(box, 'Placement check', 'Already know the basics?');
    box.appendChild(el('p', '', 'Five quick questions on the foundations. Get ' + P.pass + ' or more right and you can jump straight to the distributions.'));
    const bar = el('div', 'm-progress', '<i style="width:0%"></i>'); box.appendChild(bar);
    const body = el('div'); box.appendChild(body);
    function show(){
      bar.firstChild.style.width = Math.round(i / P.questions.length * 100) + '%';
      body.innerHTML = '';
      if(i >= P.questions.length){
        const passed = score >= P.pass;
        S.placement = {score, passed, date: todayKey()};
        if(passed){
          MODS.filter(m => m.group === 'Foundations').forEach(m => coreLessons(m).forEach(l => { if(!S.done[l.id]) S.placed[l.id] = todayKey(); }));
          const first = CORE_MODS.find(m => m.group !== 'Foundations');
          S.current = {mod: first.id, n: 1};
        }
        save(); recordActivity();
        body.appendChild(el('div', 'win-title', passed ? score + ' / ' + P.questions.length + ': you can skip ahead ' + IC('forward') : score + ' / ' + P.questions.length + ': start with the foundations'));
        body.appendChild(el('p', '', passed
          ? 'The foundation modules are marked as tested out. They are still there whenever you want a refresher.'
          : 'No problem. The foundation lessons are short and build exactly these ideas. You will fly through the parts you already know.'));
        const a = el('div', 'm-actions');
        const b = el('button', 'eg-btn', passed ? 'Start the distributions →' : 'Start lesson 1 →');
        b.addEventListener('click', () => { closeModal(); const t = resumeTarget(); if(t) showLesson(t.mod, t.n); });
        a.appendChild(b); body.appendChild(a);
        if(passed) confetti();
        return;
      }
      const Q = P.questions[i];
      body.appendChild(el('div', 'm-from', 'Question ' + (i + 1) + ' of ' + P.questions.length));
      body.appendChild(el('div', 'm-q', esc(Q.q)));
      const wrap = el('div', 'puzzle-opts'); const fb = el('div'); const act = el('div', 'm-actions');
      const next = el('button', 'eg-btn', 'Next →'); next.hidden = true; next.addEventListener('click', () => { i++; show(); }); act.appendChild(next);
      Q.options.forEach((o, k) => {
        const b = el('button', 'choice', esc(o));
        b.addEventListener('click', () => {
          const ok = k === Q.answer; if(ok) score++;
          wrap.querySelectorAll('button').forEach(x => x.disabled = true);
          b.classList.add(ok ? 'right' : 'wrong'); if(!ok) wrap.children[Q.answer].classList.add('right');
          fb.innerHTML = '<div class="why">' + esc(Q.why) + '</div>'; next.hidden = false; next.focus();
        });
        wrap.appendChild(b);
      });
      body.appendChild(wrap); body.appendChild(fb); body.appendChild(act);
    }
    show();
  });
}

/* ------------------------------------------------------------------ daily puzzle */
// Each puzzle names the lesson that teaches what it needs (a module's mission needs the
// module's last core lesson). The day's puzzle comes only from lessons already done, so
// nobody meets the 68% rule or a Beta prior before reaching it; a new learner gets the
// puzzles that need the least.
const LESSON_ORDER = Object.fromEntries(MODS.flatMap(m => m.lessons.map(l => l.id)).map((id, i) => [id, i]));
function allPuzzles(){
  const fromMissions = Object.entries(G.missions).map(([mod, m]) => {
    const core = coreLessons(MOD[mod]);
    return {q: m.hook, options: m.options, answer: m.answer, why: m.solution, mod, needs: core[core.length - 1].id};
  });
  return G.puzzles.concat(fromMissions);
}
function puzzlePool(){
  const all = allPuzzles();
  const ready = all.filter(p => isDone(p.needs));
  if(ready.length) return ready;
  const first = Math.min(...all.map(p => LESSON_ORDER[p.needs]));
  return all.filter(p => LESSON_ORDER[p.needs] === first);
}
function todaysPuzzle(){
  // Once answered, today's puzzle stays put even if finishing a lesson widens the pool.
  const rec = S.puzzle[todayKey()];
  const kept = rec && rec.q && allPuzzles().find(p => p.q === rec.q);
  if(kept) return kept;
  if(rec){ const all = allPuzzles(); return all[dayIndex() % all.length]; }  // answered before puzzles were tied to lessons
  const pool = puzzlePool(); return pool[dayIndex() % pool.length];
}
function renderPuzzleCard(card){
  const P = todaysPuzzle(); const rec = S.puzzle[todayKey()];
  card.innerHTML = '<div class="tc-kicker">Puzzle of the day</div><div class="puzzle-q">' + esc(P.q) + '</div>';
  const wrap = el('div', 'puzzle-opts'); const fb = el('div');
  P.options.forEach((o, k) => {
    const b = el('button', 'choice', esc(o));
    if(rec){ b.disabled = true; if(k === P.answer) b.classList.add('right'); if(k === rec.pick && k !== P.answer) b.classList.add('wrong'); }
    b.addEventListener('click', () => {
      if(S.puzzle[todayKey()]) return;
      S.puzzle[todayKey()] = {pick: k, ok: k === P.answer, q: P.q}; save(); recordActivity();
      if(k === P.answer){ confetti(); addLegacyXP(3); }
      renderPuzzleCard(card);
    });
    wrap.appendChild(b);
  });
  card.appendChild(wrap);
  if(rec){
    fb.innerHTML = '<div class="why"><b>' + (rec.ok ? 'Nice!' : 'Good try.') + '</b> ' + esc(P.why) + '</div><p>A new puzzle appears tomorrow.</p>';
    card.appendChild(fb);
  }
}

/* ------------------------------------------------------------------ sidebar */
// Learning pace: core lessons finished by studying (placement skips don't count) per
// calendar day, from the day of the first one up to today. Remaining core lessons at
// that rate give the finish estimate.
function keyToTime(k){ const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(k || '')); return m ? new Date(+m[1], m[2] - 1, +m[3]).getTime() : NaN; }
function pace(){
  const o = overall();
  const days = [];
  CORE_MODS.forEach(m => coreLessons(m).forEach(l => { const t = keyToTime(S.done[l.id]); if(isFinite(t)) days.push(t); }));
  if(!days.length) return {studied: 0, perDay: 0, daysLeft: null, remaining: o.total - o.done};
  const first = Math.min.apply(null, days);
  const elapsed = Math.max(1, Math.round((startOfDay(Date.now()) - first) / DAY) + 1);
  const perDay = days.length / elapsed, remaining = o.total - o.done;
  return {studied: days.length, perDay, remaining, daysLeft: remaining > 0 ? Math.ceil(remaining / perDay) : 0};
}
function fmtPace(x){ return x >= 10 ? String(Math.round(x)) : (Math.round(x * 10) / 10).toFixed(1).replace(/\.0$/, ''); }
function renderStats(){
  const box = document.getElementById('sbStats'); if(!box) return;
  const o = overall(), s = streak(), due = dueReviews().length, p = pace();
  const r = 24, C = 2 * Math.PI * r;
  const plural = (n, w) => n + '&nbsp;' + w + (n === 1 ? '' : 's');
  let paceLine, finishLine, finishTitle = '';
  if(o.done === o.total && o.total){ paceLine = '<b>' + fmtPace(p.perDay) + '</b>&nbsp;lessons a day'; finishLine = 'Core path complete'; }
  else if(!p.studied){ paceLine = 'Pace appears after a lesson'; finishLine = 'Then a finish estimate'; }
  else {
    paceLine = '<b>' + fmtPace(p.perDay) + '</b>&nbsp;lesson' + (fmtPace(p.perDay) === '1' ? '' : 's') + ' a day';
    finishLine = '≈&nbsp;<b>' + p.daysLeft + '</b>&nbsp;day' + (p.daysLeft === 1 ? '' : 's') + ' to finish';
    const end = new Date(startOfDay(Date.now())); end.setDate(end.getDate() + p.daysLeft);
    finishTitle = p.remaining + ' core lessons left at ' + fmtPace(p.perDay) + ' a day: about ' + end.toLocaleDateString(undefined, {day: 'numeric', month: 'short', year: 'numeric'});
  }
  box.innerHTML =
    '<div class="sb-top">' +
      '<div class="sb-ring" title="Core lessons completed"><svg viewBox="0 0 58 58"><circle class="ring-bg" cx="29" cy="29" r="' + r + '" fill="none" stroke-width="6"/>' +
      '<circle class="ring-fg" cx="29" cy="29" r="' + r + '" fill="none" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - o.pct / 100)).toFixed(1) + '"/></svg><b>' + o.pct + '%</b></div>' +
      '<div class="sb-count"><b>' + o.done + '</b> of ' + o.total + '<span>core lessons</span></div>' +
    '</div>' +
    '<ul class="sb-rows">' +
      '<li class="sb-line sb-streak" title="Days in a row with a lesson, review or puzzle">' + IC('flame') + '<span><b>' + s.count + '</b>-day streak' + (s.today ? ' · today ✓' : '') + '</span></li>' +
      '<li class="sb-line sb-pace" title="Core lessons finished per day since your first one">' + IC('gauge') + '<span>' + paceLine + '</span></li>' +
      '<li class="sb-line sb-finish"' + (finishTitle ? ' title="' + esc(finishTitle) + '"' : '') + '>' + IC('summit') + '<span>' + finishLine + '</span></li>' +
    '</ul>' +
    '<button class="sb-review-btn" type="button"' + (due ? '' : ' disabled') + '>' + (due ? IC('review') + ' ' + plural(due, 'review') + ' due' : 'No reviews due') + '</button>';
  box.querySelector('.sb-review-btn').addEventListener('click', startReview);
  document.querySelectorAll('.nav-module').forEach(li => {
    const m = MOD[li.dataset.module]; if(!m) return;
    const p = modProgress(m);
    li.classList.toggle('started', p.done > 0 && m.kind === 'core');
    li.classList.toggle('complete', m.kind === 'core' && p.total > 0 && p.done === p.total);
    li.style.setProperty('--pct', p.pct + '%');
  });
}
function renderNavLessons(){
  const cur = S.current;
  document.querySelectorAll('.nav-module').forEach(li => {
    const id = li.dataset.module, m = MOD[id];
    const open = Boolean(cur && cur.mod === id && document.getElementById(id).classList.contains('active'));
    li.classList.toggle('open', open);
    const ol = li.querySelector('.nav-lessons');
    if(!open || !m){ ol.innerHTML = ''; return; }
    ol.innerHTML = '';
    m.lessons.forEach(L => {
      const b = el('button', 'nav-lesson' + (cur.n === L.n ? ' current' : ''),
        '<span class="nl-tick">' + (isDone(L.id) ? '✓' : '') + '</span><span>' + esc(L.title) + (L.optional ? '<span class="nl-opt">deeper</span>' : '') + '</span>');
      b.type = 'button';
      if(cur.n === L.n) b.setAttribute('aria-current', 'page');
      b.addEventListener('click', () => showLesson(id, L.n));
      const item = el('li'); item.appendChild(b); ol.appendChild(item);
    });
  });
}

/* ------------------------------------------------------------------ lesson chrome */
let xpAtOpen = 0;
function questionsIn(art){
  const steps = [...art.querySelectorAll('.lesson-body .toy-step')].filter(s => !s.closest('details.more-practice, details.studio-fold'));
  return {total: steps.length, done: steps.filter(s => s.classList.contains('done')).length};
}
function renderFootProgress(art){
  const p = art.querySelector('.lf-progress'); if(!p) return;
  const q = questionsIn(art);
  p.textContent = q.total ? 'Questions in this lesson: ' + q.done + ' of ' + q.total + ' answered.' : '';
}
function renderLessonChrome(mod, n){
  const art = lessonEl(mod.id, n); const L = mod.lessons[n - 1];
  art.querySelectorAll(':scope > .lesson-head, :scope > .lesson-foot, :scope > .return-bar').forEach(x => x.remove());
  const head = el('header', 'lesson-head');
  const row = el('div', 'lh-row',
    '<span class="lh-mod">' + mod.badge + ' ' + esc(mod.label) + '</span><span>Lesson ' + n + ' of ' + mod.lessons.length + '</span><span>~' + L.minutes + ' min</span>' +
    (L.optional ? '<span class="lh-opt">Going deeper · optional</span>' : ''));
  head.appendChild(row);
  const body = art.querySelector('.lesson-body');
  const firstHeading = body.querySelector('h1, h2, h3');
  if(n > 1){
    head.appendChild(el('h2', 'lh-title', esc(L.title)));
    if(firstHeading && firstHeading.textContent.replace(/\s+/g, ' ').trim().toLowerCase() === L.title.toLowerCase())
      firstHeading.classList.add('dup-heading');
  }
  if(mod.lessons.length > 1){
    const dots = el('div', 'lh-dots'); dots.setAttribute('aria-label', 'Lessons in this module');
    mod.lessons.forEach(x => {
      const d = el('button', (isDone(x.id) ? 'done ' : '') + (x.optional ? 'opt ' : '') + (x.n === n ? 'current' : ''));
      d.type = 'button'; d.title = x.n + '. ' + x.title + (x.optional ? ' (optional)' : '');
      d.setAttribute('aria-label', 'Lesson ' + x.n + ': ' + x.title);
      d.addEventListener('click', () => showLesson(mod.id, x.n));
      dots.appendChild(d);
    });
    head.appendChild(dots);
  }
  if(L.tools && L.tools.length){
    const chips = el('div', 'tool-chips', '<span>Maths used here:</span>');
    L.tools.forEach(t => {
      const c = el('button', 'tool-chip', IC('toolbox') + ' ' + esc(t.label)); c.type = 'button';
      c.addEventListener('click', () => openTool(t));
      chips.appendChild(c);
    });
    head.appendChild(chips);
  }
  art.insertBefore(head, art.firstChild);
  if(S.returnTo && mod.id === 'mod-math-tools'){
    const R = S.returnTo, RM = MOD[R.mod], RL = RM && RM.lessons[R.n - 1];
    if(RL){
      const bar = el('div', 'return-bar', '<span>' + IC('toolbox') + ' Toolkit detour</span>');
      const b = el('button', '', '← Back to ' + esc(RL.title)); b.type = 'button';
      b.addEventListener('click', () => { const r = S.returnTo; S.returnTo = null; save(); showLesson(r.mod, r.n, {anchor: r.anchor}); });
      bar.appendChild(b); art.insertBefore(bar, art.firstChild);
    }
  }
  const foot = el('footer', 'lesson-foot');
  foot.appendChild(el('div', 'lf-progress'));
  const actions = el('div', 'lf-actions'); const left = el('div', 'left');
  if(n > 1){ const p = el('button', 'eg-btn ghost', '← Previous'); p.type = 'button'; p.addEventListener('click', () => showLesson(mod.id, n - 1)); left.appendChild(p); }
  actions.appendChild(left);
  if(mod.kind === 'core'){
    const done = isDone(L.id);
    const fin = el('button', 'eg-btn', done ? 'Lesson complete ✓ · show my win' : 'Finish lesson ✓'); fin.type = 'button';
    fin.addEventListener('click', () => finishLesson(mod, n));
    actions.appendChild(fin);
  }else if(n < mod.lessons.length){
    const nx = el('button', 'eg-btn ghost', 'Next topic →'); nx.type = 'button';
    nx.addEventListener('click', () => showLesson(mod.id, n + 1)); actions.appendChild(nx);
  }
  foot.appendChild(actions);
  foot.appendChild(el('div', 'win-slot'));
  art.appendChild(foot);
  renderFootProgress(art);
}

function finishLesson(mod, n){
  const art = lessonEl(mod.id, n); const L = mod.lessons[n - 1];
  const already = isDone(L.id);
  const wasComplete = modComplete(mod);
  if(!already){
    S.done[L.id] = todayKey();
    delete S.placed[L.id];
    addLegacyXP(5);
    // two questions answered in this lesson come back in three days, to keep them fresh
    [...art.querySelectorAll('.toy-step.done')].filter(s => !S.reviews[s.dataset.toyId]).slice(0, 2)
      .forEach(s => addReview(s.dataset.toyId, 3, 'keep-fresh'));
    recordActivity();
  }
  const moduleJustDone = !wasComplete && modComplete(mod) && mod.kind === 'core';
  if(moduleJustDone && !S.badges[mod.id]) S.badges[mod.id] = todayKey();
  saveNow();
  renderStats(); renderNavLessons();
  const q = questionsIn(art); const s = streak();
  const earned = Math.max(0, legacyXP() - xpAtOpen);
  const slot = art.querySelector('.win-slot'); slot.innerHTML = '';
  const card = el('div', 'win-card'); card.setAttribute('role', 'status');
  card.appendChild(el('div', 'win-kicker', moduleJustDone ? 'Module complete!' : 'Lesson complete'));
  card.appendChild(el('div', 'win-title', moduleJustDone ? 'You finished ' + esc(mod.label) + '!' : esc(L.title)));
  card.appendChild(el('div', 'win-stats',
    '<div class="win-stat"><b>' + IC('flame') + ' ' + s.count + '</b>day streak</div>' +
    (earned ? '<div class="win-stat"><b>+' + earned + '</b>XP this lesson</div>' : '') +
    (q.total ? '<div class="win-stat"><b>' + q.done + '/' + q.total + '</b>questions</div>' : '') +
    '<div class="win-stat"><b>' + overall().pct + '%</b>of the core path</div>'));
  if(moduleJustDone){
    card.appendChild(el('div', 'win-module', '<div class="wm-badge">' + mod.badge + '</div><div><b>' + esc(mod.label) + ' badge earned.</b><br>It is on your home screen with the others.</div>'));
  }
  if(L.takeaways && L.takeaways.length){
    const ul = el('ul', 'win-takeaways');
    L.takeaways.forEach(t => ul.appendChild(el('li', '', esc(t))));
    card.appendChild(el('div', 'wn-kicker', '<b>The big ideas you just used</b>'));
    card.appendChild(ul);
  }
  const nextL = mod.lessons[n];
  const nextCore = mod.lessons.slice(n).find(x => !x.optional);
  const acts = el('div', 'win-actions');
  if(nextCore || nextL){
    const target = nextCore || nextL;
    card.appendChild(el('div', 'win-next', '<div class="wn-kicker">Up next · lesson ' + target.n + '</div><div class="wn-title">' + esc(target.title) + '</div>' + (target.teaser ? '<p>' + esc(target.teaser) + '</p>' : '')));
    const b = el('button', 'eg-btn', 'Next lesson →'); b.type = 'button'; b.addEventListener('click', () => showLesson(mod.id, target.n)); acts.appendChild(b);
    if(nextL && nextL.optional && nextL !== target){
      const d = el('button', 'eg-btn ghost', 'Or go deeper: ' + esc(nextL.title)); d.type = 'button'; d.addEventListener('click', () => showLesson(mod.id, nextL.n)); acts.appendChild(d);
    }
  }else{
    const nm = nextCoreModule(mod.id);
    if(nm){
      const hook = G.missions[nm.id] ? G.missions[nm.id].hook : '';
      card.appendChild(el('div', 'win-next', '<div class="wn-kicker">Next module unlocked</div><div class="wn-title">' + nm.badge + ' ' + esc(nm.label) + '</div>' + (hook ? '<p><b>Can you work this out?</b> ' + esc(hook) + '</p>' : '')));
      const b = el('button', 'eg-btn', 'Start ' + esc(nm.label) + ' →'); b.type = 'button'; b.addEventListener('click', () => showLesson(nm.id, firstUndone(nm))); acts.appendChild(b);
    }else{
      card.appendChild(el('div', 'win-next', '<div class="wn-kicker">You did it</div><div class="wn-title">The whole core path is complete ' + IC('cap') + '</div><p>Keep your reviews going, try the 25 mastery problems, or explore the Going deeper lessons.</p>'));
    }
  }
  const home = el('button', 'eg-btn ghost', 'Back to home'); home.type = 'button'; home.addEventListener('click', goHome); acts.appendChild(home);
  card.appendChild(acts);
  slot.appendChild(card);
  mathIn(card);   // takeaways and the next lesson's teaser quote the lessons, maths included
  const finBtn = art.querySelector('.lf-actions .eg-btn:not(.ghost)'); if(finBtn) finBtn.textContent = 'Lesson complete ✓ · show my win';
  art.querySelectorAll('.lh-dots button')[n - 1]?.classList.add('done');
  card.scrollIntoView({behavior: reducedMotion() ? 'auto' : 'smooth', block: 'center'});
  if(!already) confetti();
  if(moduleJustDone) toast(IC('medal') + ' ' + esc(mod.label) + ' badge earned!', 3200);
}

/* ------------------------------------------------------------------ missions */
function renderMissionSlots(root){
  root.querySelectorAll('.mission-slot').forEach(slot => {
    const id = slot.dataset.mission, M = G.missions[id]; if(!M) return;
    const rec = S.missions[id];
    slot.innerHTML = '';
    const card = el('div', 'mission-card-eg');
    card.appendChild(el('div', 'mc-kicker', IC('compass') + ' Module mission'));
    card.appendChild(el('div', 'mc-hook', esc(M.hook)));
    const wrap = el('div', 'puzzle-opts');
    M.options.forEach((o, k) => {
      const b = el('button', 'choice' + (rec && rec.pick === k ? ' picked' : ''), esc(o)); b.type = 'button';
      if(rec) b.disabled = true;
      b.addEventListener('click', () => {
        S.missions[id] = {pick: k, date: todayKey()}; save(); recordActivity();
        renderMissionSlots(root); renderMissionSolves(document);
        toast(IC('lock') + ' Guess locked in. You will check it at the end of the module.');
      });
      wrap.appendChild(b);
    });
    card.appendChild(wrap);
    card.appendChild(el('div', 'mc-note', rec ? IC('lock') + ' Guess locked in. This module gives you everything you need to check it; the answer is revealed in its last lesson.' : 'Make a guess now, before reading. No pressure: it isn’t scored. You will find out at the end of the module.'));
    if(M.where) card.appendChild(el('div', 'mc-where', '<b>Where this matters:</b> ' + esc(M.where)));
    slot.appendChild(card);
  });
}
function renderMissionSolves(root){
  root.querySelectorAll('.mission-solve-slot').forEach(slot => {
    const id = slot.dataset.mission, M = G.missions[id]; if(!M) return;
    const rec = S.missions[id] || null;
    slot.innerHTML = '';
    const box = el('div', 'mission-solve');
    box.appendChild(el('div', 'ms-kicker', IC('compass') + ' Mission check'));
    box.appendChild(el('div', 'ms-hook', esc(M.hook)));
    const wrap = el('div', 'puzzle-opts');
    M.options.forEach((o, k) => {
      const b = el('button', 'choice', esc(o)); b.type = 'button';
      if(rec && rec.revealed){ b.disabled = true; if(k === M.answer) b.classList.add('right'); else if(k === rec.pick) b.classList.add('wrong'); }
      else if(rec && rec.pick === k) b.classList.add('picked');
      b.addEventListener('click', () => {
        if(S.missions[id] && S.missions[id].revealed) return;
        S.missions[id] = Object.assign({}, S.missions[id] || {}, {pick: k}); save();
        renderMissionSolves(root); renderMissionSlots(document);
      });
      wrap.appendChild(b);
    });
    box.appendChild(wrap);
    if(rec && rec.revealed){
      const ok = rec.pick === M.answer;
      box.appendChild(el('div', 'ms-result ' + (ok ? 'good' : 'miss'), ok ? '✓ Your guess was right!' : 'Your first guess was off, and that is the point: now you know why.'));
      box.appendChild(el('div', 'why', esc(M.solution)));
    }else{
      box.appendChild(el('p', '', rec && rec.pick != null ? 'Your guess is highlighted. Change it if this module changed your mind, then reveal.' : 'Pick an answer, then reveal.'));
      const r = el('button', 'eg-btn gold', 'Reveal the answer'); r.type = 'button';
      r.disabled = !(rec && rec.pick != null);
      r.addEventListener('click', () => {
        S.missions[id] = Object.assign({}, S.missions[id], {revealed: true}); save(); recordActivity();
        if(S.missions[id].pick === M.answer){ confetti(); addLegacyXP(5); }
        renderMissionSolves(root);
      });
      box.appendChild(r);
    }
    slot.appendChild(box);
  });
}
function decoratePlayPanels(root){
  root.querySelectorAll('.chart-panel.play-first[data-play-prompt]').forEach(p => {
    if(p.querySelector(':scope > .play-banner')) return;
    const b = el('div', 'play-banner', '<span class="pb-icon">' + IC('play') + '</span><span><b>Play first.</b> ' + esc(p.dataset.playPrompt) + '</span>');
    p.insertBefore(b, p.firstChild);
  });
}

/* ------------------------------------------------------------------ game */
function renderGames(root){
  root.querySelectorAll('.match-game-slot').forEach(slot => {
    if(slot.dataset.ready) return; slot.dataset.ready = '1';
    const Gm = G.game; let i = 0, score = 0;
    const box = el('div', 'match-game'); slot.appendChild(box);
    function show(){
      box.innerHTML = '';
      if(i >= Gm.rounds.length){
        const best = Math.max(score, S.game ? S.game.best : 0);
        S.game = {best, last: score}; save(); recordActivity();
        box.appendChild(el('div', 'win-title', score + ' / ' + Gm.rounds.length + (score === Gm.rounds.length ? ': perfect! ' + IC('trophy') : score >= 6 ? ': great spotting!' : '')));
        box.appendChild(el('p', '', 'Best score: ' + best + ' / ' + Gm.rounds.length + '. Each distribution answers a different question about what is random.'));
        const again = el('button', 'eg-btn ghost', 'Play again'); again.type = 'button';
        again.addEventListener('click', () => { i = 0; score = 0; show(); }); box.appendChild(again);
        if(score >= 6) confetti();
        return;
      }
      const R = Gm.rounds[i];
      box.appendChild(el('div', 'mg-score', 'Round ' + (i + 1) + ' of ' + Gm.rounds.length + ' · score ' + score));
      box.appendChild(el('div', 'mg-scen', esc(R.s)));
      const ch = el('div', 'mg-choices'); const fb = el('div');
      Gm.choices.forEach(c => {
        const b = el('button', 'choice', esc(c)); b.type = 'button';
        b.addEventListener('click', () => {
          const ok = c === R.answer; if(ok) score++;
          ch.querySelectorAll('button').forEach(x => { x.disabled = true; if(x.textContent === R.answer) x.classList.add('right'); });
          if(!ok) b.classList.add('wrong');
          fb.innerHTML = '<div class="why"><b>' + (ok ? 'Yes!' : 'It’s ' + esc(R.answer) + '.') + '</b> ' + esc(R.why) + '</div>';
          const nx = el('button', 'eg-btn small', i + 1 < Gm.rounds.length ? 'Next round →' : 'See score'); nx.type = 'button';
          nx.style.marginTop = '10px'; nx.addEventListener('click', () => { i++; show(); }); fb.appendChild(nx); nx.focus();
        });
        ch.appendChild(b);
      });
      box.appendChild(ch); box.appendChild(fb);
    }
    box.appendChild(el('p', '', esc(Gm.intro)));
    const start = el('button', 'eg-btn', 'Start the game'); start.type = 'button';
    start.addEventListener('click', show); box.appendChild(start);
    if(S.game) box.appendChild(el('p', '', 'Your best so far: ' + S.game.best + ' / ' + Gm.rounds.length));
  });
}

/* ------------------------------------------------------------------ toolkit detours */
function openTool(t){
  const c = S.current;
  if(c && c.mod !== 'mod-math-tools') S.returnTo = {mod: c.mod, n: c.n, anchor: currentAnchor()};
  save();
  showLesson('mod-math-tools', t.lesson || 1);
  const target = document.getElementById(t.id);
  if(target) setTimeout(() => target.scrollIntoView({block: 'start'}), 60);
}

/* ------------------------------------------------------------------ gentle repair */
function attachGentleRepair(){
  const fallback = window.buildRemediationPanel;
  window.buildRemediationPanel = function(concept, onComplete, context){
    context = context || {};
    const step = context.step || context.node;
    if(!(context.kind === 'toy' && step && step.closest)) return fallback ? fallback.apply(this, arguments) : null;
    const id = step.dataset.toyId;
    const prev = (typeof gameState !== 'undefined' && gameState.toyProblems && gameState.toyProblems[id]) ? (gameState.toyProblems[id].attempts || 0) : 0;
    const isRestore = !(context.wrongControl && context.wrongControl.nodeType === 1);
    const attempt = Math.max(1, prev + (isRestore ? 0 : 1));
    let repair = {};
    try{ repair = JSON.parse((step.closest('.toy-ladder') || {dataset:{}}).dataset.v8Repair || '{}'); }catch(e){ repair = {}; }
    const trap = step.dataset.v10Trap || repair.trap || '';
    const rule = step.dataset.v10Rule || repair.reason || '';
    const idea = step.dataset.v10Idea || repair.idea || '';
    const example = step.dataset.v10Example || repair.example || '';
    const fb = step.querySelector('.toy-feedback');
    const explanation = fb ? (fb.dataset.explanation || '') : '';
    let correctHtml = '';
    if(step.dataset.answer != null) correctHtml = esc(step.dataset.answer);
    else{ const o = [...step.querySelectorAll('.toy-option')].find(x => Number(x.dataset.index) === Number(step.dataset.correct)); correctHtml = o ? o.innerHTML : ''; }
    const p = el('div', 'remediation-panel shown eg-hint');
    let kicker, body, label;
    if(attempt <= 1){
      kicker = 'Not quite · here’s a hint';
      body = esc(rule || idea || trap || 'Re-read the question: what exactly is it asking for?');
      label = 'Try again';
    }else if(attempt === 2){
      kicker = 'Another way to see it';
      body = esc(example || trap || idea || explanation) + (example && trap ? '<br><span style="opacity:.85">' + esc(trap) + '</span>' : '');
      label = 'Try again';
    }else{
      p.classList.add('reveal');
      kicker = 'Here’s the answer';
      body = '<b>' + correctHtml + '</b>' + (explanation ? '<br>' + esc(explanation) : '') + '<br><span style="opacity:.85">Select it to move on. This question will come back for review tomorrow.</span>';
      label = 'Got it';
    }
    p.innerHTML = '<div class="h-kicker">' + kicker + '</div><div class="h-body">' + body + '</div><div class="h-actions"></div>';
    const btn = el('button', 'eg-btn small', label); btn.type = 'button';
    btn.addEventListener('click', () => {
      if(typeof onComplete === 'function') onComplete();
      if(fb){ fb.className = 'toy-feedback'; fb.innerHTML = ''; }
      p.remove();
      const first = step.querySelector('.toy-option:not(:disabled), .toy-input:not(:disabled)'); if(first) first.focus();
    });
    p.querySelector('.h-actions').appendChild(btn);
    if(fb){ fb.className = 'toy-feedback'; fb.innerHTML = ''; }
    setTimeout(() => { if(fb && /Repair still required|not yet secure/i.test(fb.textContent)){ fb.className = 'toy-feedback'; fb.innerHTML = ''; } }, 0);
    mathIn(p);
    return p;
  };
}

/* ------------------------------------------------------------------ skills headline */
function patchSkillsHeadline(){
  const orig = window.updateGameHUD;
  if(typeof orig !== 'function') return;
  window.updateGameHUD = function(){
    const r = orig.apply(this, arguments);
    try{
      const st = typeof masteryStats === 'function' ? masteryStats() : null;
      if(st && st.assessed < 3){
        const label = st.assessed ? 'Building · ' + st.assessed + ' skill' + (st.assessed === 1 ? '' : 's') + ' started' : 'Not started yet';
        ['masteryValue', 'dashboardCourseMastery'].forEach(id => { const e = document.getElementById(id); if(e) e.textContent = label; });
      }
    }catch(e){ console.error(e); }
    return r;
  };
}

/* ------------------------------------------------------------------ routing */
let suppressWrap = false;
let origShowModule = null;
function isHome(){ const h = document.getElementById('mod-welcome'); return h && h.classList.contains('active'); }
function setHash(h){ try{ history.replaceState(null, '', h); }catch(e){ /* file:// in some browsers */ } }
// An inline formula wider than its line (long sums on a phone) scrolls in place
// instead of widening the whole page. Re-checked whenever the lesson changes size:
// maths typesetting, revealed answers, opened folds and window resizes all do that.
function blockAncestor(el){
  for(let a = el.parentElement; a; a = a.parentElement){
    if(getComputedStyle(a).display !== 'inline') return a;
  }
  return null;
}
function fitWideMath(scope){
  if(!scope) return;
  scope.querySelectorAll('.katex').forEach(k => {
    if(k.classList.contains('eg-wide-math') || k.closest('.katex-display') || !k.offsetParent) return;
    const host = blockAncestor(k); if(!host) return;
    const hr = host.getBoundingClientRect(), kr = k.getBoundingClientRect();
    const cs = getComputedStyle(host);
    const right = hr.right - parseFloat(cs.paddingRight || 0) - parseFloat(cs.borderRightWidth || 0);
    if(!(kr.width > 0 && kr.right > right + 1)) return;
    k.classList.add('eg-wide-math');
    // A formula only a little too wide is shrunk to fit; a much wider one keeps its
    // size and scrolls sideways.
    const have = k.clientWidth, need = k.scrollWidth;
    if(need > have && have / need >= 0.72){
      k.style.fontSize = (parseFloat(getComputedStyle(k).fontSize) * have / need * 0.98).toFixed(2) + 'px';
    }
  });
}
let wideMathRO = null, wideMathQueued = false;
function watchWideMath(art){
  if(typeof ResizeObserver !== 'function'){ fitWideMath(art); return; }
  if(!wideMathRO){
    wideMathRO = new ResizeObserver(entries => {
      if(wideMathQueued) return;
      wideMathQueued = true;
      const targets = entries.map(e => e.target);
      requestAnimationFrame(() => { wideMathQueued = false; targets.forEach(fitWideMath); });
    });
  }
  wideMathRO.disconnect();
  wideMathRO.observe(art);
  wideMathLesson = art;
  requestAnimationFrame(() => fitWideMath(art));
}
// Web fonts change formula widths without changing the lesson's size.
let wideMathLesson = null;
if(document.fonts && typeof document.fonts.addEventListener === 'function'){
  document.fonts.addEventListener('loadingdone', () => { if(wideMathLesson && !wideMathLesson.hidden) fitWideMath(wideMathLesson); });
}
window.addEventListener('resize', () => { if(wideMathLesson && !wideMathLesson.hidden) requestAnimationFrame(() => fitWideMath(wideMathLesson)); });

function showLesson(modId, n, opts){
  opts = opts || {};
  const mod = MOD[modId]; if(!mod) return;
  n = Math.min(Math.max(1, Number(n) || 1), mod.lessons.length);
  const section = document.getElementById(modId);
  if(!section.classList.contains('active')){
    suppressWrap = true;
    try{ origShowModule(modId); } finally { suppressWrap = false; }
  }else{
    const sb = document.getElementById('sidebar'); if(sb) sb.classList.remove('open');
  }
  section.querySelectorAll(':scope > .lesson').forEach(a => { a.hidden = true; });
  const art = lessonEl(modId, n); art.hidden = false;
  placeDemo(art);
  // Typeset this lesson's maths the first time it is shown (see renderModuleMath in the runtime).
  if(art.dataset.mathRenderedV33 !== 'true' && typeof window.renderMathInElement === 'function' && typeof window.renderLessonMath === 'function'){
    window.renderLessonMath(section);
  }
  watchWideMath(art);
  renderLessonChrome(mod, n);
  renderMissionSlots(art); renderMissionSolves(art); decoratePlayPanels(art); renderGames(art);
  mathIn(art.querySelector('.lesson-head'));
  S.current = {mod: modId, n}; S.last[modId] = n; save();
  xpAtOpen = legacyXP();
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.target === modId));
  renderNavLessons(); renderStats();
  setHash('#' + modId + '/' + n);
  window.scrollTo(0, 0);
  requestAnimationFrame(() => { redraw(); setTimeout(redraw, 120); });
  if(opts.anchor != null) restoreAnchor(art, opts.anchor);
  return art;
}
function goHome(){ window.showModule('mod-welcome'); }
function currentAnchor(){
  const art = S.current && lessonEl(S.current.mod, S.current.n);
  if(!art || art.hidden) return null;
  const kids = [...art.querySelector('.lesson-body').children];
  const i = kids.findIndex(k => k.getBoundingClientRect().bottom > 90);
  return i < 0 ? null : i;
}
function restoreAnchor(art, i){
  const go = () => { const k = art.querySelector('.lesson-body').children[i]; if(k) k.scrollIntoView({block: 'start'}); };
  setTimeout(go, 80); setTimeout(go, 450);
}
let scrollTimer = null;
window.addEventListener('scroll', () => {
  if(scrollTimer) return;            // throttle, so long smooth scrolls still get saved
  scrollTimer = setTimeout(() => {
    scrollTimer = null;
    if(!S.current) return;
    const a = currentAnchor();
    if(a != null){ S.scroll[lid(S.current.mod, S.current.n)] = a; save(); }
  }, 400);
}, {passive: true});

function wrapShowModule(){
  origShowModule = window.showModule;
  window.showModule = function(id){
    if(MOD[id] && !suppressWrap){
      const n = S.last[id] || firstUndone(MOD[id]);
      return showLesson(id, n);
    }
    const r = origShowModule.apply(this, arguments);
    if(!suppressWrap){
      if(id === 'mod-welcome'){ renderHome(); setHash('#home'); }
      if(id === 'mod-skills') setHash('#skills');
      renderNavLessons();
    }
    return r;
  };
}

function routeFromHash(){
  const h = decodeURIComponent((location.hash || '').slice(1));
  const m = h.match(/^(mod-[a-z0-9-]+)\/(\d+)$/);
  if(m && MOD[m[1]]){ showLesson(m[1], Number(m[2])); return true; }
  if(h === 'skills'){ window.showModule('mod-skills'); return true; }
  return false;
}

/* ------------------------------------------------------------------ home */
function renderHome(){
  const cont = document.getElementById('homeContinue'); if(!cont) return;
  const t = resumeTarget();
  cont.innerHTML = '';
  if(t){
    const m = MOD[t.mod], L = m.lessons[t.n - 1];
    const started = Object.keys(S.done).length > 0 || S.current;
    const card = el('div', 'continue-card',
      '<div><div class="cc-kicker">' + (started ? 'Continue where you left off' : 'Start here') + '</div>' +
      '<div class="cc-title">' + m.badge + ' ' + esc(m.label) + ': ' + esc(L.title) + '</div>' +
      '<div class="cc-meta">Lesson ' + t.n + ' of ' + m.lessons.length + ' · about ' + L.minutes + ' min</div></div>');
    const b = el('button', 'eg-btn', started ? 'Continue →' : 'Start lesson 1 →'); b.type = 'button'; b.id = 'continueBtn';
    b.addEventListener('click', () => {
      const anchor = S.current && S.current.mod === t.mod && S.current.n === t.n ? S.scroll[lid(t.mod, t.n)] : null;
      showLesson(t.mod, t.n, {anchor});
    });
    card.appendChild(b); cont.appendChild(card);
  }else{
    cont.appendChild(el('div', 'continue-card', '<div><div class="cc-kicker">Core path complete</div><div class="cc-title">' + IC('cap') + ' Every core lesson is done</div><div class="cc-meta">Keep your streak with reviews and the daily puzzle, or explore the Going deeper lessons.</div></div>'));
  }
  const s = streak();
  const st = document.getElementById('homeStreak');
  const week = []; const d = new Date(); d.setDate(d.getDate() - 6);
  for(let i = 0; i < 7; i++){ const k = dateKey(d); week.push('<span class="' + (S.days.includes(k) ? 'on' : '') + (i === 6 ? ' today' : '') + '" title="' + k + '">' + 'SMTWTFS'[d.getDay()] + '</span>'); d.setDate(d.getDate() + 1); }
  st.innerHTML = '<div class="tc-kicker">Streak</div><div class="tc-big">' + IC('flame') + ' ' + s.count + ' day' + (s.count === 1 ? '' : 's') + '</div><div class="week-dots">' + week.join('') + '</div>' +
    '<p>' + (s.today ? 'You have practised today. ✓' : s.count ? 'Do one lesson, review or puzzle today to keep it going.' : 'Any lesson, review or the daily puzzle starts your streak.') + '</p>';
  const due = dueReviews().length, pending = upcomingReviews();
  const rv = document.getElementById('homeReviews');
  rv.innerHTML = '<div class="tc-kicker">Reviews</div><div class="tc-big">' + IC('review') + ' ' + due + '</div><p>' +
    (due ? 'Question' + (due === 1 ? '' : 's') + ' ready to revisit. A few minutes now makes them stick.' : pending ? pending + ' card' + (pending === 1 ? ' is' : 's are') + ' scheduled for later. Nothing due right now.' : 'Missed questions come back here a day later, so you can win them back.') + '</p>';
  const rb = el('button', 'eg-btn small' + (due ? '' : ' ghost'), due ? 'Start review →' : 'Nothing due'); rb.type = 'button'; rb.disabled = !due;
  rb.addEventListener('click', startReview); rv.appendChild(rb);
  renderPuzzleCard(document.getElementById('homePuzzle'));
  const pl = document.getElementById('homePlacement'); pl.innerHTML = '';
  if(!S.placement && Object.keys(S.done).length === 0){
    const c = el('div', 'placement-card', '<p><b>Already comfortable with the basics?</b> A 2-minute check can let you skip straight to the distributions.</p>');
    const b = el('button', 'eg-btn ghost', 'Take the placement check'); b.type = 'button'; b.addEventListener('click', startPlacement);
    c.appendChild(b); pl.appendChild(c);
  }
  const path = document.getElementById('homePath'); path.innerHTML = '';
  let group = null;
  MODS.forEach(m => {
    if(m.group !== group){ group = m.group; path.appendChild(el('div', 'path-group', esc(group))); }
    const p = modProgress(m); const core = coreLessons(m);
    const left = core.filter(l => !isDone(l.id)).reduce((a, l) => a + l.minutes, 0);
    const placed = core.length && core.every(l => S.placed[l.id]);
    const meta = m.kind === 'core' ? (p.done + ' / ' + p.total + (core.length < m.lessons.length ? ' core lessons' : ' lessons') + (left ? ' · ~' + left + ' min left' : '')) : (m.lessons.length > 1 ? m.lessons.length + ' topics' : 'Reference');
    const card = el('button', 'path-card' + (m.kind === 'core' && modComplete(m) ? ' complete' : '') + (placed ? ' placed' : ''),
      '<div class="pc-top"><span class="pc-badge">' + m.badge + '</span><span class="pc-title">' + esc(m.label) + '</span></div>' +
      '<div class="pc-meta">' + meta + '</div>' + (m.kind === 'core' ? '<div class="pc-bar"><i style="width:' + p.pct + '%"></i></div>' : ''));
    card.type = 'button';
    card.addEventListener('click', () => window.showModule(m.id));
    path.appendChild(card);
  });
  const shelf = document.getElementById('homeBadges'); shelf.innerHTML = '';
  CORE_MODS.forEach(m => {
    const earned = Boolean(S.badges[m.id]);
    shelf.appendChild(el('div', 'badge' + (earned ? ' earned' : ''), '<div class="b-icon">' + m.badge + '</div>' + esc(m.label)));
  });
  renderStats();
}

/* ------------------------------------------------------------------ demos in place */
// Each module has one live demo (its play-first panel), introduced in lesson 1. A later
// lesson that uses the same demo has a pointer where the demo used to be. Instead of
// sending the learner back to lesson 1, the demo itself moves into whichever of those
// lessons is on screen, keeping its state, and returns home when lesson 1 is shown.
// The same element is moved, not copied, so its ids and event handlers keep working.
const demoHome = new Map();   // panel -> hidden placeholder marking its place in lesson 1
function placeDemo(art){
  const section = art.closest('.module'); if(!section) return;
  const panel = section.querySelector('.chart-panel.play-first'); if(!panel) return;
  if(!demoHome.has(panel)){
    const ph = document.createElement('span'); ph.className = 'demo-home'; ph.hidden = true;
    panel.before(ph); demoHome.set(panel, ph);
  }
  const home = demoHome.get(panel);
  const pointer = art.querySelector('.moved-widget');
  let moved = false;
  if(pointer && !art.contains(panel)){
    if(!pointer.classList.contains('hosting')){
      pointer.classList.add('hosting');
      pointer.innerHTML = IC('play') + '<span>' + esc(pointer.textContent.trim()) + '</span>';
    }
    pointer.after(panel); panel.classList.add('demo-visiting'); moved = true;
  }else if(!pointer && art.contains(home) && !art.contains(panel)){
    home.after(panel); panel.classList.remove('demo-visiting'); moved = true;
  }
  if(moved){ mathIn(panel); requestAnimationFrame(redraw); }
}

/* ------------------------------------------------------------------ start */
async function start(){
  await load();
  wrapShowModule();
  attachGentleRepair();
  patchSkillsHeadline();
  if(typeof window.updateGameHUD === 'function') window.updateGameHUD();
  if(!routeFromHash()){ renderHome(); setHash('#home'); }
  renderStats();
  window.addEventListener('hashchange', routeFromHash);
  document.documentElement.dataset.engageReady = 'true';
}
document.addEventListener('guide:ready', () => { start().catch(err => console.error('Engagement layer failed to start:', err)); }, {once: true});

// Exposed for the automated tests and for debugging in the console.
window.__guide = {state: () => S, showLesson, startReview, startPlacement, finishLesson: (m, n) => finishLesson(MOD[m], n), saveNow};
})();
