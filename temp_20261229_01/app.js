'use strict';

/* =========================================================
   基础配置与工具
   ========================================================= */
const TOTAL_Q = 24;
const PAGE_TOTAL = 3;
const STORAGE_KEYS = { answers: 'muse_answers_v1', paid: 'muse_paid_v1', history: 'muse_history_v1' };

// ===== 超库（Supabase）配置与保存 =====
const SUPABASE_URL = 'https://iytqkgdledhdcjjcydcq.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_b2C0t4tdpRiRxnjilmRKEw_6AoVfLWP';

async function saveCloudResult(report) {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/results`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        style: report.primary.map(id => (STYLES[id] ? STYLES[id].fullName : id)).join(' / '),
        answers: {
          signature: report.signature,
          scores: report.scores,
          tied: report.tied
        },
        order_no: null,
        source: 'xiaohongshu'
      })
    });
    if (!res.ok) console.warn('超库保存失败：', await res.text());
  } catch (err) {
    console.warn('超库保存失败：', err);
  }
}

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const pad2 = n => String(n).padStart(2, '0');

const state = {
  view: 'test',
  page: 1,
  answers: {},
  report: null,
  ticketNo: null,
  viewingHistoryId: null,
  history: [],
  unlocking: false,
  finishing: false,
  lastFocus: null,
  imagePreviewUrl: null,
  toastTimer: null
};
const paidCache = new Set();

function readStore(store, key, fallback) {
  try {
    const raw = store.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    return fallback;
  }
}
function writeStore(store, key, value) {
  try { store.setItem(key, JSON.stringify(value)); } catch (err) { /* 忽略隐私模式下的存储限制 */ }
}
function loadAnswers() {
  const saved = readStore(localStorage, STORAGE_KEYS.answers, {});
  const valid = {};
  if (!saved || typeof saved !== 'object') return valid;
  QUESTIONS.forEach(q => {
    if (q.options.some(o => o.key === saved[q.id])) valid[q.id] = saved[q.id];
  });
  return valid;
}
function persistAnswers() { writeStore(localStorage, STORAGE_KEYS.answers, state.answers); }
function isPaid(signature) {
  if (paidCache.has(signature)) return true;
  const list = readStore(sessionStorage, STORAGE_KEYS.paid, []);
  return Array.isArray(list) && list.includes(signature);
}
function savePaid(signature) {
  paidCache.add(signature);
  const list = readStore(sessionStorage, STORAGE_KEYS.paid, []);
  const next = Array.isArray(list) ? list : [];
  if (!next.includes(signature)) next.push(signature);
  writeStore(sessionStorage, STORAGE_KEYS.paid, next);
}

function showToast(message, duration = 2400) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('is-show');
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => el.classList.remove('is-show'), duration);
}

/* =========================================================
   构建题目与静态内容
   ========================================================= */
function calibrationHTML() {
  return `
    <div class="calibration-head" id="calibration">
      <span class="cal-badge">个人条件校准 · 权重较低，仅作辅助</span>
      <h3>最后 4 题，只用来微调风格适配</h3>
      <p>关于肤色、发色、五官与骨架线条，没有标准答案，也没有好坏之分。这里不评价身材，也不设任何外貌门槛，选最接近你的日常状态就好。</p>
    </div>`;
}

function buildQuestions() {
  const containers = {
    1: $('#questionsPage1'),
    2: $('#questionsPage2'),
    3: $('#questionsPage3')
  };
  QUESTIONS.forEach(q => {
    if (q.id === 21) containers[3].insertAdjacentHTML('beforeend', calibrationHTML());
    const article = document.createElement('article');
    article.className = 'question';
    article.id = `q${q.id}`;
    article.dataset.q = q.id;
    article.innerHTML = `
      <div class="q-head">
        <span class="q-num">${pad2(q.id)}</span>
        <h3 class="q-title">${q.title}</h3>
        ${q.calibration ? '<span class="q-tag">校准题 · 权重 0.5</span>' : ''}
      </div>
      <div class="options" role="radiogroup" aria-label="第 ${q.id} 题：${q.title}">
        ${q.options.map(o => `
          <button type="button" class="option" data-q="${q.id}" data-opt="${o.key}" role="radio" aria-checked="false">
            <span class="opt-key">${o.key}</span>
            <span class="opt-text">${o.text}</span>
            <span class="opt-check" aria-hidden="true"><svg class="icon"><use href="#icon-check"></use></svg></span>
          </button>`).join('')}
      </div>`;
    containers[q.page].appendChild(article);
  });
}

function renderLockedTags() {
  $('#lockedStyleTags').innerHTML = STYLE_ORDER.map(id => {
    const s = STYLES[id];
    return `<span class="lp-tag"><i style="--dot:${s.theme.accent}"></i>${s.fullName}</span>`;
  }).join('');
}

/* =========================================================
   计分与结果计算
   ========================================================= */
function calculateReport(answers = state.answers) {
  const scores = {};
  STYLE_ORDER.forEach(id => { scores[id] = 0; });
  QUESTIONS.forEach(q => {
    const key = answers[q.id];
    const opt = q.options.find(o => o.key === key);
    if (!opt) return;
    Object.keys(opt.scores).forEach(id => { scores[id] += opt.scores[id]; });
  });
  const max = Math.max(...STYLE_ORDER.map(id => scores[id]));
  const ranked = STYLE_ORDER
    .map((id, idx) => ({ id, score: scores[id], idx }))
    .sort((a, b) => b.score - a.score || a.idx - b.idx);
  const tied = ranked.filter(r => r.score === max).map(r => r.id);
  const primary = tied.slice(0, 2);
  const extra = tied.slice(2);
  const signature = QUESTIONS.map(q => answers[q.id] || '-').join('');
  return { scores, max, ranked, tied, primary, extra, isDual: tied.length >= 2, signature };
}

function answersFromSignature(signature) {
  const answers = {};
  QUESTIONS.forEach((q, idx) => {
    const key = signature[idx];
    if (q.options.some(o => o.key === key)) answers[q.id] = key;
  });
  return answers;
}

function reportFromSignature(signature) {
  return calculateReport(answersFromSignature(signature));
}

/* =========================================================
   进度与翻页
   ========================================================= */
function firstIncompletePage() {
  for (let page = 1; page <= PAGE_TOTAL; page++) {
    if (QUESTIONS.some(q => q.page === page && !state.answers[q.id])) return page;
  }
  return PAGE_TOTAL;
}

function updateProgress() {
  const total = Object.keys(state.answers).length;
  const overallPct = Math.round(total / TOTAL_Q * 100);
  $('#topProgressFill').style.width = overallPct + '%';
  $('#topProgressBar').setAttribute('aria-valuenow', total);
  $('#topProgressText').textContent = `已完成 ${total} / ${TOTAL_Q} 题`;
  $('#topPageCount').textContent = `${pad2(state.page)} / ${pad2(PAGE_TOTAL)}`;
  $('#topLineFill').style.width = overallPct + '%';

  const qs = QUESTIONS.filter(q => q.page === state.page);
  const done = qs.filter(q => state.answers[q.id]).length;
  const remain = qs.length - done;
  $('#dockPage').innerHTML = `第 <b>${state.page}</b> / ${PAGE_TOTAL} 页`;
  $('#dockDetail').innerHTML = `本页已选 <b>${done}</b> / ${qs.length} 题`;
  $('#dockTotal').textContent = `总进度 ${total} / ${TOTAL_Q}`;
  $('#dockBarFill').style.width = Math.round(done / qs.length * 100) + '%';
  $('#btnPrev').hidden = state.page === 1;

  const labels = { 1: '下一组', 2: '下一组', 3: '完成测试' };
  $('#btnNextLabel').textContent = labels[state.page];
  const nextBtn = $('#btnNext');
  nextBtn.classList.toggle('is-locked', remain > 0);
  nextBtn.setAttribute('aria-label', remain > 0
    ? `${labels[state.page]}，本页还差 ${remain} 题`
    : (state.page === 3 ? '完成测试并生成报告' : '下一组'));
}

function showView(view, options = {}) {
  state.view = view;
  const isTest = view === 'test';
  document.body.classList.toggle('mode-test', isTest);
  $('#viewTest').hidden = view !== 'test';
  $('#viewPaywall').hidden = view !== 'paywall';
  $('#viewResult').hidden = view !== 'result';
  $('#testDock').hidden = !isTest;
  $('#topProgress').hidden = !isTest;
  $('#topStatus').hidden = isTest;
  $('#siteFooter').hidden = isTest;

  if (view === 'paywall') {
    $('#statusText').textContent = '报告已生成 · 待解锁';
    $('#topLineFill').style.width = '100%';
    document.title = '完整报告待解锁 · 小众穿搭气质适配深度测试';
  } else if (view === 'result') {
    $('#statusText').textContent = state.viewingHistoryId ? '历史结果 · 已解锁' : '已解锁 · 专属档案';
    $('#topLineFill').style.width = '100%';
    document.title = state.viewingHistoryId ? '历史结果 · 小众穿搭气质适配深度测试' : '我的气质档案 · 小众穿搭气质适配深度测试';
  } else {
    document.title = '小众穿搭气质适配深度测试 · MUSE FILES';
    updateProgress();
  }
  if (options.scroll !== false) window.scrollTo({ top: 0, behavior: 'auto' });
}

function goToPage(page, options = {}) {
  state.page = Math.min(PAGE_TOTAL, Math.max(1, page));
  $$('.test-page').forEach(el => { el.hidden = Number(el.dataset.page) !== state.page; });
  updateProgress();
  if (options.scroll !== false) window.scrollTo({ top: 0, behavior: 'auto' });
}

function validatePage(page) {
  const qs = QUESTIONS.filter(q => q.page === page);
  qs.forEach(q => $(`#q${q.id}`).classList.remove('is-missing'));
  const missing = qs.filter(q => !state.answers[q.id]);
  if (!missing.length) return true;
  missing.forEach(q => $(`#q${q.id}`).classList.add('is-missing'));
  const target = $(`#q${missing[0].id}`);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  showToast(`还有 ${missing.length} 题没选，选完就可以继续啦`);
  return false;
}

function selectOption(qid, key) {
  state.answers[qid] = key;
  persistAnswers();
  $$(`.option[data-q="${qid}"]`).forEach(btn => {
    const on = btn.dataset.opt === key;
    btn.classList.toggle('is-selected', on);
    btn.setAttribute('aria-checked', on ? 'true' : 'false');
  });
  $(`#q${qid}`).classList.remove('is-missing');
  updateProgress();
}

function handleNext() {
  if (state.finishing) return;
  if (!validatePage(state.page)) return;
  if (state.page < PAGE_TOTAL) {
    goToPage(state.page + 1);
  } else {
    finishTest();
  }
}

function finishTest() {
  if (state.finishing) return;
  state.finishing = true;
  const btn = $('#btnNext');
  const label = $('#btnNextLabel');
  btn.classList.add('is-loading');
  btn.setAttribute('aria-busy', 'true');
  label.textContent = '正在生成气质档案…';
  setTimeout(() => {
    state.finishing = false;
    btn.classList.remove('is-loading');
    btn.removeAttribute('aria-busy');
    const report = calculateReport();
    state.report = report;
    if (isPaid(report.signature)) {
      showResult();
    } else {
      showView('paywall');
    }
  }, 760);
}

/* =========================================================
   解锁与历史结果
   ========================================================= */
// 测试通过小红书购物车售卖，成交后回到本页点击解锁。
// 当前不做订单校验；如需一单一码或订单校验，可在 handleUnlockClick() 中接入服务端验证后再调用 completeUnlock()。
function handleUnlockClick() {
  if (state.unlocking) return;
  state.unlocking = true;
  const btn = $('#btnUnlock');
  const label = $('#unlockBtnLabel');
  const original = label.textContent;
  btn.disabled = true;
  btn.classList.add('is-loading');
  btn.setAttribute('aria-busy', 'true');
  label.textContent = '正在打开你的气质档案…';
  setTimeout(() => {
    state.unlocking = false;
    btn.disabled = false;
    btn.classList.remove('is-loading');
    btn.removeAttribute('aria-busy');
    label.textContent = original;
    completeUnlock();
  }, 480);
}

function completeUnlock() {
  const report = state.report || calculateReport();
  state.report = report;
  savePaid(report.signature);
  saveCloudResult(report);
  state.ticketNo = null;
  showResult(report);
  showToast('解锁成功，你的专属气质档案已打开');
}

function formatDateTime(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function loadHistory() {
  const raw = readStore(localStorage, STORAGE_KEYS.history, []);
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(e => e && typeof e.signature === 'string' && e.signature.length === TOTAL_Q && e.ticketNo && e.createdAt)
    .map(e => ({
      id: typeof e.id === 'string' && e.id ? e.id : 'hist-' + e.createdAt,
      signature: e.signature,
      primary: Array.isArray(e.primary) ? e.primary.filter(id => STYLES[id]).slice(0, 2) : [],
      tied: Array.isArray(e.tied) ? e.tied.filter(id => STYLES[id]) : [],
      ticketNo: e.ticketNo,
      createdAt: Number(e.createdAt) || Date.now()
    }))
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 30);
}

function saveHistory(report, ticketNo) {
  const idx = state.history.findIndex(e => e.signature === report.signature);
  const prev = idx >= 0 ? state.history[idx] : null;
  if (prev) state.history.splice(idx, 1);
  state.history.unshift({
    id: prev ? prev.id : 'hist-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    signature: report.signature,
    primary: report.primary.slice(),
    tied: report.tied.slice(),
    ticketNo,
    createdAt: prev ? prev.createdAt : Date.now()
  });
  if (state.history.length > 30) state.history.length = 30;
  writeStore(localStorage, STORAGE_KEYS.history, state.history);
  updateHistoryUI();
}

function updateHistoryUI() {
  const count = state.history.length;
  const label = count ? `查看历史结果（${count}）` : '查看历史结果';
  ['#heroHistoryLabel', '#paywallHistoryLabel', '#resultHistoryLabel'].forEach(sel => {
    const el = $(sel);
    if (el) el.textContent = label;
  });
}

function buildHistoryItem(entry) {
  const primary = (entry.primary.length ? entry.primary : entry.tied).slice(0, 2);
  const styles = primary.map(id => STYLES[id]).filter(Boolean);
  if (!styles.length) return '';
  const isDual = entry.tied.length >= 2;
  const names = styles.map(s => s.fullName).join(' × ');
  const tagline = isDual ? '双风格同频 · 两种气质都是你的答案' : styles[0].tagline;
  const accent = styles[0].theme.accent;
  const accent2 = styles[1] ? styles[1].theme.accent : styles[0].theme.soft;
  return `
    <button class="history-item" type="button" data-history-id="${entry.id}" style="--h-accent:${accent};--h-accent-2:${accent2}">
      <span class="history-swatch" aria-hidden="true"><i></i><i></i></span>
      <span class="history-copy">
        <span class="history-meta"><span class="history-ticket">${entry.ticketNo}</span><span>${formatDateTime(entry.createdAt)}</span></span>
        <strong class="history-name">${names}</strong>
        <span class="history-tagline">${tagline}</span>
      </span>
      <span class="history-arrow" aria-hidden="true"><svg class="icon"><use href="#icon-arrow-right"></use></svg></span>
    </button>`;
}

function renderHistory() {
  const list = $('#historyList');
  if (!state.history.length) {
    list.innerHTML = `
      <div class="history-empty">
        <span class="history-empty-icon" aria-hidden="true"><svg class="icon"><use href="#icon-history"></use></svg></span>
        <h4>还没有历史结果</h4>
        <p>完成测试并解锁后，结果会自动保存在这里，之后可以随时回来翻看。</p>
        <button class="btn btn-dark" id="btnHistoryEmptyClose" type="button">继续当前进度</button>
      </div>`;
    return;
  }
  list.innerHTML = state.history.map(buildHistoryItem).join('');
}

function openHistory() {
  const modal = $('#historyModal');
  if (!modal.hidden) return;
  state.lastFocus = document.activeElement;
  renderHistory();
  modal.hidden = false;
  document.body.classList.add('modal-open');
  setTimeout(() => { $('#btnCloseHistory').focus({ preventScroll: true }); }, 30);
}

function closeHistory(skipFocus = false) {
  const modal = $('#historyModal');
  if (modal.hidden) return;
  modal.hidden = true;
  document.body.classList.remove('modal-open');
  if (!skipFocus && state.lastFocus && typeof state.lastFocus.focus === 'function') {
    state.lastFocus.focus({ preventScroll: true });
  }
  state.lastFocus = null;
}

function showHistoryEntry(id) {
  const entry = state.history.find(e => e.id === id);
  if (!entry) return;
  const report = reportFromSignature(entry.signature);
  if (!report || report.max <= 0) {
    showToast('这条历史结果暂时无法打开，请重新测试一次');
    return;
  }
  state.report = report;
  state.ticketNo = entry.ticketNo;
  closeHistory(true);
  renderResult(report, { ticketNo: entry.ticketNo, historyEntry: entry });
  showView('result');
}

function returnToCurrent() {
  const count = Object.keys(state.answers).length;
  state.viewingHistoryId = null;
  state.ticketNo = null;
  if (count === TOTAL_Q) {
    const live = calculateReport();
    state.report = live;
    if (isPaid(live.signature)) {
      showResult(live);
    } else {
      showView('paywall');
    }
    return;
  }
  state.report = null;
  showView('test', { scroll: false });
  goToPage(firstIncompletePage(), { scroll: false });
  window.scrollTo({ top: 0, behavior: 'auto' });
}

/* =========================================================
   结果页渲染
   ========================================================= */
function showResult(report) {
  const live = report || state.report || calculateReport();
  state.report = live;
  state.viewingHistoryId = null;
  const ticketNo = state.ticketNo || makeTicketNo(live.signature);
  state.ticketNo = ticketNo;
  if (isPaid(live.signature)) saveHistory(live, ticketNo);
  renderResult(live, { ticketNo });
  showView('result');
}

function makeTicketNo(signature) {
  const now = new Date();
  const ymd = `${String(now.getFullYear()).slice(2)}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}`;
  let hash = 0;
  for (const ch of signature) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return `NO. ${ymd}-${String(hash % 9000 + 1000)}`;
}

function buildDualBanner(report) {
  if (!report.isDual) return '';
  const tiedNames = report.tied.map(id => `「${STYLES[id].fullName}」`);
  const primaryNames = report.primary.map(id => STYLES[id].fullName);
  const two = report.tied.length === 2;
  const title = two ? '你的气质，同时命中两种风格' : '你的气质，不止一种可能';
  const text = two
    ? `${tiedNames[0]}与${tiedNames[1]}同分命中，不必二选一。下面两张结果卡，都是你的专属答案。`
    : `${tiedNames.join('、')}同分命中。先为你展开「${primaryNames[0]}」与「${primaryNames[1]}」两张完整结果卡，其余同频风格同样值得尝试。`;
  const chips = report.tied.map(id => `<span class="dual-chip"><i style="--dot:${STYLES[id].theme.accent}"></i>${STYLES[id].fullName}</span>`).join('');
  return `
    <div class="dual-banner" role="note">
      <span class="dual-icon" aria-hidden="true"><svg class="icon"><use href="#icon-sparkle"></use></svg></span>
      <div class="dual-copy">
        <span class="dual-eyebrow">双适配彩蛋 · DOUBLE MATCH</span>
        <h3>${title}</h3>
        <p>${text}</p>
        <div class="dual-chips">${chips}</div>
      </div>
    </div>`;
}

function buildSpectrum(report) {
  const multi = report.tied.length > 1;
  return report.ranked.map(item => {
    const style = STYLES[item.id];
    const isTop = item.score === report.max;
    const width = isTop ? 100 : Math.max(10, Math.round(item.score / report.max * 100));
    const tag = isTop ? (multi ? '同频主风格' : '主风格') : '辅助倾向';
    return `
      <div class="spec-row${isTop ? ' is-top' : ''}" aria-label="${style.fullName}：${tag}">
        <span class="spec-name">${style.fullName}</span>
        <div class="spec-track"><span style="width:${width}%;--sc:${style.theme.accent}"></span></div>
        <span class="spec-tag">${tag}</span>
      </div>`;
  }).join('');
}

function buildResultCard(id, report) {
  const s = STYLES[id];
  const t = s.theme;
  const styleAttr = `--rc-bg:${t.bg};--rc-ink:${t.ink};--rc-accent:${t.accent};--rc-soft:${t.soft};--rc-muted:${t.muted};--rc-line:${t.line}`;
  const itemsHTML = s.items.map((item, i) => `
    <div class="rc-item">
      <span class="rc-item-no">${pad2(i + 1)}</span>
      <div class="rc-item-copy">
        <span class="rc-item-name">${item.name}</span>
        <span class="rc-item-note">${item.note}</span>
      </div>
    </div>`).join('');
  const colorsHTML = s.colors.map(c => `
    <div class="rc-color">
      <div class="rc-color-chip" style="--c:${c.hex}"></div>
      <span class="rc-color-name">${c.name}</span>
      <span class="rc-color-hex">${c.hex}</span>
    </div>`).join('');
  const avoidHTML = s.avoid.map(a => `
    <li>
      <span class="rc-avoid-x" aria-hidden="true">×</span>
      <span class="rc-avoid-copy"><strong>${a.title}</strong> <span>—— ${a.note}</span></span>
    </li>`).join('');
  const mixesHTML = s.mixes.map(m => `
    <div class="rc-mix">
      <div class="rc-mix-scene">
        <strong>${m.scene}</strong>
        <span>${m.en}</span>
      </div>
      <div class="rc-mix-copy">
        <p class="rc-mix-formula">${m.formula}</p>
        <p class="rc-mix-tip">${m.tip}</p>
      </div>
    </div>`).join('');
  const keywordsHTML = s.keywords.map(k => `<span class="rc-keyword">#${k}</span>`).join('');
  const swatchStrip = s.colors.map(c => `<i style="--c:${c.hex}"></i>`).join('');
  const refs = s.references || [];
  const refsHTML = refs.map((r, i) => `
    <div class="rc-ref">
      <div class="rc-ref-top"><span class="rc-ref-no">${pad2(i + 1)}</span><span class="rc-ref-role">${r.role}</span></div>
      <strong class="rc-ref-name">${r.name}</strong>
      <p class="rc-ref-note">${r.note}</p>
    </div>`).join('');

  return `
    <div class="card-shell" data-card="${id}">
      <article class="result-card" style="${styleAttr}" aria-label="${s.fullName}结果卡片">
        <header class="rc-cover">
          <div class="rc-topline"><span>STYLE ARCHIVE · ${pad2(s.order)} / 08</span><span>小众穿搭气质适配档案</span></div>
          <div class="rc-cover-main">
            <div class="rc-title-block">
              <span class="rc-kicker">YOUR STYLE IS</span>
              <h3 class="rc-name"><span class="rc-name-cn">${s.cn}</span><span class="rc-name-en">${s.en}</span></h3>
              <p class="rc-tagline">${s.tagline}</p>
              <div class="rc-keywords">${keywordsHTML}</div>
            </div>
            <div class="rc-motif" aria-hidden="true">${MOTIFS[id]}</div>
          </div>
          <div class="rc-swatch-strip" aria-hidden="true">${swatchStrip}</div>
        </header>

        <div class="rc-body">
          <section class="rc-section">
            <div class="rc-section-head"><span class="rc-section-no">01</span><h4>气质深度解读</h4><span class="rc-section-en">TEMPERAMENT</span></div>
            <blockquote class="rc-quote">“${s.quote}”</blockquote>
            ${s.interpretation.map(p => `<p class="rc-text">${p}</p>`).join('')}
          </section>

          <section class="rc-section">
            <div class="rc-section-head"><span class="rc-section-no">02</span><h4>风格参考模板</h4><span class="rc-section-en">STYLE REFERENCES</span></div>
            <div class="rc-refs${refs.length === 1 ? ' is-single' : ''}">${refsHTML}</div>
            <p class="rc-ref-disclaimer">公众人物造型仅作风格灵感参考，不代表其本人测试结果。</p>
          </section>

          <section class="rc-section">
            <div class="rc-section-head"><span class="rc-section-no">03</span><h4>推荐单品清单</h4><span class="rc-section-en">WARDROBE ESSENTIALS</span></div>
            <div class="rc-items">${itemsHTML}</div>
          </section>

          <section class="rc-section">
            <div class="rc-section-head"><span class="rc-section-no">04</span><h4>配色参考</h4><span class="rc-section-en">COLOR PALETTE</span></div>
            <div class="rc-palette">${colorsHTML}</div>
            <p class="rc-formula"><strong>配色公式</strong>${s.formula}</p>
          </section>

          <section class="rc-section">
            <div class="rc-section-head"><span class="rc-section-no">05</span><h4>避雷清单</h4><span class="rc-section-en">AVOID THESE</span></div>
            <ul class="rc-avoid">${avoidHTML}</ul>
          </section>

          <section class="rc-section">
            <div class="rc-section-head"><span class="rc-section-no">06</span><h4>日常混搭思路</h4><span class="rc-section-en">EVERYDAY MIX</span></div>
            <div class="rc-mixes">${mixesHTML}</div>
          </section>

          <footer class="rc-footer">
            <span class="rc-footer-mark" aria-hidden="true"><svg class="icon"><use href="#icon-sparkle"></use></svg></span>
            <p class="rc-footer-note">风格没有绝对门槛，喜欢就可以尝试。</p>
            <p class="rc-footer-sub">测试结果仅为气质参考 · 小众穿搭气质适配深度测试</p>
          </footer>
        </div>
      </article>

      <div class="card-actions">
        <button class="btn btn-dark card-save" type="button" data-save="${id}">
          <svg class="icon"><use href="#icon-download"></use></svg><span>保存这张卡片为长图</span>
        </button>
        <span class="card-actions-note">1080px 高清长图 · 可直接发小红书</span>
      </div>
    </div>`;
}

function renderResult(report, options = {}) {
  const historyEntry = options.historyEntry || null;
  state.viewingHistoryId = historyEntry ? historyEntry.id : null;
  const ticketNo = options.ticketNo || state.ticketNo || makeTicketNo(report.signature);
  state.ticketNo = ticketNo;
  $('#resultTicketNo').textContent = ticketNo;
  $('#dualBanner').innerHTML = buildDualBanner(report);
  $('#spectrumBars').innerHTML = buildSpectrum(report);
  $('#cardsTitle').textContent = report.isDual ? '你的双风格结果卡片' : '你的专属结果卡片';
  $('#cardsStack').innerHTML = report.primary.map(id => buildResultCard(id, report)).join('');

  const note = $('#historyViewNote');
  if (historyEntry) {
    note.hidden = false;
    $('#historyViewText').textContent = `正在查看历史结果 · 记录于 ${formatDateTime(historyEntry.createdAt)}`;
    const count = Object.keys(state.answers).length;
    let label = '继续当前测试';
    if (count === TOTAL_Q) {
      const liveSig = QUESTIONS.map(q => state.answers[q.id]).join('');
      label = isPaid(liveSig) ? '返回本次结果' : '返回解锁页';
    } else if (count === 0) {
      label = '去开始测试';
    }
    $('#btnReturnCurrent').textContent = label;
  } else {
    note.hidden = true;
  }
}

/* =========================================================
   事件绑定与初始化
   ========================================================= */
function bindEvents() {
  $('#viewTest').addEventListener('click', e => {
    const btn = e.target.closest('.option');
    if (!btn) return;
    selectOption(Number(btn.dataset.q), btn.dataset.opt);
  });

  $('#viewTest').addEventListener('keydown', e => {
    const btn = e.target.closest('.option');
    if (!btn) return;
    const keys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const qid = btn.dataset.q;
    const opts = $$(`.option[data-q="${qid}"]`);
    const idx = opts.indexOf(btn);
    const forward = e.key === 'ArrowRight' || e.key === 'ArrowDown';
    const next = opts[(idx + (forward ? 1 : -1) + opts.length) % opts.length];
    next.focus({ preventScroll: false });
    selectOption(Number(qid), next.dataset.opt);
  });

  $('#btnNext').addEventListener('click', handleNext);
  $('#btnPrev').addEventListener('click', () => {
    if (state.page > 1) goToPage(state.page - 1);
  });

  $('#btnUnlock').addEventListener('click', handleUnlockClick);
  $('#btnBackToTest').addEventListener('click', () => {
    showView('test', { scroll: false });
    goToPage(PAGE_TOTAL, { scroll: false });
    window.scrollTo({ top: 0, behavior: 'auto' });
  });

  $('#btnHistoryFromHero').addEventListener('click', openHistory);
  $('#btnHistoryFromPaywall').addEventListener('click', openHistory);
  $('#btnHistoryFromResult').addEventListener('click', openHistory);
  $('#btnReturnCurrent').addEventListener('click', returnToCurrent);
  $('#btnCloseHistory').addEventListener('click', () => closeHistory());
  $('#historyModal').addEventListener('click', e => {
    if (e.target.closest('[data-close-history]')) closeHistory();
  });
  $('#historyList').addEventListener('click', e => {
    const item = e.target.closest('[data-history-id]');
    if (item) {
      showHistoryEntry(item.dataset.historyId);
      return;
    }
    if (e.target.closest('#btnHistoryEmptyClose')) closeHistory();
  });

  $('#cardsStack').addEventListener('click', e => {
    const btn = e.target.closest('[data-save]');
    if (btn) handleSaveCard(btn);
  });

  $('#btnCloseImage').addEventListener('click', () => closeImageModal());
  $('#btnCloseImageBottom').addEventListener('click', () => closeImageModal());
  $('#imageModal').addEventListener('click', e => {
    if (e.target.closest('[data-close-image]')) closeImageModal();
  });

  $('#btnRetake').addEventListener('click', () => {
    state.answers = {};
    state.report = null;
    state.ticketNo = null;
    state.viewingHistoryId = null;
    state.page = 1;
    persistAnswers();
    $$('.option').forEach(btn => {
      btn.classList.remove('is-selected');
      btn.setAttribute('aria-checked', 'false');
    });
    $$('.question').forEach(q => q.classList.remove('is-missing'));
    showView('test', { scroll: false });
    goToPage(1, { scroll: false });
    window.scrollTo({ top: 0, behavior: 'auto' });
    showToast('已重置，重新开始探索吧');
  });

  $('#btnBackTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  $('#brandHome').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  document.addEventListener('keydown', e => {
    const imageModal = $('#imageModal');
    if (imageModal && !imageModal.hidden) {
      if (e.key === 'Escape') closeImageModal();
      return;
    }
    const modal = $('#historyModal');
    if (modal.hidden) return;
    if (e.key === 'Escape') {
      closeHistory();
      return;
    }
    if (e.key === 'Tab') {
      const focusable = $$('button:not([disabled])', modal).filter(el => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

function init() {
  buildQuestions();
  renderLockedTags();
  state.history = loadHistory();
  updateHistoryUI();
  bindEvents();

  state.answers = loadAnswers();
  Object.keys(state.answers).forEach(qid => {
    const key = state.answers[qid];
    $$(`.option[data-q="${qid}"]`).forEach(btn => {
      const on = btn.dataset.opt === key;
      btn.classList.toggle('is-selected', on);
      btn.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  });

  const answered = Object.keys(state.answers).length;
  if (answered === TOTAL_Q) {
    state.report = calculateReport();
    if (isPaid(state.report.signature)) {
      showResult(state.report);
    } else {
      showView('paywall', { scroll: false });
    }
  } else {
    state.page = firstIncompletePage();
    showView('test', { scroll: false });
    goToPage(state.page, { scroll: false });
  }
}

/* =========================================================
   结果卡片长图导出（Canvas，1080px 宽）
   ========================================================= */
const CARD_FONTS = {
  serif: '"Noto Serif SC", "Songti SC", "STSong", "SimSun", serif',
  sans: '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
  en: '"Cormorant Garamond", "Times New Roman", Georgia, serif'
};

function setFont(ctx, weight, size, family, italic = false) {
  ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${family}`;
}
function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
function fillRoundRect(ctx, x, y, w, h, r, color) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}
function strokeRoundRect(ctx, x, y, w, h, r, color, width = 2) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function tokenizeText(text) {
  const tokens = [];
  let buf = '';
  for (const ch of Array.from(text)) {
    if (/[A-Za-z0-9.%]/.test(ch)) {
      buf += ch;
    } else {
      if (buf) { tokens.push(buf); buf = ''; }
      tokens.push(ch);
    }
  }
  if (buf) tokens.push(buf);
  return tokens;
}

function wrapLines(ctx, text, maxWidth) {
  const lines = [];
  String(text).split('\n').forEach(paragraph => {
    const tokens = tokenizeText(paragraph);
    let line = '';
    tokens.forEach(tk => {
      if (!line && tk === ' ') return;
      const test = line + tk;
      if (ctx.measureText(test).width <= maxWidth) {
        line = test;
        return;
      }
      if (!line) {
        let chunk = '';
        Array.from(tk).forEach(ch => {
          if (chunk && ctx.measureText(chunk + ch).width > maxWidth) {
            lines.push(chunk);
            chunk = ch;
          } else {
            chunk += ch;
          }
        });
        line = chunk;
        return;
      }
      if ('，。、；：？！）」』】》”’'.includes(tk)) {
        lines.push(test);
        line = '';
      } else {
        lines.push(line.replace(/\s+$/, ''));
        line = tk === ' ' ? '' : tk;
      }
    });
    if (line.replace(/\s+$/, '')) lines.push(line.replace(/\s+$/, ''));
    else if (!tokens.length) lines.push('');
  });
  return lines;
}

function drawChips(ctx, labels, x, y, maxW, t, draw) {
  setFont(ctx, 500, 23, CARD_FONTS.sans);
  const h = 44, gapX = 12, gapY = 10, padX = 19;
  let cx = x, cy = y;
  labels.forEach(label => {
    const w = ctx.measureText(label).width + padX * 2;
    if (cx + w > x + maxW && cx > x) {
      cx = x;
      cy += h + gapY;
    }
    if (draw) {
      fillRoundRect(ctx, cx, cy, w, h, h / 2, 'rgba(255,255,255,.32)');
      strokeRoundRect(ctx, cx, cy, w, h, h / 2, t.line, 2);
      ctx.fillStyle = t.muted;
      ctx.fillText(label, cx + padX, cy + 9);
    }
    cx += w + gapX;
  });
  return cy + h;
}

function drawMotif(ctx, id, cx, cy, r, t) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 18, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,.3)';
  ctx.fill();
  ctx.strokeStyle = t.line;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = t.accent;
  ctx.fillStyle = t.accent;
  ctx.lineWidth = 3.4;

  if (id === 'clean') {
    ctx.beginPath();
    ctx.moveTo(cx - .58 * r, cy + .55 * r);
    ctx.lineTo(cx - .58 * r, cy - .05 * r);
    ctx.arc(cx, cy - .05 * r, .58 * r, Math.PI, 0);
    ctx.lineTo(cx + .58 * r, cy + .55 * r);
    ctx.stroke();
    ctx.save();
    ctx.globalAlpha = .55;
    ctx.beginPath();
    ctx.moveTo(cx - .33 * r, cy + .55 * r);
    ctx.lineTo(cx - .33 * r, cy - .02 * r);
    ctx.arc(cx, cy - .02 * r, .33 * r, Math.PI, 0);
    ctx.lineTo(cx + .33 * r, cy + .55 * r);
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = .4;
    ctx.beginPath();
    ctx.moveTo(cx, cy - .58 * r); ctx.lineTo(cx, cy + .68 * r);
    ctx.moveTo(cx - .72 * r, cy + .2 * r); ctx.lineTo(cx + .72 * r, cy + .2 * r);
    ctx.stroke();
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy + .08 * r, .11 * r, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx - .8 * r, cy + .74 * r); ctx.lineTo(cx + .8 * r, cy + .74 * r); ctx.stroke();
  } else if (id === 'cool') {
    ctx.save(); ctx.globalAlpha = .4;
    ctx.beginPath(); ctx.arc(cx, cy, .72 * r, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    [-.38, -.13, .16, .42].forEach(dx => {
      ctx.beginPath(); ctx.moveTo(cx + dx * r, cy - .6 * r); ctx.lineTo(cx + dx * r, cy + .62 * r); ctx.stroke();
    });
    ctx.save(); ctx.globalAlpha = .35;
    ctx.beginPath(); ctx.moveTo(cx - .82 * r, cy + .04 * r); ctx.lineTo(cx + .82 * r, cy + .04 * r); ctx.stroke();
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx + .16 * r, cy - .2 * r, .13 * r, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'worldly') {
    ctx.beginPath();
    ctx.moveTo(cx, cy + .56 * r);
    ctx.bezierCurveTo(cx - .7 * r, cy + .5 * r, cx - .78 * r, cy + .02 * r, cx - .5 * r, cy - .14 * r);
    ctx.bezierCurveTo(cx - .12 * r, cy + .02 * r, cx - .02 * r, cy + .28 * r, cx, cy + .56 * r);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy + .56 * r);
    ctx.bezierCurveTo(cx + .7 * r, cy + .5 * r, cx + .78 * r, cy + .02 * r, cx + .5 * r, cy - .14 * r);
    ctx.bezierCurveTo(cx + .12 * r, cy + .02 * r, cx + .02 * r, cy + .28 * r, cx, cy + .56 * r);
    ctx.stroke();
    ctx.save(); ctx.globalAlpha = .75;
    ctx.beginPath();
    ctx.moveTo(cx, cy - .02 * r);
    ctx.bezierCurveTo(cx - .38 * r, cy - .14 * r, cx - .42 * r, cy - .5 * r, cx - .22 * r, cy - .64 * r);
    ctx.bezierCurveTo(cx + .02 * r, cy - .46 * r, cx + .04 * r, cy - .22 * r, cx, cy - .02 * r);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - .02 * r);
    ctx.bezierCurveTo(cx + .38 * r, cy - .14 * r, cx + .42 * r, cy - .5 * r, cx + .22 * r, cy - .64 * r);
    ctx.bezierCurveTo(cx - .02 * r, cy - .46 * r, cx - .04 * r, cy - .22 * r, cx, cy - .02 * r);
    ctx.stroke();
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(cx, cy - .02 * r); ctx.lineTo(cx, cy + .54 * r); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy - .76 * r, .07 * r, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'coquette') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - .02 * r);
    ctx.bezierCurveTo(cx - .3 * r, cy - .46 * r, cx - .72 * r, cy - .4 * r, cx - .68 * r, cy - .02 * r);
    ctx.bezierCurveTo(cx - .65 * r, cy + .3 * r, cx - .3 * r, cy + .34 * r, cx, cy + .1 * r);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - .02 * r);
    ctx.bezierCurveTo(cx + .3 * r, cy - .46 * r, cx + .72 * r, cy - .4 * r, cx + .68 * r, cy - .02 * r);
    ctx.bezierCurveTo(cx + .65 * r, cy + .3 * r, cx + .3 * r, cy + .34 * r, cx, cy + .1 * r);
    ctx.stroke();
    ctx.save(); ctx.globalAlpha = .65;
    ctx.beginPath();
    ctx.moveTo(cx - .06 * r, cy + .14 * r); ctx.quadraticCurveTo(cx - .28 * r, cy + .42 * r, cx - .38 * r, cy + .66 * r);
    ctx.moveTo(cx + .06 * r, cy + .14 * r); ctx.quadraticCurveTo(cx + .28 * r, cy + .42 * r, cx + .38 * r, cy + .66 * r);
    ctx.stroke();
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy + .08 * r, .15 * r, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx - .68 * r, cy - .62 * r, .07 * r, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'botanical') {
    ctx.beginPath(); ctx.moveTo(cx, cy + .66 * r); ctx.lineTo(cx, cy - .5 * r); ctx.stroke();
    const leaf = (lx, ly, ang, alpha) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.ellipse(cx + lx * r, cy + ly * r, .3 * r, .13 * r, ang, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };
    leaf(-.26, .28, -.55, .9);
    leaf(.26, .1, .55, .9);
    leaf(-.2, -.14, -.75, .75);
    leaf(.2, -.3, .75, .75);
    ctx.beginPath(); ctx.arc(cx, cy - .66 * r, .09 * r, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.globalAlpha = .5;
    ctx.beginPath(); ctx.moveTo(cx - .48 * r, cy + .74 * r); ctx.lineTo(cx + .48 * r, cy + .74 * r); ctx.stroke();
    ctx.restore();
  } else if (id === 'chinese') {
    ctx.beginPath(); ctx.arc(cx - .08 * r, cy - .1 * r, .58 * r, 0, Math.PI * 2); ctx.stroke();
    ctx.save(); ctx.globalAlpha = .45;
    ctx.beginPath();
    ctx.moveTo(cx - .08 * r, cy - .68 * r); ctx.lineTo(cx - .08 * r, cy + .48 * r);
    ctx.moveTo(cx - .66 * r, cy - .1 * r); ctx.lineTo(cx + .5 * r, cy - .1 * r);
    ctx.moveTo(cx - .48 * r, cy - .5 * r); ctx.lineTo(cx + .32 * r, cy + .3 * r);
    ctx.moveTo(cx + .32 * r, cy - .5 * r); ctx.lineTo(cx - .48 * r, cy + .3 * r);
    ctx.stroke();
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(cx - .08 * r, cy + .48 * r); ctx.lineTo(cx - .08 * r, cy + .72 * r);
    ctx.moveTo(cx - .24 * r, cy + .74 * r); ctx.lineTo(cx + .08 * r, cy + .74 * r);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.strokeRect(cx + .42 * r, cy + .38 * r, .34 * r, .34 * r);
    ctx.beginPath();
    ctx.moveTo(cx + .5 * r, cy + .55 * r); ctx.lineTo(cx + .68 * r, cy + .55 * r);
    ctx.moveTo(cx + .59 * r, cy + .46 * r); ctx.lineTo(cx + .59 * r, cy + .64 * r);
    ctx.stroke();
  } else if (id === 'y2k') {
    const star = (sx, sy, outer, inner, points) => {
      ctx.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const ang = -Math.PI / 2 + i * Math.PI / points;
        const rad = i % 2 === 0 ? outer : inner;
        const px = sx + Math.cos(ang) * rad;
        const py = sy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    };
    star(cx - .16 * r, cy + .02 * r, .62 * r, .16 * r, 4);
    ctx.save(); ctx.globalAlpha = .7; star(cx + .5 * r, cy + .42 * r, .28 * r, .075 * r, 4); ctx.restore();
    ctx.beginPath(); ctx.arc(cx + .48 * r, cy - .44 * r, .2 * r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx - .58 * r, cy + .58 * r, .08 * r, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.globalAlpha = .6;
    ctx.beginPath();
    ctx.moveTo(cx - .72 * r, cy - .5 * r); ctx.lineTo(cx - .44 * r, cy - .5 * r);
    ctx.moveTo(cx - .58 * r, cy - .64 * r); ctx.lineTo(cx - .58 * r, cy - .36 * r);
    ctx.stroke();
    ctx.restore();
  } else if (id === 'lightalt') {
    ctx.save(); ctx.globalAlpha = .5; ctx.setLineDash([14, 10]);
    ctx.beginPath(); ctx.arc(cx, cy, .72 * r, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(cx + .1 * r, cy - .7 * r);
    ctx.lineTo(cx - .36 * r, cy + .02 * r);
    ctx.lineTo(cx - .04 * r, cy + .02 * r);
    ctx.lineTo(cx - .16 * r, cy + .72 * r);
    ctx.lineTo(cx + .4 * r, cy - .12 * r);
    ctx.lineTo(cx + .08 * r, cy - .12 * r);
    ctx.closePath();
    ctx.fill();
    ctx.save(); ctx.globalAlpha = .65;
    ctx.beginPath();
    ctx.moveTo(cx - .78 * r, cy - .58 * r); ctx.lineTo(cx - .62 * r, cy - .42 * r);
    ctx.moveTo(cx + .78 * r, cy - .58 * r); ctx.lineTo(cx + .62 * r, cy - .42 * r);
    ctx.moveTo(cx - .78 * r, cy + .62 * r); ctx.lineTo(cx - .62 * r, cy + .46 * r);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawSectionHead(ctx, no, title, en, y, t, draw) {
  const PAD = 72, W = 1080;
  if (!draw) return;
  setFont(ctx, 600, 30, CARD_FONTS.en);
  ctx.fillStyle = t.accent;
  ctx.fillText(no, PAD, y + 8);
  setFont(ctx, 600, 38, CARD_FONTS.serif);
  ctx.fillStyle = t.ink;
  ctx.fillText(title, PAD + 62, y);
  setFont(ctx, 500, 20, CARD_FONTS.en);
  ctx.fillStyle = t.muted;
  ctx.textAlign = 'right';
  ctx.fillText(en, W - PAD, y + 14);
  ctx.textAlign = 'left';
}

function layoutCard(ctx, style, draw, H = 6000) {
  const W = 1080, PAD = 72, CW = W - PAD * 2;
  const t = style.theme;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';

  if (draw) {
    ctx.fillStyle = t.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = .55; ctx.fillStyle = t.soft;
    ctx.beginPath(); ctx.arc(W - 80, 70, 310, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.globalAlpha = .3; ctx.fillStyle = t.soft;
    ctx.beginPath(); ctx.arc(20, H - 60, 240, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.strokeStyle = t.line; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(W - 205, 265, 192, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  const line = (yy) => {
    if (!draw) return;
    ctx.save();
    ctx.strokeStyle = t.line;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(PAD, yy); ctx.lineTo(W - PAD, yy); ctx.stroke();
    ctx.restore();
  };

  let y = 0;

  /* 封面顶部 */
  if (draw) {
    setFont(ctx, 500, 22, CARD_FONTS.en);
    ctx.fillStyle = t.muted;
    ctx.fillText(`STYLE ARCHIVE · ${pad2(style.order)} / 08`, PAD, 62);
    setFont(ctx, 400, 22, CARD_FONTS.sans);
    ctx.textAlign = 'right';
    ctx.fillText('小众穿搭气质适配档案', W - PAD, 64);
    ctx.textAlign = 'left';
  }
  line(110);
  y = 152;

  setFont(ctx, 600, 24, CARD_FONTS.en);
  if (draw) { ctx.fillStyle = t.accent; ctx.fillText('YOUR STYLE IS', PAD, y); }
  y += 42;

  setFont(ctx, 600, 88, CARD_FONTS.serif);
  const cnW = ctx.measureText(style.cn).width;
  setFont(ctx, 500, 48, CARD_FONTS.en, true);
  const enW = ctx.measureText(style.en).width;
  const maxNameRight = W - PAD - 220;
  let nameBottom;
  if (PAD + cnW + 22 + enW <= maxNameRight) {
    if (draw) {
      setFont(ctx, 600, 88, CARD_FONTS.serif); ctx.fillStyle = t.ink; ctx.fillText(style.cn, PAD, y);
      setFont(ctx, 500, 48, CARD_FONTS.en, true); ctx.fillStyle = t.accent; ctx.fillText(style.en, PAD + cnW + 22, y + 45);
    }
    nameBottom = y + 104;
  } else {
    if (draw) {
      setFont(ctx, 600, 88, CARD_FONTS.serif); ctx.fillStyle = t.ink; ctx.fillText(style.cn, PAD, y);
      setFont(ctx, 500, 48, CARD_FONTS.en, true); ctx.fillStyle = t.accent; ctx.fillText(style.en, PAD, y + 108);
    }
    nameBottom = y + 158;
  }
  y = nameBottom + 22;

  setFont(ctx, 500, 31, CARD_FONTS.serif);
  ctx.fillStyle = t.ink;
  const tagLines = wrapLines(ctx, style.tagline, CW - 230);
  if (draw) tagLines.forEach((l, i) => ctx.fillText(l, PAD, y + i * 48));
  y += tagLines.length * 48 + 20;

  y = drawChips(ctx, style.keywords.map(k => `#${k}`), PAD, y, CW - 230, t, draw);
  if (draw) drawMotif(ctx, style.id, W - PAD - 102, 272, 86, t);

  const coverMainBottom = Math.max(y + 8, 392);
  y = coverMainBottom + 18;

  if (draw) {
    const n = style.colors.length, gap = 10, sw = (CW - gap * (n - 1)) / n;
    style.colors.forEach((c, i) => fillRoundRect(ctx, PAD + i * (sw + gap), y, sw, 14, 7, c.hex));
  }
  y += 14 + 30;
  line(y);
  y += 32;

  /* 01 气质深度解读 */
  drawSectionHead(ctx, '01', '气质深度解读', 'TEMPERAMENT', y, t, draw);
  y += 64;
  setFont(ctx, 500, 36, CARD_FONTS.serif);
  const quoteLines = wrapLines(ctx, `“${style.quote}”`, CW - 34);
  if (draw) {
    ctx.fillStyle = t.accent;
    ctx.fillRect(PAD, y + 5, 5, quoteLines.length * 56 - 12);
    quoteLines.forEach((l, i) => ctx.fillText(l, PAD + 28, y + i * 56));
  }
  y += quoteLines.length * 56 + 22;
  setFont(ctx, 400, 28, CARD_FONTS.sans);
  style.interpretation.forEach((p, idx) => {
    const lines = wrapLines(ctx, p, CW);
    if (draw) {
      ctx.save(); ctx.globalAlpha = .88; ctx.fillStyle = t.ink;
      lines.forEach((l, i) => ctx.fillText(l, PAD, y + i * 51));
      ctx.restore();
    }
    y += lines.length * 51 + (idx < style.interpretation.length - 1 ? 16 : 0);
  });
  y += 28;
  line(y);
  y += 32;

  /* 02 风格参考模板 */
  drawSectionHead(ctx, '02', '风格参考模板', 'STYLE REFERENCES', y, t, draw);
  y += 64;
  const refs = style.references || [];
  const refCols = refs.length <= 1 ? 1 : 2;
  const refGap = 22, refW = (CW - refGap * (refCols - 1)) / refCols;
  const refMetrics = refs.map(r => {
    setFont(ctx, 600, 30, CARD_FONTS.serif);
    const nameLines = wrapLines(ctx, r.name, refW - 44);
    setFont(ctx, 500, 21, CARD_FONTS.sans);
    const roleLines = wrapLines(ctx, r.role, refW - 44);
    setFont(ctx, 400, 23, CARD_FONTS.sans);
    const noteLines = wrapLines(ctx, r.note, refW - 44);
    return {
      nameLines, roleLines, noteLines,
      h: 20 + 36 + nameLines.length * 42 + 4 + roleLines.length * 32 + 10 + noteLines.length * 36 + 18
    };
  });
  const refRowH = refMetrics.length ? Math.max(...refMetrics.map(m => m.h)) : 0;
  refs.forEach((r, i) => {
    const x = PAD + i * (refW + refGap);
    const m = refMetrics[i];
    if (!draw) return;
    fillRoundRect(ctx, x, y, refW, refRowH, 20, 'rgba(255,255,255,.28)');
    strokeRoundRect(ctx, x, y, refW, refRowH, 20, t.line, 2);
    let ry = y + 20;
    setFont(ctx, 600, 22, CARD_FONTS.en); ctx.fillStyle = t.accent;
    ctx.fillText(pad2(i + 1), x + 22, ry + 2);
    ry += 36;
    setFont(ctx, 600, 31, CARD_FONTS.serif); ctx.fillStyle = t.ink;
    m.nameLines.forEach((l, li) => ctx.fillText(l, x + 22, ry + li * 42));
    ry += m.nameLines.length * 42 + 4;
    setFont(ctx, 500, 21, CARD_FONTS.sans); ctx.fillStyle = t.accent;
    m.roleLines.forEach((l, li) => ctx.fillText(l, x + 22, ry + li * 32));
    ry += m.roleLines.length * 32 + 10;
    setFont(ctx, 400, 23, CARD_FONTS.sans); ctx.fillStyle = t.muted;
    m.noteLines.forEach((l, li) => ctx.fillText(l, x + 22, ry + li * 36));
  });
  y += refRowH + 18;
  if (draw) {
    setFont(ctx, 400, 21, CARD_FONTS.sans); ctx.fillStyle = t.muted;
    ctx.fillText('公众人物造型仅作风格灵感参考，不代表其本人测试结果。', PAD, y);
  }
  y += 34 + 12;
  line(y);
  y += 32;

  /* 03 推荐单品清单 */
  drawSectionHead(ctx, '03', '推荐单品清单', 'WARDROBE ESSENTIALS', y, t, draw);
  y += 64;
  const colGap = 38, colW = (CW - colGap) / 2;
  for (let i = 0; i < style.items.length; i += 2) {
    const pair = style.items.slice(i, i + 2);
    const full = pair.length === 1;
    const widths = full ? [CW] : [colW, colW];
    const metrics = pair.map((item, idx) => {
      setFont(ctx, 600, 30, CARD_FONTS.serif);
      const nameLines = wrapLines(ctx, item.name, widths[idx] - 46);
      setFont(ctx, 400, 23, CARD_FONTS.sans);
      const noteLines = wrapLines(ctx, item.note, widths[idx] - 46);
      return { nameLines, noteLines, h: 18 + nameLines.length * 44 + 6 + noteLines.length * 37 + 16 };
    });
    const rowH = Math.max(...metrics.map(m => m.h));
    pair.forEach((item, idx) => {
      const x = PAD + idx * (colW + colGap);
      if (draw) {
        ctx.save(); ctx.strokeStyle = t.line; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + widths[idx], y); ctx.stroke();
        ctx.restore();
      }
      let iy = y + 18;
      if (draw) {
        setFont(ctx, 600, 24, CARD_FONTS.en); ctx.fillStyle = t.accent;
        ctx.fillText(pad2(i + idx + 1), x, iy + 5);
        setFont(ctx, 600, 30, CARD_FONTS.serif); ctx.fillStyle = t.ink;
        metrics[idx].nameLines.forEach((l, li) => ctx.fillText(l, x + 46, iy + li * 44));
        iy += metrics[idx].nameLines.length * 44 + 6;
        setFont(ctx, 400, 23, CARD_FONTS.sans); ctx.fillStyle = t.muted;
        metrics[idx].noteLines.forEach((l, li) => ctx.fillText(l, x + 46, iy + li * 37));
      }
    });
    y += rowH;
  }
  y += 10;
  line(y);
  y += 32;

  /* 04 配色参考 */
  drawSectionHead(ctx, '04', '配色参考', 'COLOR PALETTE', y, t, draw);
  y += 64;
  const cn = style.colors.length, cgap = 18, cw = (CW - cgap * (cn - 1)) / cn, chipH = 150;
  style.colors.forEach((c, i) => {
    const x = PAD + i * (cw + cgap);
    if (draw) {
      fillRoundRect(ctx, x, y, cw, chipH, 20, c.hex);
      strokeRoundRect(ctx, x, y, cw, chipH, 20, 'rgba(31,30,28,.12)', 2);
      setFont(ctx, 500, 24, CARD_FONTS.sans); ctx.fillStyle = t.ink;
      ctx.fillText(c.name, x + 2, y + chipH + 14);
      setFont(ctx, 500, 24, CARD_FONTS.en); ctx.fillStyle = t.muted;
      ctx.fillText(c.hex, x + 2, y + chipH + 48);
    }
  });
  y += chipH + 90;
  setFont(ctx, 400, 26, CARD_FONTS.sans);
  const formulaLines = wrapLines(ctx, style.formula, CW - 52);
  const formulaBoxH = 22 + 34 + formulaLines.length * 42 + 22;
  if (draw) {
    fillRoundRect(ctx, PAD, y, CW, formulaBoxH, 22, 'rgba(255,255,255,.3)');
    strokeRoundRect(ctx, PAD, y, CW, formulaBoxH, 22, t.line, 2);
    setFont(ctx, 600, 22, CARD_FONTS.sans); ctx.fillStyle = t.accent;
    ctx.fillText('配色公式', PAD + 26, y + 22);
    setFont(ctx, 400, 26, CARD_FONTS.sans); ctx.fillStyle = t.ink;
    formulaLines.forEach((l, i) => ctx.fillText(l, PAD + 26, y + 22 + 36 + i * 42));
  }
  y += formulaBoxH + 28;
  line(y);
  y += 32;

  /* 05 避雷清单 */
  drawSectionHead(ctx, '05', '避雷清单', 'AVOID THESE', y, t, draw);
  y += 64;
  style.avoid.forEach((a, idx) => {
    if (idx > 0) { line(y); y += 22; }
    setFont(ctx, 500, 28, CARD_FONTS.sans);
    const titleLines = wrapLines(ctx, a.title, CW - 58);
    setFont(ctx, 400, 25, CARD_FONTS.sans);
    const noteLines = wrapLines(ctx, `—— ${a.note}`, CW - 58);
    const blockH = titleLines.length * 42 + noteLines.length * 39;
    if (draw) {
      const cx = PAD + 16, cy = y + 21;
      ctx.beginPath(); ctx.arc(cx, cy, 16, 0, Math.PI * 2); ctx.fillStyle = t.soft; ctx.fill();
      setFont(ctx, 600, 27, CARD_FONTS.en); ctx.fillStyle = t.accent;
      ctx.textAlign = 'center'; ctx.fillText('×', cx, cy - 15); ctx.textAlign = 'left';
      let ty = y;
      setFont(ctx, 500, 28, CARD_FONTS.sans); ctx.fillStyle = t.ink;
      titleLines.forEach((l, li) => ctx.fillText(l, PAD + 54, ty + li * 42));
      ty += titleLines.length * 42;
      setFont(ctx, 400, 25, CARD_FONTS.sans); ctx.fillStyle = t.muted;
      noteLines.forEach((l, li) => ctx.fillText(l, PAD + 54, ty + li * 39));
    }
    y += blockH + 22;
  });
  line(y);
  y += 32;

  /* 06 日常混搭思路 */
  drawSectionHead(ctx, '06', '日常混搭思路', 'EVERYDAY MIX', y, t, draw);
  y += 64;
  const leftW = 196, rightX = PAD + leftW + 20, rightW = CW - leftW - 20;
  style.mixes.forEach((m, idx) => {
    if (idx > 0) { line(y); y += 22; }
    setFont(ctx, 600, 28, CARD_FONTS.serif);
    const sceneLines = wrapLines(ctx, m.scene, leftW);
    setFont(ctx, 600, 31, CARD_FONTS.serif);
    const mixLines = wrapLines(ctx, m.formula, rightW);
    setFont(ctx, 400, 25, CARD_FONTS.sans);
    const tipLines = wrapLines(ctx, m.tip, rightW);
    const leftH = sceneLines.length * 42 + 34;
    const rightH = mixLines.length * 47 + 10 + tipLines.length * 40;
    const blockH = Math.max(leftH, rightH);
    if (draw) {
      setFont(ctx, 600, 28, CARD_FONTS.serif); ctx.fillStyle = t.accent;
      sceneLines.forEach((l, li) => ctx.fillText(l, PAD, y + li * 42));
      setFont(ctx, 500, 20, CARD_FONTS.en); ctx.fillStyle = t.muted;
      ctx.fillText(m.en, PAD, y + sceneLines.length * 42 + 8);
      let ry = y;
      setFont(ctx, 600, 31, CARD_FONTS.serif); ctx.fillStyle = t.ink;
      mixLines.forEach((l, li) => ctx.fillText(l, rightX, ry + li * 47));
      ry += mixLines.length * 47 + 10;
      setFont(ctx, 400, 25, CARD_FONTS.sans); ctx.fillStyle = t.muted;
      tipLines.forEach((l, li) => ctx.fillText(l, rightX, ry + li * 40));
    }
    y += blockH + 24;
  });
  line(y);
  y += 36;

  /* 卡片底部备注 */
  if (draw) {
    ctx.textAlign = 'center';
    setFont(ctx, 500, 30, CARD_FONTS.sans); ctx.fillStyle = t.accent;
    ctx.fillText('✦', W / 2, y);
    setFont(ctx, 600, 31, CARD_FONTS.serif); ctx.fillStyle = t.ink;
    ctx.fillText('风格没有绝对门槛，喜欢就可以尝试。', W / 2, y + 46);
    setFont(ctx, 400, 22, CARD_FONTS.sans); ctx.fillStyle = t.muted;
    ctx.fillText('测试结果仅为气质参考 · 小众穿搭气质适配深度测试', W / 2, y + 96);
    ctx.textAlign = 'left';
  }
  y += 96 + 34 + 58;
  return y;
}

function buildCardCanvas(style) {
  const measure = document.createElement('canvas');
  measure.width = 1080;
  measure.height = 10;
  const mctx = measure.getContext('2d');
  const height = Math.ceil(layoutCard(mctx, style, false, 6000));

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  layoutCard(ctx, style, true, height);
  return canvas;
}

function isTouchDevice() {
  return window.matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob(b => {
        if (b) { resolve(b); return; }
        try {
          const dataUrl = canvas.toDataURL('image/png');
          const bin = atob(dataUrl.split(',')[1]);
          const arr = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          resolve(new Blob([arr], { type: 'image/png' }));
        } catch (err) {
          reject(err);
        }
      }, 'image/png');
    } catch (err) {
      reject(err);
    }
  });
}

function triggerDownload(url, filename) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

async function makePreviewSrc(canvas) {
  try {
    const dataUrl = canvas.toDataURL('image/png');
    if (dataUrl && dataUrl.length > 100) return { src: dataUrl, objectUrl: null };
  } catch (err) {
    console.warn('dataURL 失败，改用 blob', err);
  }
  const blob = await canvasToBlob(canvas);
  const objectUrl = URL.createObjectURL(blob);
  return { src: objectUrl, objectUrl };
}

function openImageModal(src, filename, objectUrl = null) {
  const modal = $('#imageModal');
  if (!modal) return;
  state.lastFocus = document.activeElement;
  state.imagePreviewUrl = objectUrl;
  $('#imagePreview').src = src;
  const link = $('#btnDownloadImage');
  link.href = src;
  link.download = filename;
  modal.hidden = false;
  document.body.classList.add('modal-open');
  setTimeout(() => { $('#btnCloseImage').focus({ preventScroll: true }); }, 30);
}

function closeImageModal(skipFocus = false) {
  const modal = $('#imageModal');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.classList.remove('modal-open');
  $('#imagePreview').removeAttribute('src');
  if (state.imagePreviewUrl) {
    URL.revokeObjectURL(state.imagePreviewUrl);
    state.imagePreviewUrl = null;
  }
  if (!skipFocus && state.lastFocus && typeof state.lastFocus.focus === 'function') {
    state.lastFocus.focus({ preventScroll: true });
  }
  state.lastFocus = null;
}

async function handleSaveCard(btn) {
  const id = btn.dataset.save;
  const style = STYLES[id];
  if (!style) return;
  if (btn.classList.contains('is-loading')) return;
  const original = btn.innerHTML;
  btn.classList.add('is-loading');
  btn.disabled = true;
  btn.innerHTML = '<span>正在生成长图…</span>';
  try {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 1800))]);
    }
    const canvas = buildCardCanvas(style);
    const filename = `小众穿搭气质档案_${style.fullName.replace(/\s+/g, '')}.png`;
    if (isTouchDevice()) {
      const preview = await makePreviewSrc(canvas);
      openImageModal(preview.src, filename, preview.objectUrl);
    } else {
      const blob = await canvasToBlob(canvas);
      const url = URL.createObjectURL(blob);
      triggerDownload(url, filename);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      showToast('高清长图已生成，去下载里查收吧');
    }
  } catch (err) {
    console.error(err);
    showToast('长图生成失败，可以直接截图保存哦');
  } finally {
    btn.classList.remove('is-loading');
    btn.disabled = false;
    btn.innerHTML = original;
  }
}

document.addEventListener('DOMContentLoaded', init);
