'use strict';

// ===========================
// STORAGE KEYS
// ===========================
const KEYS = {
  logs:         'saiki_logs',
  challenges:   'saiki_challenges',
  anxieties:    'saiki_anxieties',
  strengths:    'saiki_strengths',
  achievements: 'saiki_achievements',
  kindWords:    'saiki_kindwords',
};

// ===========================
// MESSAGES
// ===========================
const AFFIRMATIONS = [
  '今日の一歩は、ちゃんと未来のつばさを救っている。',
  '完璧じゃなくていい。動いた時点で勝ちだ。',
  '自己嫌悪しても、行動した事実は消えない。',
  'つばさはまだ終わってない。ここから再起できる。',
  'その小さな一手が、物語を変える。',
  '今日も記録を残した。それだけで前進だ。',
  'できなかった日より、できた一瞬を見ろ。',
  'つばさは、自分で自分を立て直せる男だ。',
  'どん底にいるとき、立ち上がろうとしていること自体がもう強さだ。',
  '今日が最悪でも、記録すれば証拠になる。証拠が積み上がれば物語になる。',
  '自己嫌悪は感情だ。でも行動は事実だ。事実の方が強い。',
  'ベッドから出た。それでいい。それが今日の勝利だ。',
  '弱さを知っている人間だけが、本物の強さを手に入れられる。',
  'つばさの物語は、まだ序章だ。',
  '今日少しでも動いたなら、昨日よりも前にいる。',
  '誰かに認められなくても、記録が証明してくれる。',
  '落ちた分だけ、上がれる余白がある。',
  '自分を責める声に負けるな。記録を残す手が、お前の本当の声だ。',
  '今日の行動は、未来のお前への投資だ。',
  '何度でも立ち上がれる。それがつばさという人間だ。',
  '一日一歩。それだけで十分だ。それだけで強い。',
  'しんどい日に記録できたことが、一番の証拠になる。',
  '諦めなかった自分を、ちゃんと認めろ。',
  '完璧な日はいらない。前に進んだ日があればいい。',
  '再起は、劇的じゃなくていい。地味でいい。毎日の積み上げでいい。',
  'つばさの武器は、何度でも起き上がれることだ。',
  '今日記録したこと、三ヶ月後のつばさが見て泣くかもしれない。いい意味で。',
  '感情は嘘をつく。でも記録は嘘をつかない。',
  '今ここにいるだけで、十分に戦っている。',
  'この瞬間の一歩が、再起の始まりだ。',
  '過去は変えられない。でも今日の記録は、未来を変える力がある。',
  '完璧な状態を待っていたら、永遠に動けない。今の状態で動いていい。',
];

const ANXIETY_MSGS = [
  '書き出せた時点で、もう不安に飲まれっぱなしではない。',
  '不安を言語化できる人間は、立て直せる。',
  '今すぐ全部解決しなくていい。まず見える形にしただけで前進。',
  '不安を抱えていても、つばさの価値は下がらない。',
  '感情を書き出せたなら、もう半分は制御できている。',
  '不安は霧のように広がる。言葉にすれば輪郭が見える。',
];

// ===========================
// STATE
// ===========================
let logRating   = 3;
let axLevel     = 3;
let editType    = null;
let editId      = null;

// ===========================
// STORAGE HELPERS
// ===========================
function load(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; }
  catch { return []; }
}

function save(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// ===========================
// DATE HELPERS
// ===========================
function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
}

function pad(n) { return String(n).padStart(2, '0'); }

// ローカル時刻の ISO 文字列（UTC ではなくローカル日付で始まる）
function localISO() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function fmtDateTime(iso) {
  // タイムゾーン付き UTC 文字列もローカル文字列もどちらも正しく表示
  const d = new Date(iso);
  return `${d.getFullYear()}/${pad(d.getMonth()+1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// ===========================
// HTML ESCAPE
// ===========================
function esc(str) {
  const el = document.createElement('div');
  el.appendChild(document.createTextNode(str || ''));
  return el.innerHTML;
}

// ===========================
// STARS HTML
// ===========================
function starsHTML(n, max = 5) {
  return '<span style="color:var(--gold)">' + '★'.repeat(n) + '</span>' +
         '<span style="color:var(--text-muted)">' + '☆'.repeat(max - n) + '</span>';
}

// ===========================
// TOAST
// ===========================
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 3000);
}

// ===========================
// RANDOM AFFIRMATION
// ===========================
function refreshAffirmation() {
  const el = document.getElementById('affirmation-text');
  const current = el.textContent;
  let next = current;
  let tries = 0;
  while (next === current && tries < 10) {
    next = AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)];
    tries++;
  }
  el.textContent = next;
}

// ===========================
// STAR RATING WIDGET
// ===========================
function initStars(containerId, hiddenId, defaultVal, onSelect) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const hidden = document.getElementById(hiddenId);
  const btns = container.querySelectorAll('.star-btn');

  function setVal(val) {
    hidden.value = val;
    btns.forEach(b => b.classList.toggle('active', parseInt(b.dataset.val) <= val));
    if (onSelect) onSelect(val);
  }

  setVal(defaultVal);
  btns.forEach(b => b.addEventListener('click', () => setVal(parseInt(b.dataset.val))));
}

// ===========================
// TAB SWITCHING
// ===========================
function switchTab(name, btn) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));
  document.getElementById('tab-' + name).classList.add('active');
  btn.classList.add('active');

  if (name === 'home')      { updateStats(); }
  if (name === 'challenge') { renderChallenges(); }
  if (name === 'anxiety')   { renderAnxieties(); }
  if (name === 'self')      { renderSelf(); }
  if (name === 'records')   { renderRecords(); }
}

// ===========================
// STATS
// ===========================
function updateStats() {
  const logs  = load(KEYS.logs);
  const today = todayISO();

  const todayLogs = logs.filter(l => l.date && l.date.startsWith(today));
  document.getElementById('stat-today').textContent  = todayLogs.length;
  document.getElementById('stat-total').textContent  = logs.length;

  // streak: count consecutive days going back from today
  const days = [...new Set(logs.map(l => l.date ? l.date.slice(0,10) : '').filter(Boolean))].sort().reverse();
  let streak = 0;
  const cur = new Date();
  for (const d of days) {
    const expected = `${cur.getFullYear()}-${pad(cur.getMonth()+1)}-${pad(cur.getDate())}`;
    if (d === expected) {
      streak++;
      cur.setDate(cur.getDate() - 1);
    } else {
      break;
    }
  }
  document.getElementById('stat-streak').textContent = streak;

  renderTodayLogs(todayLogs);
}

// ===========================
// HOME — TODAY'S LOG PREVIEW
// ===========================
function renderTodayLogs(todayLogs) {
  const container = document.getElementById('home-today-logs');
  if (!todayLogs || todayLogs.length === 0) {
    container.innerHTML = '';
    return;
  }
  container.innerHTML =
    `<p class="section-label" style="margin-bottom:10px;">今日の記録（${todayLogs.length}件）</p>` +
    todayLogs.map(l => logCardHTML(l, false)).join('');
}

// ===========================
// LOG — SAVE
// ===========================
function saveLog() {
  const action = document.getElementById('log-action').value.trim();
  if (!action) { toast('今日できたことを入力してください'); return; }

  const logs = load(KEYS.logs);
  logs.unshift({
    id:     uid(),
    action,
    rating: logRating,
    memo:   document.getElementById('log-memo').value.trim(),
    date:   localISO(),
  });
  save(KEYS.logs, logs);

  document.getElementById('log-action').value = '';
  document.getElementById('log-memo').value   = '';
  initStars('log-stars', 'log-rating', 3, v => { logRating = v; });
  logRating = 3;

  refreshAffirmation();
  updateStats();
  toast('✓ 記録した。今日も前に進んだ。');
}

// ===========================
// LOG — CARD HTML
// ===========================
function logCardHTML(log, showActions) {
  const actions = showActions
    ? `<div class="card-actions">
         <button class="btn-edit"   onclick="openEditLog('${log.id}')">編集</button>
         <button class="btn-delete" onclick="deleteLog('${log.id}')">削除</button>
       </div>`
    : '';
  return `
    <div class="log-card">
      <div class="log-card-date">${fmtDateTime(log.date)}</div>
      <div class="log-card-action">${esc(log.action)}</div>
      ${log.memo ? `<div class="log-card-memo">${esc(log.memo)}</div>` : ''}
      <div class="log-card-footer">
        <div>${starsHTML(log.rating)}</div>
        ${actions}
      </div>
    </div>`;
}

// ===========================
// LOG — DELETE
// ===========================
function deleteLog(id) {
  if (!confirm('この記録を削除しますか？')) return;
  save(KEYS.logs, load(KEYS.logs).filter(l => l.id !== id));
  renderRecords();
  updateStats();
  toast('削除しました');
}

// ===========================
// LOG — EDIT MODAL
// ===========================
function openEditLog(id) {
  const log = load(KEYS.logs).find(l => l.id === id);
  if (!log) return;
  editType = 'log';
  editId   = id;

  document.getElementById('modal-title').textContent = '再起ログを編集';
  document.getElementById('modal-body').innerHTML = `
    <div class="form-group">
      <label>今日できたこと</label>
      <textarea id="e-action" rows="3">${esc(log.action)}</textarea>
    </div>
    <div class="form-group">
      <label>頑張り度</label>
      <div class="star-select" id="e-stars">
        <button class="star-btn" data-val="1">★</button>
        <button class="star-btn" data-val="2">★</button>
        <button class="star-btn" data-val="3">★</button>
        <button class="star-btn" data-val="4">★</button>
        <button class="star-btn" data-val="5">★</button>
      </div>
      <input type="hidden" id="e-rating" value="${log.rating}">
    </div>
    <div class="form-group">
      <label>一言メモ</label>
      <input type="text" id="e-memo" value="${esc(log.memo || '')}">
    </div>`;

  initStars('e-stars', 'e-rating', log.rating, null);
  openModal();
}

// ===========================
// CHALLENGE — SAVE
// ===========================
function saveChallenge() {
  const name = document.getElementById('ch-name').value.trim();
  if (!name) { toast('挑戦名を入力してください'); return; }

  const list = load(KEYS.challenges);
  list.unshift({
    id:       uid(),
    name,
    category: document.getElementById('ch-category').value,
    purpose:  document.getElementById('ch-purpose').value.trim(),
    action:   document.getElementById('ch-action').value.trim(),
    date:     localISO(),
  });
  save(KEYS.challenges, list);

  ['ch-name','ch-purpose','ch-action'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('ch-category').value = '勉強';

  renderChallenges();
  toast('✓ 挑戦を登録した。向き合え。');
}

// ===========================
// CHALLENGE — RENDER
// ===========================
function renderChallenges() {
  const list = load(KEYS.challenges);
  const container = document.getElementById('challenge-list');
  if (list.length === 0) {
    container.innerHTML = '<div class="empty-state">まだ挑戦が登録されていない。<br>今向き合っていることを書き出そう。</div>';
    return;
  }
  container.innerHTML = list.map(ch => `
    <div class="challenge-card">
      <div class="challenge-card-header">
        <div class="challenge-name">${esc(ch.name)}</div>
        <div class="challenge-category">${esc(ch.category)}</div>
      </div>
      ${ch.purpose ? `<div class="challenge-purpose">目的：${esc(ch.purpose)}</div>` : ''}
      ${ch.action  ? `<div class="challenge-action">${esc(ch.action)}</div>` : ''}
      <div class="card-actions" style="justify-content:flex-end">
        <button class="btn-edit"   onclick="openEditChallenge('${ch.id}')">編集</button>
        <button class="btn-delete" onclick="deleteChallenge('${ch.id}')">削除</button>
      </div>
    </div>`).join('');
}

// ===========================
// CHALLENGE — DELETE
// ===========================
function deleteChallenge(id) {
  if (!confirm('この挑戦を削除しますか？')) return;
  save(KEYS.challenges, load(KEYS.challenges).filter(c => c.id !== id));
  renderChallenges();
  toast('削除しました');
}

// ===========================
// CHALLENGE — EDIT MODAL
// ===========================
function openEditChallenge(id) {
  const ch = load(KEYS.challenges).find(c => c.id === id);
  if (!ch) return;
  editType = 'challenge';
  editId   = id;

  const cats = ['勉強','筋トレ','英語','税理士試験','大学院','note','その他'];
  document.getElementById('modal-title').textContent = '挑戦を編集';
  document.getElementById('modal-body').innerHTML = `
    <div class="form-group">
      <label>挑戦名</label>
      <input type="text" id="e-ch-name" value="${esc(ch.name)}">
    </div>
    <div class="form-group">
      <label>カテゴリ</label>
      <select id="e-ch-category">
        ${cats.map(c => `<option value="${c}"${ch.category===c?' selected':''}>${c}</option>`).join('')}
      </select>
    </div>
    <div class="form-group">
      <label>目的</label>
      <input type="text" id="e-ch-purpose" value="${esc(ch.purpose || '')}">
    </div>
    <div class="form-group">
      <label>今日やる最小アクション</label>
      <input type="text" id="e-ch-action" value="${esc(ch.action || '')}">
    </div>`;

  openModal();
}

// ===========================
// ANXIETY — SAVE
// ===========================
function saveAnxiety() {
  const worry = document.getElementById('ax-worry').value.trim();
  if (!worry) { toast('不安を書き出してください'); return; }

  const list = load(KEYS.anxieties);
  list.unshift({
    id:    uid(),
    worry,
    level: axLevel,
    cope:  document.getElementById('ax-cope').value.trim(),
    note:  document.getElementById('ax-note').value.trim(),
    msg:   ANXIETY_MSGS[Math.floor(Math.random() * ANXIETY_MSGS.length)],
    date:  localISO(),
  });
  save(KEYS.anxieties, list);

  ['ax-worry','ax-cope','ax-note'].forEach(id => {
    document.getElementById(id).value = '';
  });
  initStars('ax-stars', 'ax-level', 3, v => { axLevel = v; });
  axLevel = 3;

  renderAnxieties();
  toast('書き出せた。それだけで前進だ。');
}

// ===========================
// ANXIETY — RENDER
// ===========================
function renderAnxieties() {
  const list = load(KEYS.anxieties);
  const container = document.getElementById('anxiety-list');
  if (list.length === 0) {
    container.innerHTML = '<div class="empty-state">不安は頭の中に閉じ込めるな。<br>ここに書き出して、扱いやすくしよう。</div>';
    return;
  }
  container.innerHTML = list.map(ax => {
    const dots = Array.from({length: 5}, (_, i) =>
      `<div class="anxiety-dot${i < ax.level ? ' active' : ''}"></div>`).join('');
    return `
      <div class="anxiety-card">
        <div class="anxiety-level-row">
          <div class="anxiety-dots">${dots}</div>
          <span class="anxiety-level-label">不安度 ${ax.level}/5</span>
        </div>
        <div class="anxiety-worry">${esc(ax.worry)}</div>
        ${ax.cope ? `<div class="anxiety-cope">対処：${esc(ax.cope)}</div>` : ''}
        ${ax.note ? `<div class="anxiety-selfnote">「${esc(ax.note)}」</div>` : ''}
        <div class="anxiety-saved-msg">${esc(ax.msg)}</div>
        <div class="anxiety-card-date">${fmtDateTime(ax.date)}</div>
        <div class="card-actions" style="justify-content:flex-end;margin-top:10px">
          <button class="btn-delete" onclick="deleteAnxiety('${ax.id}')">削除</button>
        </div>
      </div>`;
  }).join('');
}

// ===========================
// ANXIETY — DELETE
// ===========================
function deleteAnxiety(id) {
  if (!confirm('削除しますか？')) return;
  save(KEYS.anxieties, load(KEYS.anxieties).filter(a => a.id !== id));
  renderAnxieties();
  toast('削除しました');
}

// ===========================
// SELF — ADD ITEMS
// ===========================
function addTagItem(inputId, storageKey, renderFn, successMsg) {
  const input = document.getElementById(inputId);
  const val   = input.value.trim();
  if (!val) return;
  const list = load(storageKey);
  list.push({ id: uid(), text: val });
  save(storageKey, list);
  input.value = '';
  renderFn();
  toast(successMsg);
}

function addStrength()   { addTagItem('strength-input', KEYS.strengths,    renderSelf, '強みを追加した。'); }
function addAchievement(){ addTagItem('achieve-input',  KEYS.achievements, renderSelf, '達成を記録した。'); }
function addKindWord()   { addTagItem('word-input',     KEYS.kindWords,    renderSelf, '言葉を記録した。'); }

// ===========================
// SELF — RENDER
// ===========================
function renderTagList(containerId, storageKey, deleteFnName) {
  const list = load(storageKey);
  const container = document.getElementById(containerId);
  if (list.length === 0) {
    container.innerHTML = '<span style="font-size:0.78rem;color:var(--text-muted)">まだ登録されていない</span>';
    return;
  }
  container.innerHTML = list.map(item => `
    <div class="tag-item">
      <span>${esc(item.text)}</span>
      <button class="tag-delete" onclick="${deleteFnName}('${item.id}')" aria-label="削除">✕</button>
    </div>`).join('');
}

function renderSelf() {
  renderTagList('strength-list', KEYS.strengths,    'deleteStrength');
  renderTagList('achieve-list',  KEYS.achievements, 'deleteAchievement');
  renderTagList('word-list',     KEYS.kindWords,    'deleteKindWord');
}

function deleteStrength(id) {
  save(KEYS.strengths, load(KEYS.strengths).filter(i => i.id !== id));
  renderSelf();
}
function deleteAchievement(id) {
  save(KEYS.achievements, load(KEYS.achievements).filter(i => i.id !== id));
  renderSelf();
}
function deleteKindWord(id) {
  save(KEYS.kindWords, load(KEYS.kindWords).filter(i => i.id !== id));
  renderSelf();
}

// ===========================
// RECORDS — RENDER
// ===========================
function renderRecords() {
  const logs = load(KEYS.logs);
  const container = document.getElementById('records-list');
  if (logs.length === 0) {
    container.innerHTML = '<div class="empty-state">まだ記録がない。<br>ホームから最初の一歩を記録しよう。</div>';
    return;
  }
  container.innerHTML = logs.map(l => logCardHTML(l, true)).join('');
}

// ===========================
// RECORDS — CLEAR ALL
// ===========================
function clearAllLogs() {
  if (!confirm('⚠️ すべての再起ログを削除しますか？\nこの操作は元に戻せません。')) return;
  save(KEYS.logs, []);
  renderRecords();
  updateStats();
  toast('全て削除しました');
}

// ===========================
// MODAL
// ===========================
function openModal() {
  document.getElementById('modal').classList.add('active');
}

function closeModal() {
  document.getElementById('modal').classList.remove('active');
  editType = null;
  editId   = null;
}

document.getElementById('modal').addEventListener('click', function(e) {
  if (e.target === this) closeModal();
});

// ===========================
// SAVE EDIT
// ===========================
function saveEdit() {
  if (editType === 'log') {
    const logs = load(KEYS.logs);
    const idx  = logs.findIndex(l => l.id === editId);
    if (idx < 0) return;
    const action = document.getElementById('e-action').value.trim();
    if (!action) { toast('内容を入力してください'); return; }
    logs[idx].action = action;
    logs[idx].rating = parseInt(document.getElementById('e-rating').value) || 3;
    logs[idx].memo   = document.getElementById('e-memo').value.trim();
    save(KEYS.logs, logs);
    renderRecords();
    updateStats();
    toast('記録を更新しました');

  } else if (editType === 'challenge') {
    const list = load(KEYS.challenges);
    const idx  = list.findIndex(c => c.id === editId);
    if (idx < 0) return;
    const name = document.getElementById('e-ch-name').value.trim();
    if (!name) { toast('挑戦名を入力してください'); return; }
    list[idx].name     = name;
    list[idx].category = document.getElementById('e-ch-category').value;
    list[idx].purpose  = document.getElementById('e-ch-purpose').value.trim();
    list[idx].action   = document.getElementById('e-ch-action').value.trim();
    save(KEYS.challenges, list);
    renderChallenges();
    toast('挑戦を更新しました');
  }

  closeModal();
}

// ===========================
// EXPORT
// ===========================
function exportData() {
  const data = {
    version:      '1.0',
    exportedAt:   new Date().toISOString(),
    logs:         load(KEYS.logs),
    challenges:   load(KEYS.challenges),
    anxieties:    load(KEYS.anxieties),
    strengths:    load(KEYS.strengths),
    achievements: load(KEYS.achievements),
    kindWords:    load(KEYS.kindWords),
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `saiki-${todayISO()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  toast('エクスポートしました');
}

// ===========================
// IMPORT
// ===========================
function importData(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      if (!confirm('現在のデータに上書きインポートします。よろしいですか？')) return;
      if (Array.isArray(data.logs))         save(KEYS.logs,         data.logs);
      if (Array.isArray(data.challenges))   save(KEYS.challenges,   data.challenges);
      if (Array.isArray(data.anxieties))    save(KEYS.anxieties,    data.anxieties);
      if (Array.isArray(data.strengths))    save(KEYS.strengths,    data.strengths);
      if (Array.isArray(data.achievements)) save(KEYS.achievements, data.achievements);
      if (Array.isArray(data.kindWords))    save(KEYS.kindWords,    data.kindWords);
      renderRecords();
      updateStats();
      toast('インポート完了');
    } catch {
      toast('ファイルの読み込みに失敗しました');
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

// ===========================
// INIT
// ===========================
function init() {
  refreshAffirmation();
  updateStats();
  initStars('log-stars', 'log-rating', 3, v => { logRating = v; });
  initStars('ax-stars',  'ax-level',   3, v => { axLevel   = v; });

  // Enter key submits text inputs in forms
  document.getElementById('log-memo').addEventListener('keydown', e => {
    if (e.key === 'Enter') saveLog();
  });
  document.getElementById('strength-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') addStrength();
  });
  document.getElementById('achieve-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') addAchievement();
  });
  document.getElementById('word-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') addKindWord();
  });
}

document.addEventListener('DOMContentLoaded', init);
