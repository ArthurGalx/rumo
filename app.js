/* Rumo — organizador pessoal (quadros, matriz impacto × esforço, hábitos e semana gamificada).
   Sem dependências e sem build: os dados ficam no aparelho (localStorage) e podem ir para backup em JSON. */
{
'use strict';

/* ================= utilidades ================= */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clone = o => JSON.parse(JSON.stringify(o));
const DAY = 864e5;
const pad = n => String(n).padStart(2, '0');
const dk = ts => { const d = new Date(ts); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const parseDk = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const startOfDay = ts => { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); };
const weekStart = ts => { const d = new Date(startOfDay(ts)); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); };
const addDays = (ts, n) => { const d = new Date(ts); d.setDate(d.getDate() + n); return d.getTime(); };
const MES = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const DSEM = ['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
const fmtD = d => d.getDate() + ' ' + MES[d.getMonth()];

const I = {
  plus:'<path d="M12 5v14M5 12h14"/>', check:'<path d="M5 12.5l4.5 4.5L19 7"/>', x:'<path d="M6 6l12 12M18 6L6 18"/>',
  more:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  flame:'<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-6 1 1 2 2 2 3 0-3 1-5 1-7z"/>',
  star:'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8L3.5 9.7l5.9-.9z"/>',
  bolt:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>', cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  up:'<path d="M12 19V5M6 11l6-6 6 6"/>', down:'<path d="M12 5v14M6 13l6 6 6-6"/>', trash:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  left:'<path d="M15 6l-6 6 6 6"/>', right:'<path d="M9 6l6 6-6 6"/>', list:'<path d="M9 7h11M9 12h11M9 17h11M4.5 7h.01M4.5 12h.01M4.5 17h.01"/>',
  trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M10 17h4"/>',
  medal:'<circle cx="12" cy="14" r="5"/><path d="M9 3l3 6 3-6"/>', minus:'<path d="M5 12h14"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
  leaf:'<path d="M5 19c0-8 6-14 14-14 0 8-6 14-14 14zM5 19l7-7"/>',
  flower:'<circle cx="12" cy="9" r="2"/><path d="M12 5a2.5 2.5 0 0 1 3.5 3.5A2.5 2.5 0 0 1 14 13a2.5 2.5 0 0 1-4 0 2.5 2.5 0 0 1-1.5-4.5A2.5 2.5 0 0 1 12 5zM12 13v8M12 18c-2-2-4-2-5-1M12 17c2-2 4-2 5-1"/>',
  sprout:'<path d="M12 21v-8M12 13c0-4-3-6-7-6 0 4 3 6 7 6zM12 11c0-4 3-6 7-6 0 4-3 6-7 6z"/>'
};
const sp = (n, sc = 2, cls = '') => window.PX ? PX.img(n, sc, cls) : '';
const ic = (n, cls = '') => `<svg viewBox="0 0 24 24" class="i ${cls}" aria-hidden="true">${I[n]}</svg>`;

/* ================= constantes ================= */
/* temas de fundo: cor do campo + paleta da paisagem ilustrada (céu, colinas, árvores, sol) */
const TH = {
  musgo:    { n:'Musgo',     field:'#56663a', sky:['#c9d4b8','#ecead3'], h:['#4f5d2f','#6e7b3a','#9aa56a'], tree:'#3c4a23', sun:'#e8c25c' },
  bosque:   { n:'Bosque',    field:'#2f4a32', sky:['#bfe0d6','#f3e3bf'], h:['#4c6b2f','#7f9a4a','#b3c47a'], tree:'#35502a', sun:'#f2c14e' },
  terracota:{ n:'Terracota', field:'#a5523a', sky:['#f2b59a','#f7dcae'], h:['#a0563b','#c47a4f','#e0a877'], tree:'#7a4a2e', sun:'#fbe3a1' },
  lago:     { n:'Lago',      field:'#2f6b66', sky:['#a9d6d9','#e6efd9'], h:['#3f7f78','#5f9e8f','#9cc5b0'], tree:'#2f5f5a', sun:'#f6d77a' },
  lavanda:  { n:'Lavanda',   field:'#6a5f8e', sky:['#cfc6e6','#f2e4d4'], h:['#6d6a9c','#8d86b8','#b9b0d6'], tree:'#58507e', sun:'#f7cf8a' },
  trigo:    { n:'Trigo',     field:'#a77a22', sky:['#f1d9a0','#f7efd8'], h:['#b8862f','#d1a547','#e6c77a'], tree:'#7d6a2a', sun:'#f0a843' },
  pessego:  { n:'Pêssego',   field:'#c26e55', sky:['#f6c7b0','#fbe9cf'], h:['#c07a5a','#dc9c78','#efc3a0'], tree:'#8a5a3c', sun:'#ffe2a0' }
};
const BG = Object.entries(TH).map(([k, t]) => [k, t.field, t.n]);
const thOf = k => TH[k] || TH.musgo;
const ACC = [['#b5533c','Terracota'],['#6e7b3a','Musgo'],['#d9a441','Mostarda'],['#7b6d9c','Lavanda'],['#3f7f78','Lago'],['#e07a5f','Pêssego']];
const HC = ['#9cc5b0','#e8a898','#b9b0d6','#e6c77a','#a9c27a','#f0b98a','#9fc3d9','#d7b4c8'];
const EARTH = ['#6e7b3a','#b5533c','#5d6f94','#7b6d9c','#b07d24','#3f7f78','#9c5a7a','#7a5a3a'];
const IMP = ['', 'Mínimo', 'Pequeno', 'Médio', 'Grande', 'Enorme'];
const EFF = ['', 'Minutos', '1 hora', 'Meio dia', 'Dias', 'Semanas'];
const LVL = ['Semente','Broto','Muda','Jardineiro','Horticultor','Guardião do bosque','Druida solar','Arquiteto verde','Lenda da floresta','Espírito da terra','Guardião das estações','Sábio das raízes','Coração do vale','Alma do bosque','Mestre do Rumo'];
// depois do último título o jogo continua: Mestre do Rumo +1, +2…
const lvlName = lv => lv <= LVL.length ? LVL[lv - 1] : LVL[LVL.length - 1] + ' +' + (lv - LVL.length);
const DEF = { mode:'auto', acc:'#b5533c', dense:false, goal:300 };
// o que aparece no rodapé do cartão (personalizável)
const CARDF = [['tags', 'Tags'], ['imp', 'Impacto'], ['eff', 'Esforço'], ['due', 'Prazo'], ['ck', 'Checklist'], ['sub', 'Barra das subtarefas'], ['subc', 'Subtarefas como cartões'], ['key', 'Código (TRB-12)'], ['xp', 'XP']];
const CARD_DEF = { tags:true, imp:true, eff:true, due:true, ck:true, sub:true, subc:true, key:false, xp:false };
const HOMEV = ['hoje', 'semana', 'habitos', 'metas'];
const VIEWS = ['hoje', 'quadro', 'lista', 'matriz', 'habitos', 'metas', 'semana'];
const EXTRAV = ['lista', 'matriz']; // escondidas por padrão; voltam em Ajustes
const cardOpt = () => ({ ...CARD_DEF, ...(S.profile.card || {}) });
const KEY = 'rumo.v1', UIKEY = 'rumo.ui';
const HABIT_XP = 8;

/* ================= estado ================= */
const S = { boards:{}, tasks:{}, habits:{}, goals:{}, profile:{...DEF}, del:{},
  ui:{ board:null, view:'quadro', sorts:null, q:'', tag:'', all:false, hideDone:true, hday:null } };

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (d) { S.boards = d.boards || {}; S.tasks = d.tasks || {}; S.habits = d.habits || {}; S.goals = d.goals || {}; S.profile = {...DEF, ...(d.profile || {})}; S.del = d.del || {}; }
    S.started = !!d;
  } catch { S.started = false; }
  try { Object.assign(S.ui, JSON.parse(localStorage.getItem(UIKEY) || '{}')); } catch {}
  if (!Array.isArray(S.ui.sorts)) S.ui.sorts = clone(SORT_PRE[{ razao:1, prazo:2, manual:3 }[S.ui.sort] || 0][1]);
  delete S.ui.sort;
  for (const t of Object.values(S.tasks)) normTask(t);
  snap();
}
/* Cada item guarda "upd" (quando mudou pela última vez) e cada exclusão vira uma marca em S.del.
   Assim dois aparelhos podem ser mesclados item a item. As marcas são postas aqui, na hora de
   salvar, comparando com a última versão salva: nenhum ponto do código precisa lembrar disso. */
const KINDS = ['boards', 'tasks', 'habits', 'goals'];
let SNAP = null;
const bare = o => { const { upd, ...r } = o; return JSON.stringify(r); };
function snap() {
  SNAP = { profile:bare(S.profile) };
  for (const k of KINDS) { SNAP[k] = {}; for (const [id, o] of Object.entries(S[k])) SNAP[k][id] = bare(o); }
}
function stamp() {
  if (!SNAP) { snap(); return 0; }
  const now = Date.now(); let n = 0;
  for (const k of KINDS) {
    for (const [id, o] of Object.entries(S[k])) if (SNAP[k][id] !== bare(o)) { o.upd = now; delete S.del[k + ':' + id]; n++; }
    for (const id in SNAP[k]) if (!S[k][id]) { S.del[k + ':' + id] = now; n++; }
  }
  if (SNAP.profile !== bare(S.profile)) { S.profile.upd = now; n++; }
  snap(); return n;
}
const dataOf = () => ({ boards:S.boards, tasks:S.tasks, habits:S.habits, goals:S.goals, profile:S.profile, del:S.del });
function persist() {
  const n = stamp();
  try { localStorage.setItem(KEY, JSON.stringify({ v:1, ...dataOf(), saved:Date.now() })); return n; }
  catch { setSync('Não foi possível salvar: armazenamento cheio ou bloqueado'); return -1; }
}
let saveT = 0;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(() => { saveT = 0; const n = persist(); if (n >= 0) { setSync(SY.cfg.token ? SY.msg || 'Salvo' : 'Salvo neste aparelho'); if (n) syncSoon(); } }, 150);
}
function flushSave() { if (saveT) { clearTimeout(saveT); saveT = 0; if (persist() > 0) SY.dirty = true; } }
function saveUi() { try { localStorage.setItem(UIKEY, JSON.stringify(S.ui)); } catch {} }
function setSync(t) { const el = $('#sync'); if (el) el.textContent = t; }
addEventListener('pagehide', flushSave);

function normTask(t) {
  t.impact = +t.impact || 3; t.effort = +t.effort || 3;
  t.tags = Array.isArray(t.tags) ? t.tags : []; t.checks = Array.isArray(t.checks) ? t.checks : [];
  t.notes = t.notes || ''; t.due = t.due || ''; t.focus = !!t.focus; t.xp = t.xp || 0; t.doneAt = t.doneAt || null;
  return t;
}
// tarefa que se repete: ao concluir, nasce a próxima; ao reabrir (ou desfazer), a próxima some se ninguém mexeu nela
const putTask = t => {
  const old = S.tasks[t.id];
  if (t.rep && t.doneAt) {
    if (!t.repNext && old?.repNext) t.repNext = old.repNext;
    if (!t.repNext) { const n = spawnNext(t); if (n) { t.repNext = n.id; REPMSG = 'próxima em ' + fmtD(parseDk(n.due)); } }
  } else if (!t.doneAt && (t.repNext || old?.repNext)) {
    const nid = t.repNext || old.repNext, n = S.tasks[nid];
    if (n && !n.doneAt && n.repOf === t.id) delete S.tasks[nid];
    delete t.repNext;
  }
  S.tasks[t.id] = t; save(); render();
};
let REPMSG = '';
const REP = { dia:'Todo dia', uteis:'Dias úteis (seg a sex)', semana:'Toda semana', mes:'Todo mês', ano:'Todo ano' };
function nextDue(rep, from) {
  const today = startOfDay(Date.now()), base = from ? parseDk(from) : new Date(today), day = base.getDate();
  const step = x => { const n = new Date(x);
    if (rep === 'dia') n.setDate(n.getDate() + 1);
    else if (rep === 'uteis') { do n.setDate(n.getDate() + 1); while (n.getDay() === 0 || n.getDay() === 6); }
    else if (rep === 'semana') n.setDate(n.getDate() + 7);
    else if (rep === 'mes') { n.setDate(1); n.setMonth(n.getMonth() + 1); n.setDate(Math.min(day, new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate())); }
    else n.setFullYear(n.getFullYear() + 1);
    return n.getTime(); };
  let d = base.getTime(), i = 0;
  do d = step(d); while (d <= today && i++ < 4000);
  return dk(d);
}
function spawnNext(t) {
  const b = S.boards[t.board]; if (!b || !REP[t.rep]) return null;
  const col = t.prevCol && b.cols.some(c => c.id === t.prevCol && !c.done) ? t.prevCol : (b.cols.find(c => !c.done) || b.cols[0]).id;
  b.seq = (b.seq || 0) + 1; S.boards[b.id] = b;
  const n = normTask({ id:rid(), board:b.id, col, title:t.title, impact:t.impact, effort:t.effort, tags:[...t.tags], notes:t.notes,
    checks:t.checks.map(c => ({ ...c, d:false })), due:nextDue(t.rep, t.due), rep:t.rep, focus:false, num:b.seq, created:Date.now(), repOf:t.id,
    order:Math.max(0, ...Object.values(S.tasks).filter(x => x.col === col).map(x => x.order || 0)) + 1 });
  if (t.goal) n.goal = t.goal; if (t.f) n.f = clone(t.f); if (t.parent && S.tasks[t.parent]) n.parent = t.parent;
  S.tasks[n.id] = n; return n;
}
// concluídas há muito tempo saem do quadro e da lista (continuam na busca, no XP e nas estatísticas)
const archDays = () => S.profile.arch ?? 14;
const archived = t => { const d = archDays(); return d > 0 && !!t.doneAt && t.doneAt < Date.now() - d * 864e5 && isDone(t); };
const putBoard = b => { S.boards[b.id] = b; save(); render(); };
const putHabit = h => { S.habits[h.id] = h; save(); render(); };
const putGoal = g => { S.goals[g.id] = g; save(); render(); };

/* ================= sincronização (Gist privado no GitHub) ================= */
// O token fica só no localStorage deste aparelho. O GitHub guarda um arquivo rumo.json num Gist secreto.
const SYKEY = 'rumo.sync', GH = 'https://api.github.com', GIST_DESC = 'rumo-sync', GIST_FILE = 'rumo.json';
const SY = { cfg:{}, busy:false, again:false, dirty:false, msg:'', t:0 };
try { SY.cfg = JSON.parse(localStorage.getItem(SYKEY) || '{}') || {}; } catch {}
const saveSyCfg = () => { try { localStorage.setItem(SYKEY, JSON.stringify(SY.cfg)); } catch {} };
const hhmm = ts => new Date(ts).toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' });
function syStatus(msg) { SY.msg = msg; setSync(msg); const el = $('#sy-status'); if (el) el.textContent = msg; }

async function gh(path, opt = {}) {
  let r;
  try {
    r = await fetch(GH + path, { ...opt, cache:'no-store', headers:{ Accept:'application/vnd.github+json', Authorization:'Bearer ' + SY.cfg.token,
      'X-GitHub-Api-Version':'2022-11-28', ...(opt.body ? { 'Content-Type':'application/json' } : {}) } });
  } catch { throw { off:true }; }
  if (!r.ok) throw { status:r.status };
  return r.json();
}
async function readGist() {
  const g = await gh('/gists/' + SY.cfg.gist);
  SY.inbox = Object.values(g.files || {}).filter(x => /^entrada/i.test(x.filename || '')).map(x => ({ name:x.filename, text:x.content || '' }));
  const f = g.files?.[GIST_FILE];
  if (!f) return null;
  let txt = f.content;
  if (f.truncated) { const r = await fetch(f.raw_url, { cache:'no-store' }); txt = await r.text(); }
  try { return JSON.parse(txt); } catch { return null; }
}
const gistBody = (d, rm = []) => JSON.stringify({ files:{ [GIST_FILE]:{ content:JSON.stringify({ app:'rumo', v:2, at:new Date().toISOString(), ...d }) }, ...Object.fromEntries(rm.map(n => [n, null])) } });

// Mescla item a item: vence quem mudou por último; uma exclusão vence se for mais nova que a última mudança.
const DEL_KEEP = 60 * 864e5;
function mergeData(a, b) {
  const out = { del:{} }, now = Date.now();
  for (const src of [a.del || {}, b.del || {}]) for (const [k, ts] of Object.entries(src)) if (now - ts < DEL_KEEP && !(out.del[k] >= ts)) out.del[k] = ts;
  for (const k of KINDS) {
    out[k] = {};
    const A = a[k] || {}, B = b[k] || {};
    for (const id of new Set([...Object.keys(A), ...Object.keys(B)])) {
      const x = A[id], y = B[id];
      let w = !x ? y : !y ? x : (x.upd || 0) >= (y.upd || 0) ? x : y;
      if (k === 'habits' && x && y) { const o = w === x ? y : x; w = { ...w, log:{ ...(o.log || {}), ...(w.log || {}) } }; }
      const gone = out.del[k + ':' + id];
      if (gone && gone >= (w.upd || 0)) continue;
      if (gone) delete out.del[k + ':' + id];
      out[k][id] = w;
    }
  }
  const pa = a.profile || {}, pb = b.profile || {};
  out.profile = (pa.upd || 0) >= (pb.upd || 0) ? pa : pb;
  return out;
}
const sameData = (a, b) => KINDS.every(k => JSON.stringify(a[k] || {}) === JSON.stringify(b[k] || {}))
  && JSON.stringify(a.profile || {}) === JSON.stringify(b.profile || {}) && JSON.stringify(a.del || {}) === JSON.stringify(b.del || {});
const sortKeys = o => { if (Array.isArray(o)) return o.map(sortKeys); if (o && typeof o === 'object') { const r = {}; for (const k of Object.keys(o).sort()) r[k] = sortKeys(o[k]); return r; } return o; };

function applyData(m) {
  S.boards = m.boards; S.tasks = m.tasks; S.habits = m.habits; S.goals = m.goals || {}; S.profile = { ...DEF, ...m.profile }; S.del = m.del;
  Object.values(S.tasks).forEach(normTask);
  const tagFix = mergeTagDupes();
  if (Object.keys(S.boards).length || Object.keys(S.tasks).length || Object.keys(S.habits).length || Object.keys(S.goals).length) S.started = true;
  if (S.ui.board && !S.boards[S.ui.board]) S.ui.board = null;
  snap();
  try { localStorage.setItem(KEY, JSON.stringify({ v:1, ...dataOf(), saved:Date.now() })); } catch {}
  if (tagFix) save(); // manda a correção para o outro aparelho
  render();
}

async function syncNow(manual) {
  if (!SY.cfg.token || !SY.cfg.gist) return;
  if (SY.busy) { SY.again = true; return; }
  if (E || HE || BE) { if (manual) syStatus('Feche o editor aberto para sincronizar'); else syncSoon(); return; }
  SY.busy = true; clearTimeout(SY.t);
  if (manual) syStatus('Sincronizando…');
  try {
    flushSave();
    const remote = sortKeys(await readGist() || {});
    // caixa de entrada: arquivos "entrada…" que o atalho do iPhone grava no Gist viram tarefas
    const inbox = SY.inbox || []; SY.inbox = [];
    if (inbox.length) {
      const got = inbox.flatMap(f => f.text.split(/\r?\n/)).map(quickAdd).filter(Boolean);
      if (got.length) { persist(); render(); toast(got.length > 1 ? `${got.length} tarefas chegaram pelo atalho` : `Chegou pelo atalho: ${got[0].title}`); }
    }
    const local = sortKeys(JSON.parse(JSON.stringify(dataOf())));
    const m = sortKeys(mergeData(local, remote));
    if (!sameData(m, remote) || inbox.length) await gh('/gists/' + SY.cfg.gist, { method:'PATCH', body:gistBody(m, inbox.map(f => f.name)) });
    if (!sameData(m, local)) {
      if (E || HE || BE) { SY.again = true; } else { applyData(JSON.parse(JSON.stringify(m))); if (!manual) toast('Atualizado com o outro aparelho'); }
    }
    SY.dirty = false; SY.cfg.last = Date.now(); saveSyCfg();
    syStatus('Sincronizado às ' + hhmm(SY.cfg.last));
  } catch (e) {
    SY.dirty = true;
    if (e.off) syStatus('Sem internet: salvo neste aparelho');
    else if (e.status === 401) syStatus('Token recusado pelo GitHub: confira em Ajustes');
    else if (e.status === 404) { SY.cfg.gist = null; saveSyCfg(); syStatus('O Gist sumiu. Toque em Conectar em Ajustes'); }
    else if (e.status === 403 || e.status === 429) syStatus('GitHub pediu uma pausa. Tento de novo daqui a pouco');
    else syStatus('Falha ao sincronizar (' + (e.status || 'erro') + ')');
  } finally {
    SY.busy = false;
    if (SY.again) { SY.again = false; syncSoon(1500); }
  }
}
function syncSoon(ms = 4000) { if (!SY.cfg.token || !SY.cfg.gist) return; SY.dirty = true; clearTimeout(SY.t); SY.t = setTimeout(() => syncNow(), ms); }

async function syncConnect(token) {
  token = (token || '').trim();
  if (!token) return syStatus('Cole o token primeiro');
  SY.cfg = { token }; syStatus('Conectando…');
  try {
    let gist = null;
    for (let page = 1; page <= 5 && !gist; page++) {
      const list = await gh('/gists?per_page=100&page=' + page);
      gist = list.find(g => g.description === GIST_DESC && g.files?.[GIST_FILE])?.id;
      if (list.length < 100) break;
    }
    if (!gist) { flushSave(); gist = (await gh('/gists', { method:'POST', body:JSON.stringify({ description:GIST_DESC, public:false, files:JSON.parse(gistBody(dataOf())).files }) })).id; }
    SY.cfg.gist = gist; saveSyCfg();
    await syncNow(true);
    if (SY.cfg.gist) toast('Sincronização ligada');
    if ($('#sy-box')) $('#sy-box').outerHTML = syncBox();
  } catch (e) {
    SY.cfg = {}; saveSyCfg();
    syStatus(e.off ? 'Sem internet agora' : e.status === 401 ? 'Token inválido. Confira se copiou inteiro' : e.status === 403 || e.status === 404 ? 'Esse token não tem permissão para Gists' : 'Não consegui conectar (' + (e.status || 'erro') + ')');
  }
}
function syncOff() { SY.cfg = {}; saveSyCfg(); clearTimeout(SY.t); syStatus('Salvo neste aparelho'); if ($('#sy-box')) $('#sy-box').outerHTML = syncBox(); }

function syncBox() {
  const on = !!(SY.cfg.token && SY.cfg.gist);
  return `<div class="fld" id="sy-box"><span>Sincronização entre aparelhos</span>
    ${on ? `<p class="hint" style="margin:0 0 6px">Ligada. Seus dados vão para um Gist secreto no seu GitHub e voltam nos outros aparelhos conectados com o mesmo token. <b id="sy-status">${esc(SY.msg || (SY.cfg.last ? 'Sincronizado às ' + hhmm(SY.cfg.last) : ''))}</b></p>
      <div class="sw"><button type="button" class="btn" style="width:auto;border-width:1px" id="sy-now">Sincronizar agora</button><button type="button" class="btn" style="width:auto;border-width:1px" id="sy-off">Desligar neste aparelho</button></div>`
    : `<p class="hint" style="margin:0 0 6px">Grátis e sem servidor que “dorme”: o Rumo guarda uma cópia num Gist secreto do seu GitHub. 1) Crie um token em <a href="https://github.com/settings/tokens/new?scopes=gist&description=Rumo" target="_blank" rel="noopener">github.com/settings/tokens</a> marcando só <b>gist</b> (em Expiration, escolha <b>No expiration</b>). 2) Cole aqui e toque em Conectar. 3) Faça o mesmo em cada aparelho.</p>
      <input id="sy-token" class="in" type="password" autocomplete="off" spellcheck="false" placeholder="ghp_…">
      <div><button type="button" class="btn" id="sy-go" style="margin-top:8px">Conectar</button> <b id="sy-status" class="hint">${esc(SY.msg && !on ? SY.msg : '')}</b></div>`}</div>`;
}
addEventListener('online', () => syncSoon(500));
setInterval(() => { if (!document.hidden) syncNow(); }, 90000);

/* ================= domínio: tarefas ================= */
const boardsSorted = () => Object.values(S.boards).sort((a, b) => (a.order || 0) - (b.order || 0));
const curBoard = () => S.boards[S.ui.board] || boardsSorted()[0] || null;
const isDoneCol = (b, cid) => !!b?.cols.find(c => c.id === cid)?.done;
const isDone = t => !!t.doneAt || isDoneCol(S.boards[t.board], t.col);
const quick = t => t.impact >= 4 && t.effort <= 2;
/* XP da tarefa: o impacto pesa mais, o esforço um pouco. Cartão simples vale pouco (7 a 10 XP), para criar
   cartões pequenos à vontade sem "acabar o jogo"; tarefa grande e importante vale até 4 vezes mais. */
const calcXp = t => t.parent ? 2 + t.effort * 2 // subtarefa: o impacto é da principal, então vale só o esforço (4 a 12 XP)
  : 2 + t.impact * 3 + t.effort * 2 + (t.focus ? 5 : 0);
const XPV = 2; // versão da regra de XP: ao mudar, as tarefas já concluídas são recalculadas
const keyOf = t => (S.boards[t.board]?.key || 'T') + '-' + (t.num || '?');
const ratio = t => t.impact / t.effort;

const CMP = {
  valor: (a, b) => b.impact - a.impact || a.effort - b.effort || (a.order || 0) - (b.order || 0)
};
/* Ordenação em camadas, como no Notion: a 1ª regra decide; empatou, passa para a 2ª, e assim por diante.
   Sem nenhuma regra, vale a ordem manual (arrastar). */
const SORTF = {
  impact: { n:'Impacto', v:t => t.impact, d:['Maior → menor', 'Menor → maior'] },
  effort: { n:'Esforço', v:t => t.effort, d:['Maior → menor', 'Menor → maior'] },
  ratio:  { n:'Impacto ÷ esforço', v:ratio, d:['Maior → menor', 'Menor → maior'] },
  due:    { n:'Prazo', v:t => t.due || null, d:['Mais distante primeiro', 'Mais próximo primeiro'] },
  created:{ n:'Data de criação', v:t => t.created || 0, d:['Mais nova primeiro', 'Mais antiga primeiro'] },
  title:  { n:'Título', v:t => t.title.toLocaleLowerCase('pt-BR'), d:['Z → A', 'A → Z'] },
  xp:     { n:'XP', v:calcXp, d:['Maior → menor', 'Menor → maior'] },
  status: { n:'Status', v:t => S.boards[t.board]?.cols.findIndex(c => c.id === t.col) ?? 0, d:['Última coluna primeiro', 'Primeira coluna primeiro'] },
  num:    { n:'Código', v:t => t.num || 0, d:['Maior → menor', 'Menor → maior'] }
};
const SORT_PRE = [
  ['Maior impacto, menor esforço', [{ f:'impact', d:'desc' }, { f:'effort', d:'asc' }]],
  ['Melhor impacto ÷ esforço', [{ f:'ratio', d:'desc' }, { f:'impact', d:'desc' }]],
  ['Prazo mais próximo', [{ f:'due', d:'asc' }, { f:'impact', d:'desc' }, { f:'effort', d:'asc' }]],
  ['Ordem manual', []]
];
// campos criados pelo usuário também ordenam: chave "cf:<id>"
const CF_DIRS = { scale:['Maior → menor', 'Menor → maior'], num:['Maior → menor', 'Menor → maior'], date:['Mais distante primeiro', 'Mais próximo primeiro'],
  text:['Z → A', 'A → Z'], select:['Z → A', 'A → Z'], url:['Z → A', 'A → Z'], check:['Marcados primeiro', 'Desmarcados primeiro'] };
function fdef(k) {
  if (SORTF[k]) return SORTF[k];
  if (!String(k).startsWith('cf:')) return null;
  const f = fieldById(k.slice(3)); if (!f) return null;
  return { n:f.name, d:CF_DIRS[f.type] || CF_DIRS.text, v:t => {
    const v = t.f?.[f.id];
    if (f.type === 'check') return v ? 1 : 0;
    if (v == null || v === '') return null;
    return f.type === 'scale' || f.type === 'num' ? +v : f.type === 'date' ? v : String(v).toLocaleLowerCase('pt-BR');
  } };
}
const defDir = k => { const f = k.startsWith('cf:') ? fieldById(k.slice(3)) : null; return ['due', 'title', 'effort', 'status', 'num'].includes(k) || (f && ['date', 'text', 'select', 'url'].includes(f.type)) ? 'asc' : 'desc'; };
const allSortFields = () => [...Object.entries(SORTF).map(([k, f]) => [k, f.n]), ...fieldsOf(curBoard()).map(f => ['cf:' + f.id, f.name])];
const sorts = () => (S.ui.sorts || []).filter(s => fdef(s.f));
function cmpSorts(list = sorts()) {
  return (a, b) => {
    for (const s of list) {
      const f = fdef(s.f), x = f.v(a), y = f.v(b);
      if (x === y) continue;
      if (x == null) return 1; if (y == null) return -1;           // sem prazo vai sempre para o fim
      const c = typeof x === 'string' ? x.localeCompare(y, 'pt-BR') : x - y;
      if (c) return s.d === 'desc' ? -c : c;
    }
    return (a.order || 0) - (b.order || 0);
  };
}
/* ---- filtros, como no Notion: regras "campo + condição + valor", todas valem juntas. Guardados por quadro. ---- */
const FOPS = {
  text:[['has', 'contém'], ['not', 'não contém'], ['empty', 'está vazio'], ['full', 'não está vazio']],
  num:[['ge', 'é maior ou igual a'], ['le', 'é menor ou igual a'], ['eq', 'é igual a'], ['ne', 'é diferente de'], ['empty', 'está vazio'], ['full', 'não está vazio']],
  select:[['is', 'é'], ['isnt', 'não é'], ['empty', 'está vazio'], ['full', 'não está vazio']],
  multi:[['has', 'contém'], ['not', 'não contém'], ['empty', 'está vazio'], ['full', 'não está vazio']],
  date:[['late', 'já passou'], ['week', 'nos próximos 7 dias'], ['before', 'é antes de'], ['after', 'é depois de'], ['on', 'é no dia'], ['empty', 'está vazio'], ['full', 'não está vazio']],
  check:[['yes', 'marcado'], ['no', 'desmarcado']]
};
const NOVAL = ['empty', 'full', 'late', 'week', 'yes', 'no'];
function filtFields() {
  const b = curBoard(), tags = [...new Set(Object.values(S.tasks).flatMap(t => t.tags))].sort();
  const base = [
    ['title', 'Título', 'text', t => t.title],
    ['status', 'Status', 'select', t => t.col, () => (b?.cols || []).map(c => [c.id, c.name])],
    ['tags', 'Tags', 'multi', t => t.tags, () => tags.map(g => [g, g])],
    ['impact', 'Impacto', 'num', t => t.impact],
    ['effort', 'Esforço', 'num', t => t.effort],
    ['ratio', 'Valor (impacto ÷ esforço)', 'num', ratio],
    ['due', 'Prazo', 'date', t => t.due || null],
    ['created', 'Criada em', 'date', t => t.created ? dk(t.created) : null],
    ['focus', 'Foco da semana', 'check', t => !!t.focus],
    ['done', 'Concluída', 'check', t => isDone(t)],
    ['quick', 'Vitória rápida', 'check', t => quick(t)],
    ['notes', 'Notas', 'text', t => t.notes],
    ['xp', 'XP', 'num', calcXp]
  ];
  const kind = { scale:'num', num:'num', text:'text', url:'text', select:'select', date:'date', check:'check' };
  return [...base, ...fieldsOf(b).map(f => ['cf:' + f.id, f.name, kind[f.type] || 'text', t => { const v = t.f?.[f.id]; return f.type === 'check' ? !!v : v == null || v === '' ? null : v; },
    f.type === 'select' ? () => (f.opts || []).map(o => [o, o]) : null])];
}
const fKey = () => curBoard()?.id || '_';
const filters = () => { const all = filtFields(); return ((S.ui.filt || {})[fKey()] || []).filter(r => all.some(f => f[0] === r.f)); };
function setFilters(l) { S.ui.filt = { ...(S.ui.filt || {}), [fKey()]:l }; saveUi(); render(); }
function passF(t, r) {
  const fd = filtFields().find(f => f[0] === r.f); if (!fd) return true;
  const [, , type, get] = fd, v = get(t), w = r.v;
  if (!NOVAL.includes(r.op) && (w == null || w === '')) return true;          // regra ainda sem valor: não filtra
  const empty = v == null || v === '' || (Array.isArray(v) && !v.length);
  switch (r.op) {
    case 'empty': return empty; case 'full': return !empty;
    case 'yes': return !!v; case 'no': return !v;
    case 'has': return type === 'multi' ? (v || []).includes(w) : String(v || '').toLowerCase().includes(String(w).toLowerCase());
    case 'not': return type === 'multi' ? !(v || []).includes(w) : !String(v || '').toLowerCase().includes(String(w).toLowerCase());
    case 'is': return v === w; case 'isnt': return v !== w;
    case 'ge': return !empty && +v >= +w; case 'le': return !empty && +v <= +w;
    case 'eq': return !empty && +v === +w; case 'ne': return empty || +v !== +w;
    case 'late': return !empty && v < dk(Date.now()) && !isDone(t);
    case 'week': return !empty && v >= dk(Date.now()) && v <= dk(addDays(Date.now(), 7));
    case 'before': return !empty && v < w; case 'after': return !empty && v > w; case 'on': return v === w;
  }
  return true;
}
const fDesc = r => {
  const fd = filtFields().find(f => f[0] === r.f); if (!fd) return '';
  const op = (FOPS[fd[2]].find(o => o[0] === r.op) || [, ''])[1];
  let w = r.v; if (fd[4] && w) w = (fd[4]().find(o => o[0] === w) || [, w])[1]; if (fd[2] === 'date' && w) w = fmtD(parseDk(w));
  return `${fd[1]} ${op}${NOVAL.includes(r.op) ? '' : ' ' + (w ?? '…')}`;
};
function drawFilt() {
  const all = filtFields(), l = filters();
  const valIn = (r, i, fd) => {
    if (NOVAL.includes(r.op)) return '<span></span>';
    const at = `data-fvv="${i}" aria-label="Valor do filtro ${i + 1}"`;
    if (fd[4]) return `<select class="in" ${at}><option value="">Escolha…</option>${opts(fd[4](), r.v)}</select>`;
    if (fd[2] === 'date') return `<input type="date" class="in" ${at} value="${esc(r.v || '')}">`;
    if (fd[2] === 'num') return `<input type="number" class="in" ${at} value="${esc(r.v ?? '')}" inputmode="decimal" placeholder="valor">`;
    return `<input class="in" ${at} value="${esc(r.v || '')}" placeholder="texto">`;
  };
  $('#filtpop').innerHTML = `${ptabs('f')}<div class="ph"><b>Filtrar</b><span class="hint">Mostra só o que passa em todas as regras${curBoard() ? ' (vale para ' + esc(curBoard().name) + ')' : ''}.</span></div>
    ${S.ui.view === 'matriz' || S.ui.view === 'lista' ? `<label class="toggle fp-all"><input type="checkbox" id="fp-all" ${S.ui.all ? 'checked' : ''}> Todos os quadros</label>` : ''}
    <div class="srows">${l.map((r, i) => { const fd = all.find(f => f[0] === r.f); return `<div class="srow frow" data-i="${i}">
      <select class="in" data-ff aria-label="Campo do filtro ${i + 1}">${opts(all.map(f => [f[0], f[1]]), r.f)}</select>
      <select class="in" data-fo aria-label="Condição do filtro ${i + 1}">${opts(FOPS[fd[2]], r.op)}</select>
      ${valIn(r, i, fd)}
      <button type="button" class="ib" data-fx aria-label="Remover filtro ${i + 1}">${ic('x')}</button></div>`; }).join('') || '<p class="hint" style="margin:4px 0">Nenhum filtro: aparece tudo.</p>'}</div>
    <div class="sacts"><button type="button" class="ghostbtn" data-fadd>+ Adicionar filtro</button>${l.length ? `<button type="button" class="ghostbtn" data-fclr>${ic('trash')} Limpar filtros</button>` : ''}</div>`;
}
const fNew = f => { const fd = filtFields().find(x => x[0] === f); return { f, op:FOPS[fd[2]][0][0], v:'' }; };
const sortSummary = () => { const l = sorts(); return l.length ? l.map(s => fdef(s.f).n + (s.d === 'desc' ? ' ↓' : ' ↑')).join(', ') : 'Ordem manual'; };
function matches(t) {
  const q = S.ui.q.trim().toLowerCase();
  if (!filters().every(r => passF(t, r))) return false;
  if (!q) return S.ui.arch || !archived(t);
  return (t.title + ' ' + t.notes + ' ' + t.tags.join(' ') + ' ' + keyOf(t)).toLowerCase().includes(q);
}
/* subtarefas (como no Jira): uma tarefa pode ter filhas, só um nível. A filha é uma tarefa normal,
   com status, XP e cartão próprios, e guarda o id da principal em t.parent. */
const kidsOf = t => Object.values(S.tasks).filter(x => x.parent === t.id).sort((a, b) => (a.created || 0) - (b.created || 0) || (a.num || 0) - (b.num || 0));
const parentOf = t => (t.parent && S.tasks[t.parent]) || null;
function kidProg(t) { const k = kidsOf(t); return { n:k.length, d:k.filter(isDone).length }; }
const sbar = (d, n, w = 'subtarefas concluídas') => `<span class="sbar" title="${d} de ${n} ${w}"><i style="width:${n ? d / n * 100 : 0}%"></i></span><b class="sbn">${d}/${n}</b>`;
function colTasks(b, c) {
  const subc = cardOpt().subc;
  const l = Object.values(S.tasks).filter(t => t.board === b.id && t.col === c.id && (subc || !parentOf(t)) && matches(t));
  if (c.done) return l.sort((x, y) => (y.doneAt || 0) - (x.doneAt || 0) || (y.order || 0) - (x.order || 0));
  return l.sort(cmpSorts());
}
function newTask(b, colId, raw) {
  const p = parseQuick(raw);
  if (!p.title) return null;
  if (p.board && p.board !== b.id) { b = S.boards[p.board]; colId = null; }
  const col = colId || b.cols.find(c => !c.done)?.id || b.cols[0]?.id;
  const max = Math.max(0, ...Object.values(S.tasks).filter(t => t.col === col).map(t => t.order || 0));
  b.seq = (b.seq || 0) + 1;
  S.boards[b.id] = b;
  return normTask({ id:rid(), board:b.id, col, title:p.title, impact:p.impact || 3, effort:p.effort || 3, tags:p.tags,
    due:p.due || '', order:max + 1, num:b.seq, created:Date.now() });
}
// adicionar de fora (atalho do iPhone, endereço com ?add=): cada linha vira uma tarefa
function quickAdd(txt) {
  const b = curBoard(); if (!b || !String(txt || '').trim()) return null;
  const t = newTask(b, null, txt); if (!t) return null;
  S.tasks[t.id] = t; return t;
}
function parseQuick(s) {
  const o = { tags:[] };
  s = String(s || '')
    .replace(/(^|\s)#([\p{L}\p{N}_-]+)/gu, (m, a, t) => { o.tags.push(sameTag(t.toLowerCase())); return a; })
    .replace(/(^|\s)!([1-5])(?=\s|$)/g, (m, a, n) => { o.impact = +n; return a; })
    .replace(/(^|\s)~([1-5])(?=\s|$)/g, (m, a, n) => { o.effort = +n; return a; })
    .replace(/(^|\s)@(hoje|amanh[ãa])(?=\s|$)/giu, (m, a, w) => { o.due = dk(addDays(startOfDay(Date.now()), /^hoje$/i.test(w) ? 0 : 1)); return a; })
    .replace(/(^|\s)\+(\p{L}[\p{L}\p{N}_-]*)/gu, (m, a, w) => { const b = boardsSorted().find(x => fold(x.name).replace(/\s/g, '').startsWith(fold(w))); if (!b) return m; o.board = b.id; return a; });
  o.title = s.replace(/\s+/g, ' ').trim();
  return o;
}
/* move a cópia t para a coluna; cuida de concluir/reabrir. Devolve XP ganho. */
function moveTask(t, colId, order) {
  const b = S.boards[t.board];
  const fromDone = isDoneCol(b, t.col), toDone = isDoneCol(b, colId);
  if (!fromDone && toDone) t.prevCol = t.col;
  t.col = colId;
  if (order != null) t.order = order;
  if (toDone && !fromDone && !t.doneAt) { t.doneAt = Date.now(); t.xp = calcXp(t); return t.xp; }
  if (!toDone && t.doneAt) { t.doneAt = null; t.xp = 0; }
  return 0;
}
function toggleDone(id, at) {
  const before = clone(S.tasks[id]); const t = clone(before); const b = S.boards[t.board];
  const lv = stats().level;
  let gained = 0;
  if (isDone(t)) {
    const back = t.prevCol && b.cols.some(c => c.id === t.prevCol && !c.done) ? t.prevCol : b.cols.find(c => !c.done)?.id;
    if (back && isDoneCol(b, t.col)) moveTask(t, back); else { t.doneAt = null; t.xp = 0; }
    putTask(t); toast('Tarefa reaberta', () => putTask(before));
  } else {
    const dc = b.cols.find(c => c.done);
    if (dc) gained = moveTask(t, dc.id); else { t.doneAt = Date.now(); t.xp = calcXp(t); gained = t.xp; }
    putTask(t); reward(gained, lv, at, () => putTask(before));
  }
}
function reward(gained, lvBefore, at, undo) {
  if (!gained) return;
  burst(at, '+' + gained + ' XP');
  const lv = stats().level;
  if (lv > lvBefore) toast(`Nível ${lv}! Agora você é ${lvlName(lv)}`, undo);
  else toast(`Concluída · +${gained} XP${REPMSG ? ' · ' + REPMSG : ''}`, undo);
  REPMSG = '';
}

/* ================= domínio: hábitos ================= */
const habitsSorted = () => Object.values(S.habits).sort((a, b) => (a.order || 0) - (b.order || 0));
const wd = ts => (new Date(ts).getDay() + 6) % 7; // 0 = segunda
/* frequência: 'dia' (padrão), 'semana' ou 'mes'. Nos de semana e mês a meta vale para o período inteiro
   (ex.: investir 1x no mês); o registro continua por dia, e o período soma os dias. */
const hfreq = h => h.freq === 'semana' || h.freq === 'mes' ? h.freq : 'dia';
const periodic = h => hfreq(h) !== 'dia';
const FREQ_TXT = { dia:'por dia', semana:'por semana', mes:'por mês' };
// diários entram na conta de cada dia; os de semana e mês têm a própria conta
const sched = (h, ts) => !periodic(h) && (h.days || [0,1,2,3,4,5,6]).includes(wd(ts)) && dk(ts) >= dk(h.created || 0);
const hval = (h, key) => +(h.log?.[key] || 0);
const hdone = (h, key) => hval(h, key) >= (h.target || 1);
function pRange(h, ts) {
  const f = hfreq(h), d = new Date(startOfDay(ts));
  if (f === 'semana') { const a = weekStart(ts); return [a, addDays(a, 6)]; }
  if (f === 'mes') return [new Date(d.getFullYear(), d.getMonth(), 1).getTime(), new Date(d.getFullYear(), d.getMonth() + 1, 0).getTime()];
  return [d.getTime(), d.getTime()];
}
function pval(h, ts) {
  if (!periodic(h)) return hval(h, dk(ts));
  const [a, b] = pRange(h, ts), ka = dk(a), kb = dk(b); let n = 0;
  for (const [k, v] of Object.entries(h.log || {})) if (k >= ka && k <= kb) n += +v || 0;
  return n;
}
const pdone = (h, ts) => pval(h, ts) >= (h.target || 1);
// dias em que a meta foi batida (nos de semana e mês, o dia em que o período fechou a meta): é aí que entra o XP
function hReached(h) {
  const tg = h.target || 1, ks = Object.keys(h.log || {}).sort();
  if (!periodic(h)) return ks.filter(k => +h.log[k] >= tg);
  const out = []; let cur = null, n = 0, hit = false;
  for (const k of ks) {
    const p = dk(pRange(h, parseDk(k).getTime())[0]);
    if (p !== cur) { cur = p; n = 0; hit = false; }
    n += +h.log[k] || 0;
    if (!hit && n >= tg) { hit = true; out.push(k); }
  }
  return out;
}
// sequência dos de semana e mês: períodos seguidos com a meta batida (o período atual só conta depois de batido)
function pStreak(h) {
  let n = 0, p = pRange(h, Date.now())[0];
  for (let i = 0; i < 600; i++) {
    if (dk(pRange(h, p)[1]) < dk(h.created || 0)) break;
    if (pdone(h, p)) n++; else if (i) break;
    p = pRange(h, addDays(p, -1))[0];
  }
  return n;
}
function pBest(h) {
  let best = 0, cur = 0, p = pRange(h, h.created || Date.now())[0]; const now = pRange(h, Date.now())[0];
  for (let i = 0; p <= now && i < 600; i++) {
    if (pdone(h, p)) best = Math.max(best, ++cur); else if (p !== now) cur = 0;
    p = addDays(pRange(h, p)[1], 1);
  }
  return best;
}
const streakTxt = (h, n) => hfreq(h) === 'mes' ? n + (n > 1 ? ' meses' : ' mês') : hfreq(h) === 'semana' ? n + (n > 1 ? ' semanas' : ' semana') : n + (n > 1 ? ' dias' : ' dia');
function hStreak(h) {
  if (periodic(h)) return pStreak(h);
  let n = 0, d = startOfDay(Date.now());
  for (let i = 0; i < 1500; i++, d = addDays(d, -1)) {
    if (dk(d) < dk(h.created || 0)) break;
    if (!sched(h, d)) continue;
    if (hdone(h, dk(d))) n++; else if (i === 0) continue; else break;
  }
  return n;
}
function hBest(h) {
  if (periodic(h)) return pBest(h);
  let best = 0, cur = 0, d = startOfDay(h.created || Date.now()); const end = startOfDay(Date.now());
  for (let i = 0; d <= end && i < 3000; i++, d = addDays(d, 1)) {
    if (!sched(h, d)) continue;
    if (hdone(h, dk(d))) { cur++; best = Math.max(best, cur); } else if (d !== end) cur = 0;
  }
  return best;
}
function hDayPct(ts) {
  const hs = habitsSorted().filter(h => sched(h, ts)); if (!hs.length) return null;
  return hs.reduce((s, h) => s + Math.min(1, hval(h, dk(ts)) / (h.target || 1)), 0) / hs.length;
}
function bumpHabit(id, key, delta) {
  const before = clone(S.habits[id]); const h = clone(before); const lv = stats().level;
  h.log = h.log || {};
  const at = parseDk(key).getTime(), wasDone = pdone(h, at);
  // desfazer num hábito de semana ou mês tira do último dia com registro no período
  if (delta < 0 && periodic(h) && !hval(h, key)) {
    const [a, b] = pRange(h, at), last = Object.keys(h.log).filter(k => k >= dk(a) && k <= dk(b) && hval(h, k)).sort().pop();
    if (last) key = last;
  }
  const v = Math.max(0, hval(h, key) + delta);
  if (v) h.log[key] = v; else delete h.log[key];
  putHabit(h);
  return { gained: !wasDone && pdone(h, at) ? HABIT_XP : 0, lv, undo: () => putHabit(before) };
}

/* ================= estatísticas e gamificação ================= */
// nível n começa em 150·n·(n−1) XP: nível 2 com 300, nível 5 com 3.000, nível 10 com 13.500
const levelOf = xp => Math.floor((1 + Math.sqrt(1 + xp / 37.5)) / 2);
const lvlXp = n => 150 * n * (n - 1);
function quests(done, habitDays, perfectDays) {
  const days = new Set([...done.map(t => dk(t.doneAt)), ...habitDays]).size;
  return [
    { id:'qw', name:'Vitórias rápidas', desc:'Conclua 3 tarefas de alto impacto e pouco esforço', cur:done.filter(quick).length, goal:3, xp:40 },
    { id:'eq', name:'Equilíbrio', desc:'Conclua tarefas em 2 quadros diferentes', cur:new Set(done.map(t => t.board)).size, goal:2, xp:40 },
    { id:'big', name:'Golpe certeiro', desc:'Conclua uma tarefa de impacto enorme (5)', cur:done.filter(t => t.impact === 5).length, goal:1, xp:30 },
    { id:'foc', name:'Foco total', desc:'Conclua 3 tarefas marcadas como foco da semana', cur:done.filter(t => t.focus).length, goal:3, xp:50 },
    { id:'hab', name:'Dias perfeitos', desc:'Cumpra todos os hábitos do dia em 3 dias', cur:perfectDays, goal:3, xp:50 },
    { id:'cst', name:'Constância', desc:'Faça algo (tarefa ou hábito) em 5 dias diferentes', cur:days, goal:5, xp:60 }
  ].map(q => ({ ...q, ok:q.cur >= q.goal }));
}
let STC = null;
function stats() {
  if (STC) return STC;
  const now = Date.now(), ws = weekStart(now);
  const done = Object.values(S.tasks).filter(t => t.doneAt);
  const hs = habitsSorted();
  const weeks = {};
  const W = k => weeks[k] || (weeks[k] = { tasks:[], hxp:0, gxp:0, hdays:new Set(), perfect:0 });
  for (const g of Object.values(S.goals)) if (g.doneAt && g.xp) W(weekStart(g.doneAt)).gxp += g.xp;
  for (const k of Object.keys(S.profile.revs || {})) W(weekStart(parseDk(k).getTime())).rxp = REVIEW_XP;
  for (const t of done) W(weekStart(t.doneAt)).tasks.push(t);
  // hábitos: XP por dia cumprido e dias perfeitos
  const dayDone = {}; // key -> {sched, done}
  for (const h of hs) for (const k of hReached(h)) { const w = W(weekStart(parseDk(k).getTime())); w.hxp += HABIT_XP; w.hdays.add(k); }
  if (hs.length) {
    const first = Math.min(...hs.map(h => startOfDay(h.created || now)));
    for (let d = first, i = 0; d <= startOfDay(now) && i < 3000; d = addDays(d, 1), i++) {
      const sc = hs.filter(h => sched(h, d)); if (!sc.length) continue;
      const k = dk(d), ok = sc.every(h => hdone(h, k));
      dayDone[k] = ok;
      if (ok) W(weekStart(d)).perfect++;
    }
  }
  let total = 0, weeksHit = 0;
  for (const [k, w] of Object.entries(weeks)) {
    w.qs = quests(w.tasks, [...w.hdays], w.perfect);
    w.bonus = w.qs.filter(q => q.ok).reduce((s, q) => s + q.xp, 0);
    w.xp = w.tasks.reduce((s, t) => s + (t.xp || 0), 0) + w.hxp + (w.gxp || 0) + (w.rxp || 0) + w.bonus;
    total += w.xp;
    if (w.xp >= S.profile.goal) weeksHit++;
  }
  const cw = weeks[ws] || { tasks:[], hxp:0, hdays:new Set(), perfect:0, qs:quests([], [], 0), bonus:0, xp:0 };
  const daysXp = Array.from({ length:7 }, (_, i) => {
    const d0 = addDays(ws, i), k = dk(d0);
    const tx = cw.tasks.filter(t => dk(t.doneAt) === k).reduce((s, t) => s + t.xp, 0);
    const hx = hs.filter(h => hReached(h).includes(k)).length * HABIT_XP;
    return tx + hx;
  });
  const byBoard = {};
  for (const t of cw.tasks) byBoard[t.board] = (byBoard[t.board] || 0) + t.xp;
  // sequência: dias com qualquer conclusão
  const act = new Set(done.map(t => dk(t.doneAt)));
  for (const w of Object.values(weeks)) for (const k of w.hdays) act.add(k);
  let streak = 0, d = startOfDay(now);
  if (!act.has(dk(d))) d = addDays(d, -1);
  while (act.has(dk(d))) { streak++; d = addDays(d, -1); }
  const sortedDays = [...act].sort(); let best = 0, run = 0, prev = null;
  for (const k of sortedDays) { const t = parseDk(k).getTime(); run = prev != null && dk(addDays(prev, 1)) === k ? run + 1 : 1; best = Math.max(best, run); prev = t; }
  const level = levelOf(total);
  STC = { total, level, from:lvlXp(level), to:lvlXp(level + 1), week:cw, ws, daysXp, byBoard, streak, best,
    doneCount:done.length, qwCount:done.filter(quick).length, weeksHit, habitBest:Math.max(0, ...hs.filter(h => !periodic(h)).map(hBest)),
    perfectTotal:Object.values(dayDone).filter(Boolean).length };
  return STC;
}
function badges(st) {
  return [
    ['Primeiro passo', 'Conclua 1 tarefa', st.doneCount >= 1, 'sprout'],
    ['Dezena', 'Conclua 10 tarefas', st.doneCount >= 10, 'leaf'],
    ['Meia centena', 'Conclua 50 tarefas', st.doneCount >= 50, 'flower'],
    ['Centena', 'Conclua 100 tarefas', st.doneCount >= 100, 'sun'],
    ['Caçador de atalhos', '10 vitórias rápidas', st.qwCount >= 10, 'sun'],
    ['Embalado', '3 dias seguidos', st.best >= 3, 'heart'],
    ['Imparável', '7 dias seguidos', st.best >= 7, 'heart'],
    ['Hábito firme', 'Um hábito por 7 dias', st.habitBest >= 7, 'drop'],
    ['Dia perfeito', 'Todos os hábitos num dia', st.perfectTotal >= 1, 'flower'],
    ['Semana cheia', 'Bata a meta semanal', st.weeksHit >= 1, 'mush'],
    ['Nível 5', 'Chegue ao nível 5', st.level >= 5, 'moon'],
    ['Nível 10', 'Chegue ao nível 10', st.level >= 10, 'book']
  ];
}
const ring = (pct, label, size = 56) => {
  const n = 6, pad = 5, inner = size - pad * 2, bh = inner / n, f = Math.round(Math.max(0, Math.min(1, pct)) * n);
  let r = '';
  for (let i = 0; i < n; i++) r += `<rect x="${pad}" y="${(pad + inner - (i + 1) * bh + 1).toFixed(1)}" width="${inner}" height="${(bh - 2).toFixed(1)}" style="fill:${i < f ? 'var(--acc)' : 'var(--card2)'}"/>`;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" aria-hidden="true">
    <rect x="1.5" y="1.5" width="${size - 3}" height="${size - 3}" style="fill:var(--panel);stroke:var(--edge)" stroke-width="3"/>${r}
    <text x="50%" y="52%" text-anchor="middle" dominant-baseline="central" style="font-size:${Math.round(size * .36)}px">${label}</text></svg>`;
};

/* ================= tema ================= */
function lum(hex) {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
}
function isNight() {
  const m = S.profile.mode, t = document.documentElement.dataset.theme;
  return m === 'dark' || (m !== 'light' && (t === 'dark' || (!t && matchMedia('(prefers-color-scheme: dark)').matches)));
}
function applyTheme() {
  const p = S.profile, body = document.body;
  body.classList.toggle('m-light', p.mode === 'light');
  body.classList.toggle('m-dark', p.mode === 'dark');
  body.classList.toggle('dense', !!p.dense);
  body.classList.toggle('extra', !!p.extra);
  body.classList.toggle('noxp', !cardOpt().xp);
  body.classList.toggle('noside', !!S.ui.noside);
  body.style.setProperty('--acc', p.acc);
  body.style.setProperty('--acc-ink', lum(p.acc) > .45 ? '#16171b' : '#ffffff');
  const b = curBoard(), view = S.ui.view, home = HOMEV.includes(view);
  const key = home ? (p.homeBg || 'bosque') : b?.bg, th = thOf(key);
  let mode = home ? (p.homeMode || 'cor') : (b?.bgMode || 'cor');
  const img = mode === 'imagem' && !home ? getImg(b.id) : null;
  if (mode === 'imagem' && !img) mode = 'cor';
  const m = $('#main');
  m.className = 'bg-' + mode;
  const v = { '--field':th.field, '--sky1':th.sky[0], '--sky2':th.sky[1], '--h1':th.h[0], '--h2':th.h[1], '--h3':th.h[2], '--tree':th.tree, '--sun':th.sun };
  for (const k in v) m.style.setProperty(k, v[k]);
  const bgi = $('#bgimg'), want = mode + key + (img ? img.length : '') + isNight();
  if (bgi.dataset.k !== want) {
    bgi.dataset.k = want;
    const set = u => { if (bgi.dataset.k === want) bgi.style.backgroundImage = u ? `url("${u}")` : ''; };
    if (!window.PX) set(img);
    else if (mode === 'cor') set(PX.grass());
    else if (mode === 'paisagem') PX.scene(th, isNight(), set);
    else if (b?.imgPx === false) set(img);
    else PX.pixelate(img, set);
  }
  document.querySelector('meta[name=theme-color]').content = mode === 'paisagem' ? th.sky[0] : th.field;
}
const tagColor = t => { let h = 0; for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 997; return EARTH[h % EARTH.length]; };
/* imagens de fundo próprias: guardadas à parte, por quadro */
const imgKey = id => 'rumo.img.' + id;
const IMGC = {};
function getImg(id) { if (!(id in IMGC)) { try { IMGC[id] = localStorage.getItem(imgKey(id)); } catch { IMGC[id] = null; } } return IMGC[id]; }
function setImg(id, data) {
  try { if (data) localStorage.setItem(imgKey(id), data); else localStorage.removeItem(imgKey(id)); IMGC[id] = data; return true; }
  catch { toast('Imagem grande demais para guardar. Tente outra menor.'); return false; }
}
function shrinkImage(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const sc = Math.min(1, 1600 / Math.max(im.width, im.height));
      const c = document.createElement('canvas'); c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', .78));
    };
    im.onerror = () => { URL.revokeObjectURL(url); rej(); };
    im.src = url;
  });
}

/* ================= render ================= */
let rq = 0, drag = null, pend = false;
function render() { STC = null; if (rq) return; rq = requestAnimationFrame(() => { rq = 0; if (drag) { pend = true; return; } draw(); }); }
function draw() {
  STC = null;
  if (!S.profile.extra && EXTRAV.includes(S.ui.view)) S.ui.view = 'quadro';
  const b = curBoard();
  if (b) S.ui.board = b.id;
  applyTheme();
  drawSide(); drawTop();
  const view = $('#view');
  const a = document.activeElement;
  const keep = a && a.id && view.contains(a) ? { id:a.id, v:a.value, s:a.selectionStart } : null;
  const scr = { x:$('#cols')?.scrollLeft, tx:$('#tblw')?.scrollLeft, y:view.scrollTop, lists:{} };
  view.querySelectorAll('.list').forEach(l => scr.lists[l.dataset.c] = l.scrollTop);
  const v = S.ui.view;
  view.className = v === 'quadro' && b ? 'board' : '';
  view.innerHTML = !Object.keys(S.boards).length && !S.started ? vWelcome()
    : v === 'hoje' ? vToday() : v === 'lista' ? vList() : v === 'matriz' ? vMatrix() : v === 'semana' ? vWeek() : v === 'habitos' ? vHabits() : v === 'metas' ? vGoals() : vBoard();
  if ($('#cols') && scr.x != null) $('#cols').scrollLeft = scr.x;
  updDots();
  if ($('#tblw') && scr.tx) $('#tblw').scrollLeft = scr.tx;
  placeLMenu();
  view.scrollTop = scr.y || 0;
  view.querySelectorAll('.list').forEach(l => { if (scr.lists[l.dataset.c]) l.scrollTop = scr.lists[l.dataset.c]; });
  if (keep) { const n = document.getElementById(keep.id); if (n) { n.value = keep.v; n.focus({ preventScroll:true }); try { n.setSelectionRange(keep.s, keep.s); } catch {} } }
  saveUi();
}
function drawSide() {
  const st = stats(), cur = S.ui.board;
  $('#player').innerHTML = `${ring((st.total - st.from) / (st.to - st.from), st.level)}
    <b>${lvlName(st.level)}</b>
    <small>${st.total} XP · faltam ${st.to - st.total} para o nível ${st.level + 1}</small>
    <small>Semana: ${st.week.xp}/${S.profile.goal} XP${st.streak ? ` · ${st.streak} dia${st.streak > 1 ? 's' : ''} seguidos` : ''}</small>`;
  $('#boards').innerHTML = boardsSorted().map(b => {
    const n = Object.values(S.tasks).filter(t => t.board === b.id && !isDone(t)).length;
    const bg = thOf(b.bg).field;
    return `<button type="button" data-b="${esc(b.id)}" aria-current="${b.id === cur && !HOMEV.includes(S.ui.view)}"><span class="dot" style="background:${bg}"></span><span class="nm">${esc(b.name)}</span><span class="ct">${n}</span></button>`;
  }).join('') + `<button type="button" data-v="habitos" aria-current="${S.ui.view === 'habitos'}"><span class="dot" style="background:${HC[1]}"></span><span class="nm">Hábitos</span><span class="ct">${habitsSorted().filter(h => periodic(h) ? !pdone(h, Date.now()) : sched(h, Date.now()) && !hdone(h, dk(Date.now()))).length}</span></button>`
    + `<button type="button" data-v="metas" aria-current="${S.ui.view === 'metas'}"><span class="dot" style="background:#c99a3a"></span><span class="nm">Metas</span><span class="ct">${goalsOf('ano', thisYear()).filter(g => g.st !== 'feita').length || ''}</span></button>`;
}
function drawTop() {
  const v = S.ui.view, b = curBoard(), st = stats();
  $('#bname').textContent = v === 'hoje' ? 'Hoje' : v === 'semana' ? 'Sua semana' : v === 'habitos' ? 'Hábitos' : v === 'metas' ? 'Metas' : (b?.name || 'Rumo');
  document.querySelectorAll('#tabs button,#bnav button[data-v]').forEach(x => x.setAttribute('aria-current', x.dataset.v === v));
  $('#lvchip').innerHTML = `${ic('trophy')}Nv ${st.level}`;
  const showSort = v === 'quadro' || v === 'lista', n = sorts().length;
  $('#sort').parentElement.hidden = !showSort; if (!showSort) closePop();
  $('#sortlbl').textContent = sortSummary();
  $('#sort').title = 'Ordenar e exibir: ' + sortSummary();
  $('#sort').dataset.n = n || '';
  if (!$('#sortpop').hidden) drawPop();
  $('.search').hidden = HOMEV.includes(v);
  const fl = showSort || v === 'matriz' ? filters() : [];
  $('.filtw').hidden = !(showSort || v === 'matriz'); if ($('.filtw').hidden) closeFilt();
  const nOn = fl.filter(r => NOVAL.includes(r.op) || (r.v != null && r.v !== '')).length;
  $('#filt').dataset.n = nOn || ''; $('#filt span').textContent = nOn ? `Filtros (${nOn})` : 'Filtrar';
  $('#tagbar').innerHTML = fl.map((r, i) => !NOVAL.includes(r.op) && (r.v == null || r.v === '') ? '' : `<span class="fpill"><button type="button" data-fpo>${esc(fDesc(r))}</button><button type="button" data-fpx="${i}" aria-label="Tirar filtro">✕</button></span>`).join('');
  if (!$('#filtpop').hidden && !$('#filtpop').contains(document.activeElement)) drawFilt();
  $('#add span').textContent = v === 'habitos' ? 'Hábito' : v === 'metas' ? 'Meta' : 'Tarefa';
}

function cardHtml(t) {
  const done = isDone(t), b = S.boards[t.board];
  const due = t.due ? parseDk(t.due) : null, late = due && !done && due.getTime() < startOfDay(Date.now());
  const ck = t.checks.length ? `<span>${t.checks.filter(c => c.d).length}/${t.checks.length}</span>` : '';
  const o = cardOpt();
  const meter = (n, cls, lab) => `<span class="mt ${cls}" title="${esc(lab)} ${n} de 5"><em>${esc(lab)}</em><b>${n}</b><i style="--v:${n}"></i></span>`;
  const chips = (t.focus ? `<span class="chip" style="background:#5a3418">${sp('flower', 1)}Foco</span>` : '') + (quick(t) ? `<span class="chip qw">${sp('sun', 1)}Vitória rápida</span>` : '')
    + (o.tags ? t.tags.map(g => `<span class="chip" style="background:${tagColor(g)}" data-tag="${esc(g)}">${esc(g)}</span>`).join('') : '');
  const xp = done ? (t.xp ? '+' + t.xp + ' XP' : '') : calcXp(t) + ' XP';
  const par = parentOf(t), kp = o.sub ? kidProg(t) : { n:0 };
  const foot = (o.key ? `<span class="key">${esc(keyOf(t))}</span>` : '') + (o.imp ? meter(t.impact, 'mi', 'Impacto') : '') + (o.eff ? meter(t.effort, 'me', 'Esforço') : '')
    + fieldsOf(b).filter(f => f.card && t.f?.[f.id] != null && t.f[f.id] !== '').map(f => { const v = t.f[f.id];
        return f.type === 'scale' ? meter(v, 'mc', f.name) : f.type === 'check' ? `<span class="cfv">✓ ${esc(f.name)}</span>`
          : `<span class="cfv"><em>${esc(f.name)}</em> ${esc(f.type === 'date' ? fmtD(parseDk(v)) : f.type === 'url' ? v.replace(/^https?:\/\/(www\.)?/, '').slice(0, 24) : String(v))}</span>`; }).join('')
    + (o.due && due ? `<span class="due${late ? ' late' : ''}">${fmtD(due)}${t.rep ? ' ↻' : ''}</span>` : t.rep ? '<span class="due">↻</span>' : '') + (o.ck ? ck : '') + (o.xp && xp ? `<span class="xp">${xp}</span>` : '');
  return `<article class="card${done ? ' done' : ''}" data-t="${esc(t.id)}" tabindex="0" aria-label="${esc(t.title)}">
    ${chips ? `<div class="chips">${chips}</div>` : ''}
    ${par ? `<div class="cpar">↳ ${esc(keyOf(par))} · ${esc(par.title)}</div>` : ''}
    <div class="cm"><button type="button" class="chk" data-act="chk" aria-label="${done ? 'Reabrir' : 'Concluir'}">${ic('check')}</button><p>${esc(t.title)}</p></div>
    ${kp.n ? `<div class="csub">${sbar(kp.d, kp.n)}</div>` : ''}
    ${foot ? `<div class="cf">${foot}</div>` : ''}
  </article>`;
}
/* ---- novo cartão no próprio quadro, como no Notion: nome em cima e as propriedades logo abaixo ---- */
let DR = null;
const newDraft = col => ({ col, title:'', impact:0, effort:0, due:'', tags:[], f:{}, open:null });
function draftHtml(b) {
  const d = DR, o = d.open;
  const row = (k, icon, label, val, editor) => editor != null
    ? `<div class="drow on"><span class="fi">${icon}</span><span class="dl">${esc(label)}</span>${editor}</div>`
    : `<button type="button" class="drow" data-dro="${esc(k)}"><span class="fi">${icon}</span>${val ? `<span class="dl">${esc(label)}</span>${val}` : `<span class="add">Adicionar ${esc(label.toLowerCase())}</span>`}</button>`;
  const tags = [...new Set(Object.values(S.tasks).flatMap(t => t.tags))].sort();
  const cfRow = f => {
    const v = d.f[f.id], k = 'cf:' + f.id, has = v != null && v !== '';
    const show = f.type === 'scale' ? (has ? bar5(v, 'mc') : '') : f.type === 'check' ? (v ? '✓' : '') : has ? `<span>${esc(f.type === 'date' ? fmtD(parseDk(v)) : String(v))}</span>` : '';
    if (o !== k || f.type === 'check') return row(k, FICON[f.type] || '#', f.name, show);
    if (f.type === 'scale') return row(k, FICON.scale, f.name, '', scaleHtml('dr:' + k, v, SCL_N));
    const typ = { num:'number', date:'date', url:'url' }[f.type] || 'text';
    return row(k, FICON[f.type] || '#', f.name, '', `<input id="dr-cf-${esc(f.id)}" data-drf="${esc(f.id)}" class="pin" type="${typ}" value="${esc(has ? v : '')}" ${f.type === 'select' ? `list="dl-${esc(f.id)}"` : ''} placeholder="Enter confirma">${f.type === 'select' ? `<datalist id="dl-${esc(f.id)}">${(f.opts || []).map(x => `<option value="${esc(x)}">`).join('')}</datalist>` : ''}`);
  };
  return `<div class="card draft" data-draft>
    <div class="cm"><span class="chk" aria-hidden="true"></span><input id="dr-title" class="dt" placeholder="Digite um nome…" value="${esc(d.title)}" autocomplete="off" enterkeyhint="done" aria-label="Nome da nova tarefa"></div>
    <div class="dprops">
      ${row('impact', '▮', 'Impacto', d.impact ? bar5(d.impact, 'mi') : '', o === 'impact' ? scaleHtml('dr:impact', d.impact, IMP) : null)}
      ${row('effort', '▮', 'Esforço', d.effort ? bar5(d.effort, 'me') : '', o === 'effort' ? scaleHtml('dr:effort', d.effort, EFF) : null)}
      ${row('due', '◷', 'Prazo', d.due ? `<span>${fmtD(parseDk(d.due))}</span>` : '', o === 'due' ? `<input id="dr-due" type="date" class="pin" value="${esc(d.due)}">` : null)}
      ${row('tags', '◈', 'Tags', d.tags.map(g => `<span class="chip" style="background:${tagColor(g)}">${esc(g)}</span>`).join(''), o === 'tags' ? `${d.tags.map(g => `<span class="chip" style="background:${tagColor(g)}">${esc(g)}</span>`).join('')}<input id="dr-tag" class="pin" list="dl-drtags" placeholder="tag e Enter"><datalist id="dl-drtags">${tags.map(g => `<option value="${esc(g)}">`).join('')}</datalist>` : null)}
      ${fieldsOf(b).map(cfRow).join('')}
    </div>
    <div class="dacts"><button type="button" class="ghostbtn" data-dr="open">↗ Abrir como página</button><span class="hint">Enter cria · Esc cancela</span></div>
  </div>`;
}
function draftTask() {
  const b = curBoard(); if (!b || !DR) return null;
  const t = newTask(b, DR.col, DR.title); if (!t) return null;
  if (DR.impact) t.impact = DR.impact; if (DR.effort) t.effort = DR.effort; if (DR.due) t.due = DR.due;
  t.tags = [...new Set([...t.tags, ...DR.tags])];
  if (Object.keys(DR.f).length) t.f = { ...DR.f };
  if (isDoneCol(b, t.col)) { t.doneAt = Date.now(); t.xp = calcXp(t); }
  return t;
}
function createDraft(keepGoing) {
  const t = draftTask(); if (!t) { $('#dr-title')?.focus(); return null; }
  const col = DR.col; const inp = $('#dr-title'); if (inp) inp.value = '';
  DR = keepGoing ? newDraft(col) : null;
  putTask(t); return t;
}
function draftSet(k, v) {
  if (k === 'impact' || k === 'effort') DR[k] = v;
  else if (k.startsWith('cf:')) { const id = k.slice(3); if (v == null || v === '' || DR.f[id] === v) delete DR.f[id]; else DR.f[id] = v; }
  DR.open = null; render(); setTimeout(() => $('#dr-title')?.focus({ preventScroll:true }), 30);
}
function vBoard() {
  const b = curBoard();
  if (!b) return vWelcome();
  return `<div id="cols">${b.cols.map(c => {
    const ts = colTasks(b, c);
    return `<div class="col" data-c="${esc(c.id)}">
      <div class="colh">${c.done ? sp('leaf', 1, 'done-mark') : ''}<b>${esc(c.name)}</b><span class="n">${ts.length}</span><button type="button" class="ib" data-act="colmenu" aria-label="Opções da coluna">${ic('more')}</button></div>
      <div class="list" data-c="${esc(c.id)}">${ts.map(cardHtml).join('')}${c.done ? archBtn(t => t.board === b.id && t.col === c.id) : ''}</div>
      ${DR && DR.col === c.id ? draftHtml(b) : `<button type="button" class="addcard" data-act="newcard" data-c="${esc(c.id)}">+ Nova tarefa</button>`}
    </div>`;
  }).join('')}<button type="button" class="addcol" data-act="addcol">+ Nova coluna</button></div>
  <div class="cdots" aria-hidden="true">${b.cols.map(() => '<i></i>').join('')}<i class="cadd"></i></div>`;
}
// no celular: qual fase está na tela (o quadro anda uma fase por vez)
function colIdx() {
  const c = $('#cols'); if (!c) return 0;
  const f = c.querySelector('.col'); if (!f) return 0;
  const step = f.getBoundingClientRect().width + parseFloat(getComputedStyle(c).columnGap || 0);
  return Math.round(c.scrollLeft / step);
}
function updDots() {
  const d = document.querySelectorAll('.cdots i'); if (!d.length) return;
  const i = Math.min(colIdx(), d.length - 1); d.forEach((x, k) => x.classList.toggle('on', k === i));
}
function archBtn(where) {
  if (S.ui.q.trim()) return '';
  const n = Object.values(S.tasks).filter(t => where(t) && archived(t) && filters().every(r => passF(t, r))).length;
  return n ? `<button type="button" class="archbtn" data-act="arch">${S.ui.arch ? 'Esconder as antigas' : `Ver ${n} concluída${n > 1 ? 's' : ''} há mais de ${archDays()} dias`}</button>` : '';
}
function listTasks() {
  let l = Object.values(S.tasks).filter(t => (S.ui.all || t.board === S.ui.board) && matches(t));
  if (S.ui.hideDone) l = l.filter(t => !isDone(t));
  const c = cmpSorts();
  return l.sort((a, b) => isDone(a) - isDone(b) || c(a, b));
}
/* ---- lista: tabela no estilo Notion; cada coluna ordena, some ou aparece ---- */
const bar5 = (n, c) => `<span class="mt ${c}"><b>${n}</b><i style="--v:${n}"></i></span>`;
const colNameOf = t => S.boards[t.board]?.cols.find(c => c.id === t.col)?.name || '—';
function listCols() {
  const fd = d => d ? fmtD(parseDk(d)) : '';
  const base = [
    ['title', 'Tarefa', 'title', t => { const kp = kidProg(t); return `<span class="lt">${parentOf(t) ? '<span class="lsub">↳</span> ' : ''}${t.focus ? sp('flower', 1) + ' ' : ''}${esc(t.title)}</span>${kp.n ? ` <span class="lsb">${sbar(kp.d, kp.n)}</span>` : ''}`; }],
    ['key', 'Código', 'num', t => `<span class="key">${esc(keyOf(t))}</span>`],
    ['status', 'Status', 'status', t => `<span class="pill${isDone(t) ? ' ok' : ''}">${esc(S.ui.all ? S.boards[t.board]?.name + ' · ' : '')}${esc(colNameOf(t))}</span>`],
    ['impact', 'Impacto', 'impact', t => bar5(t.impact, 'mi')],
    ['effort', 'Esforço', 'effort', t => bar5(t.effort, 'me')],
    ['ratio', 'Valor', 'ratio', t => `<span class="score">${ratio(t).toFixed(1)}</span>`],
    ['due', 'Prazo', 'due', t => { const d = t.due ? parseDk(t.due) : null; return d ? `<span class="due${!isDone(t) && d.getTime() < startOfDay(Date.now()) ? ' late' : ''}">${fmtD(d)}</span>` : ''; }],
    ['tags', 'Tags', null, t => t.tags.map(g => `<span class="chip" style="background:${tagColor(g)}">${esc(g)}</span>`).join(' ')],
    ['created', 'Criada em', 'created', t => t.created ? fmtD(new Date(t.created)) : ''],
    ['xp', 'XP', 'xp', t => `<span class="xp">${isDone(t) ? (t.xp ? '+' + t.xp : '') : calcXp(t)}</span>`]
  ];
  const cf = fieldsOf(curBoard()).map(f => ['cf:' + f.id, f.name, 'cf:' + f.id, t => {
    const v = t.f?.[f.id]; if (v == null || v === '') return '';
    if (f.type === 'scale') return bar5(v, 'mc');
    if (f.type === 'check') return v ? '✓' : '';
    if (f.type === 'date') return fd(v);
    if (f.type === 'url') return `<a href="${esc(v)}" target="_blank" rel="noopener" class="plink">${esc(String(v).replace(/^https?:\/\/(www\.)?/, '').slice(0, 28))}</a>`;
    return esc(String(v));
  }]);
  return [...base, ...cf];
}
const LHIDE_DEF = ['key', 'created', 'xp'];
const lhidden = () => S.ui.lhide || LHIDE_DEF;
function vList() {
  const l = listTasks(), all = listCols(), hid = lhidden(), cols = all.filter(c => c[0] === 'title' || !hid.includes(c[0]));
  const ss = sorts();
  const arrow = k => { const i = ss.findIndex(x => x.f === k); return i < 0 ? '' : `<span class="sa">${ss[i].d === 'desc' ? '↓' : '↑'}${ss.length > 1 ? i + 1 : ''}</span>`; };
  return `<div class="panel">
    <div class="lhead"><h2>Lista${S.ui.all ? ' de todos os quadros' : ''}</h2><button type="button" class="ghostbtn mnew" data-act="newtask">+ Nova tarefa</button>
      <label class="toggle"><input type="checkbox" id="opt-all" ${S.ui.all ? 'checked' : ''}> Todos os quadros</label>
      <label class="toggle"><input type="checkbox" id="opt-hide" ${S.ui.hideDone ? 'checked' : ''}> Ocultar concluídas</label>${S.ui.hideDone ? '' : archBtn(t => S.ui.all || t.board === S.ui.board)}</div>
    <div class="tblw" id="tblw"><table class="tbl">
      <thead><tr>${cols.map(([k, n]) => `<th class="c-${esc(k.replace(':', '_'))}"><button type="button" class="th" data-lc="${esc(k)}" aria-haspopup="menu">${esc(n)}${arrow(k)}</button></th>`).join('')}
        <th class="c-plus"><button type="button" class="th" data-lc="+" aria-label="Mostrar colunas ou criar campo" title="Colunas e campos">+</button></th></tr></thead>
      <tbody>${l.map(t => `<tr data-t="${esc(t.id)}" tabindex="0" class="${isDone(t) ? 'isdone' : ''}">${cols.map(([k, , , r]) => `<td class="c-${esc(k.replace(':', '_'))}">${r(t)}</td>`).join('')}<td></td></tr>`).join('')}</tbody>
    </table>${l.length ? '' : '<div class="empty">Nada por aqui. Crie uma tarefa ou ajuste os filtros.</div>'}</div></div>`;
}
let LM = null;   // menu aberto de uma coluna: { k }
function lmenuHtml() {
  const all = listCols(), hid = lhidden();
  if (LM.k === '+') return `<b class="mh">Colunas</b>${all.filter(c => c[0] !== 'title').map(([k, n]) => `<label class="mi"><input type="checkbox" data-lshow="${esc(k)}" ${hid.includes(k) ? '' : 'checked'}> ${esc(n)}</label>`).join('')}
    <b class="mh">Novo campo em ${esc(curBoard()?.name || '')}</b>
    <div class="mnew"><input class="pin" id="lm-name" placeholder="Nome (ex.: Urgência)"><select class="pin" id="lm-type">${Object.entries(FTYPES).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select><button type="button" class="btn ok" id="lm-go">Criar</button></div>`;
  const c = all.find(x => x[0] === LM.k); if (!c) return '';
  const sk = c[2], f = sk && fdef(sk), inS = sorts().find(x => x.f === sk);
  return `<b class="mh">${esc(c[1])}</b>${f ? `<button type="button" class="mi" data-lsort="asc">↑ ${esc(f.d[1])}</button><button type="button" class="mi" data-lsort="desc">↓ ${esc(f.d[0])}</button>${inS ? `<button type="button" class="mi" data-lsort="off">✕ Tirar da ordenação</button>` : ''}` : '<span class="mi hint">Essa coluna não ordena</span>'}
    ${c[0] !== 'title' ? `<button type="button" class="mi" data-lhide="${esc(c[0])}">◌ Ocultar coluna</button>` : ''}
    ${c[0].startsWith('cf:') ? `<span class="mi hint">Renomeie ou apague o campo abrindo uma tarefa</span>` : ''}`;
}
function placeLMenu() {
  let m = $('#lmenu');
  if (!LM || S.ui.view !== 'lista') { if (m) m.hidden = true; return; }
  const btn = document.querySelector(`[data-lc="${CSS.escape(LM.k)}"]`); if (!btn) { LM = null; if (m) m.hidden = true; return; }
  if (!m) { m = document.createElement('div'); m.id = 'lmenu'; m.className = 'pop lmenu'; m.setAttribute('role', 'menu'); document.body.appendChild(m); m.addEventListener('click', lmenuClick); m.addEventListener('change', lmenuChange); m.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'lm-name') lmenuClick({ target:$('#lm-go') }); }); }
  if (m.hidden || m.dataset.k !== LM.k) { m.innerHTML = lmenuHtml(); m.dataset.k = LM.k; }   // aberto: só reposiciona, sem apagar o que está sendo digitado
  m.hidden = false;
  const r = btn.getBoundingClientRect(), w = Math.min(300, innerWidth - 16);
  m.style.width = w + 'px'; m.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
  m.style.top = Math.min(r.bottom + 6, innerHeight - m.offsetHeight - 8) + 'px';
}
function closeLMenu() { LM = null; placeLMenu(); const m = $('#lmenu'); if (m) m.dataset.k = ''; }
function lmenuClick(e) {
  const el = e.target;
  const so = el.closest('[data-lsort]');
  if (so) {
    const sk = listCols().find(x => x[0] === LM.k)[2], l = sorts().filter(x => x.f !== sk);
    if (so.dataset.lsort !== 'off') l.unshift({ f:sk, d:so.dataset.lsort });   // vira a 1ª regra; as outras continuam como desempate
    closeLMenu(); return setSorts(l);
  }
  const h = el.closest('[data-lhide]'); if (h) { S.ui.lhide = [...new Set([...lhidden(), h.dataset.lhide])]; closeLMenu(); saveUi(); return render(); }
  if (el.closest('#lm-go')) {
    const name = $('#lm-name').value.trim(), b = curBoard(); if (!name || !b) return $('#lm-name').focus();
    const f = { id:'f' + rid(), name:name.slice(0, 40), type:$('#lm-type').value, card:false };
    setBoardFields(b, [...fieldsOf(b), f]); S.ui.lhide = lhidden().filter(k => k !== 'cf:' + f.id); saveUi();
    toast(`Campo “${f.name}” criado. Preencha abrindo uma tarefa.`); return;
  }
}
function lmenuChange(e) {
  const k = e.target.dataset.lshow; if (!k) return;
  S.ui.lhide = e.target.checked ? lhidden().filter(x => x !== k) : [...new Set([...lhidden(), k])]; saveUi(); render();
}
function vMatrix() {
  const l = Object.values(S.tasks).filter(t => (S.ui.all || t.board === S.ui.board) && !isDone(t) && matches(t)).sort(CMP.valor);
  const Q = [
    ['win', 'Vitórias rápidas', 'Alto impacto, pouco esforço: faça primeiro.', t => t.impact >= 3 && t.effort <= 2],
    ['big', 'Grandes apostas', 'Alto impacto, muito esforço: planeje e quebre em partes.', t => t.impact >= 3 && t.effort > 2],
    ['fill', 'Pequenas tarefas', 'Pouco impacto, pouco esforço: encaixe nos intervalos.', t => t.impact < 3 && t.effort <= 2],
    ['pit', 'Repensar', 'Pouco impacto, muito esforço: delegue, adie ou corte.', t => t.impact < 3 && t.effort > 2]
  ];
  return `<div class="lhead onfield"><label class="toggle"><input type="checkbox" id="opt-all" ${S.ui.all ? 'checked' : ''}> Todos os quadros</label></div>
    <button type="button" class="ghostbtn mnew" data-act="newtask">+ Nova tarefa</button>
  <div class="mx"><div class="ax y"><span>Impacto ↑</span></div>${Q.map(([k, n, d, f]) => {
    const ts = l.filter(f);
    return `<section class="q ${k}"><h3>${sp(['sun', 'sprout', 'leaf', 'mush'][Q.findIndex(q => q[0] === k)], 2)}${n}<span>${ts.length}</span></h3><p>${d}</p>
      ${ts.map(t => `<button type="button" class="qi" data-t="${esc(t.id)}"><span class="t">${esc(t.title)}</span><span class="ie">I${t.impact} · E${t.effort}</span></button>`).join('')}</section>`;
  }).join('')}<div></div><div class="ax x"><span>Esforço →</span></div></div>`;
}
function vWeek() {
  const st = stats(), w = st.week, goal = S.profile.goal;
  const mx = Math.max(goal / 5, ...st.daysXp, 1), today = wd(Date.now());
  const wsD = new Date(st.ws), weD = new Date(addDays(st.ws, 6));
  const focus = Object.values(S.tasks).filter(t => t.focus && (!isDone(t) || (t.doneAt && t.doneAt >= st.ws)));
  const sugg = Object.values(S.tasks).filter(t => !isDone(t) && !t.focus).sort(CMP.valor).slice(0, 5);
  const bmax = Math.max(1, ...Object.values(st.byBoard));
  const hxpWeek = w.hxp || 0;
  return `<div class="wk">
    <section class="hero">
      <div class="garden"><img class="px" src="${window.PX ? PX.garden(w.xp / goal) : ''}" width="160" height="192" alt="Seu jardim: ${stage(w.xp / goal)}"><small>${stage(w.xp / goal)}</small></div>
      <div class="goal"><div class="big">${w.xp}<span> / ${goal} XP nesta semana</span></div>
        <div class="bar"><i style="width:${Math.min(100, w.xp / goal * 100)}%"></i></div>
        <small style="color:var(--mute)">${fmtD(wsD)} a ${fmtD(weD)}${w.bonus ? ` · ${w.bonus} XP de desafios` : ''}${hxpWeek ? ` · ${hxpWeek} XP de hábitos` : ''}</small></div>
      <div class="side3"><div class="streak">${ring((st.total - st.from) / (st.to - st.from), st.level, 52)}<div><b style="font-size:19px">${lvlName(st.level)}</b><small>${st.total} XP · faltam ${st.to - st.total}</small></div></div>
        <div class="streak">${sp('sun', 3)}<div><b>${st.streak}</b><small>dia${st.streak === 1 ? '' : 's'} seguido${st.streak === 1 ? '' : 's'} · recorde ${st.best}</small></div></div></div>
    </section>
    ${reviewCard(true)}
    <section class="focus"><h2>${sp('flower', 2)}Foco da semana<small>+5 XP cada</small></h2>
      ${focus.map(t => `<div class="fitem${isDone(t) ? ' isdone' : ''}"><button type="button" class="chk" data-fdone="${esc(t.id)}" aria-label="Concluir" style="${isDone(t) ? 'background:#18b26b;border-color:#18b26b;color:#fff' : ''}">${ic('check')}</button><button type="button" class="t" data-t="${esc(t.id)}">${esc(t.title)}<br><span class="b">${esc(S.boards[t.board]?.name || '')}</span></button></div>`).join('') || '<p style="color:var(--mute);margin:0">Escolha até 5 tarefas para focar. Elas valem mais XP.</p>'}
      ${sugg.length ? `<div class="sub">Sugestões por impacto e esforço</div>${sugg.map(t => `<div class="fitem"><button type="button" class="t" data-t="${esc(t.id)}">${esc(t.title)}<br><span class="b">${esc(S.boards[t.board]?.name || '')} · I${t.impact} E${t.effort}</span></button><button type="button" class="sb" data-focus="${esc(t.id)}">+ Foco</button></div>`).join('')}` : ''}
    </section>
    <section class="days"><h2>XP por dia<small>meta diária ≈ ${Math.round(goal / 5)} XP</small></h2>
      <div class="dbars">${st.daysXp.map((x, i) => `<div class="dbar${i === today ? ' today' : ''}"><span class="v">${x || ''}</span><div class="b" style="height:${Math.max(4, x / mx * 100)}%"><i style="height:${x ? 100 : 0}%"></i></div><small>${DSEM[i]}</small></div>`).join('')}</div></section>
    <details class="wmore"${S.ui.wmore ? ' open' : ''}><summary><b>Mais da semana</b><small>desafios ${w.qs.filter(q => q.ok).length}/${w.qs.length} · conquistas ${badges(st).filter(x => x[2]).length}/${badges(st).length} · equilíbrio</small></summary>
      <div class="wk wk2">
    <section class="quests"><h2>Desafios da semana<small>${w.qs.filter(q => q.ok).length}/${w.qs.length} completos</small></h2>
      ${w.qs.map(q => `<div class="qst${q.ok ? ' ok' : ''}"><div><b>${q.name}</b><br><small>${q.desc} · ${Math.min(q.cur, q.goal)}/${q.goal}</small></div><span class="rw">${q.ok ? '✓ ' : ''}+${q.xp} XP</span><div class="bar"><i style="width:${Math.min(100, q.cur / q.goal * 100)}%"></i></div></div>`).join('')}</section>
    <section class="balance"><h2>Equilíbrio da semana</h2>
      ${boardsSorted().map(b => { const x = st.byBoard[b.id] || 0; const bg = thOf(b.bg).field; return `<div class="brow"><span>${esc(b.name)}</span><div class="bar"><i style="width:${x / bmax * 100}%;background:${bg}"></i></div><b>${x} XP</b></div>`; }).join('')}
      <div class="brow"><span>Hábitos</span><div class="bar"><i style="width:${Math.min(100, hxpWeek / bmax * 100)}%;background:${HC[1]}"></i></div><b>${hxpWeek} XP</b></div>
    </section>
    <section class="badges"><h2>${sp('sun', 2)}Conquistas<small>${badges(st).filter(x => x[2]).length}/${badges(st).length}</small></h2>
      <div class="bgrid">${badges(st).map(([n, d, on, icn]) => `<div class="badge${on ? ' on' : ''}"><span class="md">${sp(on ? icn : 'seed', 3)}</span><b>${n}</b><small>${d}</small></div>`).join('')}</div></section>
      </div></details>
  </div>`;
}
function habCard(h, sel) {
  const key = dk(sel);
  const per = periodic(h), v = per ? pval(h, sel) : hval(h, key), tg = h.target || 1, done = v >= tg, pct = Math.min(100, v / tg * 100), s = hStreak(h);
  const when = hfreq(h) === 'semana' ? ' nesta semana' : hfreq(h) === 'mes' ? ' em ' + new Date(sel).toLocaleDateString('pt-BR', { month:'long' }) : '';
  return `<div class="hab${done ? ' ok' : ''}" style="--hc:${esc(h.color)}"><i class="fill" style="width:${pct}%"></i>
  <span class="hic">${sp(h.icon || 'leaf', 2)}</span><button type="button" class="hmain" data-hedit="${esc(h.id)}"><b>${esc(h.name)}</b><small>${tg > 1 ? `${v}/${tg}${h.unit ? ' ' + esc(h.unit) : ''}${when}` : (done ? 'Feito' : 'A fazer') + when}</small></button>
  <span class="hst">${s ? sp('sun', 1) + streakTxt(h, s) : ''}</span>
  ${tg > 1 && v > 0 && !done ? `<button type="button" class="hbtn mn" data-hinc="${esc(h.id)}" data-k="${key}" data-d="-1" aria-label="Diminuir">${ic('minus')}</button>` : ''}
  <button type="button" class="hbtn" data-hinc="${esc(h.id)}" data-k="${key}" data-d="${done ? (tg > 1 ? -(h.step || 1) : -1) : (h.step || 1)}" aria-label="${done ? 'Desfazer' : 'Marcar'}">${ic(done ? 'check' : 'plus')}</button></div>`;
}
function vHabits() {
  const hs = habitsSorted(), today = startOfDay(Date.now());
  const sel = S.ui.hday && S.ui.hday <= dk(today) ? parseDk(S.ui.hday).getTime() : today;
  const key = dk(sel), ws = weekStart(sel);
  const strip = Array.from({ length:7 }, (_, i) => {
    const d = addDays(ws, i), p = hDayPct(d), fut = d > today;
    return `<button type="button" class="hd${d === sel ? ' sel' : ''}" data-hday="${dk(d)}" ${fut ? 'disabled' : ''}><small>${DSEM[i]}</small>${ring(p ?? 0, new Date(d).getDate(), 34)}</button>`;
  }).join('');
  const todays = hs.filter(h => sched(h, sel));
  const card = h => habCard(h, sel);
  const cards = todays.map(card).join('');
  // de semana e mês: aparecem em todo dia do período, numa lista própria
  const live = h => dk(pRange(h, sel)[1]) >= dk(h.created || 0);
  const wk = hs.filter(h => hfreq(h) === 'semana' && live(h)), mo = hs.filter(h => hfreq(h) === 'mes' && live(h));
  const pgroup = (list, title) => list.length ? `<h3 class="hh hh2">${title}<small>${list.filter(h => pdone(h, sel)).length}/${list.length} feitos</small></h3><div class="habs">${list.map(card).join('')}</div>` : '';
  // relatório semanal
  const days = Array.from({ length:7 }, (_, i) => addDays(ws, i));
  let sc = 0, dn = 0, total = 0;
  const rows = hs.map(h => {
    if (periodic(h)) {
      const cells = days.map(d => `<td><span class="sq" style="--hc:${esc(h.color)};opacity:${hval(h, dk(d)) ? 1 : .16}"></span></td>`).join('');
      if (hReached(h).some(k => k >= dk(ws) && k <= dk(addDays(ws, 6)))) total++;
      return `<tr><th>${esc(h.name)} <small class="hfq">${h.target || 1}× ${FREQ_TXT[hfreq(h)]}</small></th>${cells}<td>${pdone(h, hfreq(h) === 'mes' ? Math.min(addDays(ws, 6), today) : ws) ? sp('flower', 1) : ''}</td></tr>`;
    }
    let all = true, any = false;
    const cells = days.map(d => {
      const k = dk(d);
      if (!sched(h, d)) return `<td><span class="sq off"></span></td>`;
      const p = Math.min(1, hval(h, k) / (h.target || 1));
      if (d <= today) { sc++; any = true; if (p >= 1) { dn++; total++; } else all = false; }
      return `<td><span class="sq" style="--hc:${esc(h.color)};opacity:${p >= 1 ? 1 : p > 0 ? .45 : .16}"></span></td>`;
    }).join('');
    return `<tr><th>${esc(h.name)}</th>${cells}<td>${any && all ? sp('flower', 1) : ''}</td></tr>`;
  }).join('');
  const perfectDays = days.filter(d => d <= today && hs.some(h => sched(h, d)) && hs.filter(h => sched(h, d)).every(h => hdone(h, dk(d))));
  const best = Math.max(0, ...hs.filter(h => !periodic(h)).map(hBest)); // em dias: só os diários
  const SUG = HSUG;
  return `<div class="hb">
    <section class="hcol">
      <div class="hweek"><button type="button" class="ib" data-hweek="-7" aria-label="Semana anterior">${ic('left')}</button>
        <div class="hstrip">${strip}</div>
        <button type="button" class="ib" data-hweek="7" aria-label="Próxima semana" ${addDays(ws, 7) > today ? 'disabled' : ''}>${ic('right')}</button></div>
      <h2 class="hh">${sel === today ? 'Hoje' : new Date(sel).toLocaleDateString('pt-BR', { weekday:'long', day:'numeric', month:'long' })}<small>${todays.filter(h => hdone(h, key)).length}/${todays.length} feitos · +${HABIT_XP} XP cada</small></h2>
      <div class="habs">${cards || (hs.length ? '<p class="hnone">Nenhum hábito diário para este dia.</p>' : '')}</div>
      ${pgroup(wk, 'Nesta semana')}${pgroup(mo, 'Neste mês')}
      ${hs.length < 3 ? `<div class="hsug"><span>Comece com um destes:</span>${SUG.filter(s => !hs.some(h => h.name === s[0])).map((s, i) => `<button type="button" data-sug="${HSUG.findIndex(x => x[0] === s[0])}">${sp(s[5], 1)} ${s[0]}</button>`).join('')}</div>` : ''}
      <button type="button" class="ghostbtn hnew" data-act="hnew">+ Novo hábito</button>
    </section>
    <section class="hrep">
      <h2 class="hh">Relatório da semana<small>${fmtD(new Date(ws))} a ${fmtD(new Date(addDays(ws, 6)))}</small></h2>
      ${hs.length ? `<div class="scroll"><table class="hgrid"><thead><tr><th></th>${DSEM.map(d => `<th>${d[0]}</th>`).join('')}<th></th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="hstats"><div><b style="color:var(--acc)">${sc ? Math.round(dn / sc * 100) : 0}<span>%</span></b><small>Cumprido</small></div>
        <div><b style="color:#5bb8e8">${perfectDays.length}<span>d</span></b><small>Dias perfeitos</small></div>
        <div><b style="color:#18b26b">${total}</b><small>Feitos</small></div>
        <div><b style="color:#f5a35b">${best}<span>d</span></b><small>Melhor sequência</small></div></div>` : '<p class="hnone">Crie hábitos para ver o relatório semanal.</p>'}
    </section>
  </div>`;
  /* SUG é lido no clique via a mesma lista */
}

/* ================= Hoje: o que importa no dia ================= */
function vToday() {
  const now = Date.now(), today = startOfDay(now), tk = dk(today), st = stats();
  const open = Object.values(S.tasks).filter(t => !isDone(t));
  const late = open.filter(t => t.due && t.due < tk).sort((a, b) => a.due.localeCompare(b.due));
  const due = open.filter(t => t.due === tk).sort(CMP.valor);
  const seen = new Set([...late, ...due].map(t => t.id));
  const focus = open.filter(t => t.focus && !seen.has(t.id)).sort(CMP.valor);
  const doneToday = Object.values(S.tasks).filter(t => t.doneAt && t.doneAt >= today).sort((a, b) => b.doneAt - a.doneAt);
  const hs = habitsSorted(), live = h => dk(pRange(h, today)[1]) >= dk(h.created || 0);
  const hDay = hs.filter(h => sched(h, today)), hPer = hs.filter(h => periodic(h) && live(h));
  const hLeft = hDay.filter(h => !hdone(h, tk)).length + hPer.filter(h => !pdone(h, today)).length;
  const days = Math.round((today - parseDk(tk).getTime()) / 864e5);
  const dueTxt = t => { if (t.due === tk) return 'hoje'; const n = Math.round((today - parseDk(t.due).getTime()) / 864e5) + days; return n === 1 ? 'venceu ontem' : `atrasada há ${n} dias`; };
  const row = t => `<div class="fitem"><button type="button" class="chk" data-fdone="${esc(t.id)}" aria-label="Concluir ${esc(t.title)}">${ic('check')}</button><button type="button" class="t" data-t="${esc(t.id)}">${esc(t.title)}<br><span class="b">${esc(S.boards[t.board]?.name || '')}${t.due ? ` · <em class="${t.due < tk ? 'late' : 'now'}">${dueTxt(t)}</em>` : ''}${t.rep ? ' · ↻' : ''}${t.focus ? ' · foco' : ''}</span></button></div>`;
  const h = new Date(now).getHours(), hi = h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  const nTasks = late.length + due.length;
  const xpToday = st.daysXp[wd(now)] || 0;
  return `<div class="wk td">
    <section class="tdh"><div><h2>${hi}!</h2><small>${(d => d[0].toUpperCase() + d.slice(1))(new Date(now).toLocaleDateString('pt-BR', { weekday:'long', day:'numeric', month:'long' }))}</small></div>
      <div class="tdn"><span><b>${nTasks}</b><small>para hoje</small></span><span><b>${hLeft}</b><small>hábito${hLeft === 1 ? '' : 's'} faltando</small></span><span><b>${doneToday.length}</b><small>feita${doneToday.length === 1 ? '' : 's'} hoje</small></span><span><b>+${xpToday}</b><small>XP hoje</small></span></div></section>
    ${reviewCard(false)}
    <section class="tdl"><h2>${sp('sun', 2)}Para hoje<small>${late.length ? `${late.length} atrasada${late.length > 1 ? 's' : ''}` : ''}</small></h2>
      ${[...late, ...due].map(row).join('') || '<p class="hnone">Nada com prazo para hoje. 🌱</p>'}
      <form class="tdadd" id="td-add" autocomplete="off"><input id="td-in" class="in" placeholder="+ Adicionar para hoje" enterkeyhint="done" aria-label="Nova tarefa para hoje"></form>
      ${focus.length ? `<h3 class="tdsub">${sp('flower', 1)} Foco da semana</h3>${focus.map(row).join('')}` : ''}
    </section>
    <section class="tdhab"><h2>${sp('sprout', 2)}Hábitos<small>${hLeft ? `faltam ${hLeft}` : hs.length ? 'tudo feito!' : ''}</small></h2>
      ${hDay.length || hPer.length ? `<div class="habs">${hDay.map(x => habCard(x, today)).join('')}${hPer.filter(x => !pdone(x, today)).map(x => habCard(x, today)).join('')}</div>` : `<p class="hnone">Nenhum hábito ainda. <button type="button" class="linkbtn" data-gogo="habitos">Criar hábitos →</button></p>`}
    </section>
    ${doneToday.length ? `<section class="tddone"><h2>Feitas hoje<small>${doneToday.length}</small></h2>${doneToday.slice(0, 8).map(t => `<div class="fitem isdone"><button type="button" class="chk" data-fdone="${esc(t.id)}" aria-label="Reabrir" style="background:var(--ok);border:2px solid var(--ok);color:#fff">${ic('check')}</button><button type="button" class="t" data-t="${esc(t.id)}">${esc(t.title)}</button></div>`).join('')}</section>` : ''}
  </div>`;
}

/* ================= revisão da semana (domingo) ================= */
const REVIEW_XP = 30;
let RV = null;
const revKey = () => dk(weekStart(Date.now()));
function reviewCard(always) {
  const done = !!(S.profile.revs || {})[revKey()], d = wd(Date.now());
  if (done || (!always && d < 4)) return '';
  return `<button type="button" class="wmeta wrev${done ? ' ok' : ''}" data-act="review">${sp(done ? 'flower' : 'sprout', 2)}<b>Revisão da semana</b><small>${done ? 'feita ✓ · pode refazer quando quiser' : `uns 5 minutos · +${REVIEW_XP} XP`} ›</small></button>`;
}
function openReview() { RV = { step:0 }; drawReview(); }
function drawReview() {
  if (!RV) return;
  const st = stats(), w = st.week, ws = st.ws, today = startOfDay(Date.now()), tk = dk(today);
  const done = Object.values(S.tasks).filter(t => t.doneAt && t.doneAt >= ws).sort((a, b) => b.doneAt - a.doneAt);
  let body = '';
  if (RV.step === 0) {
    let sc = 0, dn = 0;
    for (let d = ws; d <= today; d = addDays(d, 1)) for (const h of habitsSorted()) if (sched(h, d)) { sc++; if (hdone(h, dk(d))) dn++; }
    const goalsDone = Object.values(S.goals).filter(g => g.doneAt && g.doneAt >= ws);
    body = `<p class="rvq">O que você fez nesta semana?</p>
      <div class="tdn rvn"><span><b>${done.length}</b><small>tarefa${done.length === 1 ? '' : 's'}</small></span><span><b>${w.xp}</b><small>de ${S.profile.goal} XP</small></span><span><b>${sc ? Math.round(dn / sc * 100) : 0}%</b><small>dos hábitos</small></span>${goalsDone.length ? `<span><b>${goalsDone.length}</b><small>meta${goalsDone.length > 1 ? 's' : ''}</small></span>` : ''}</div>
      ${done.length ? `<ul class="rvl">${done.slice(0, 10).map(t => `<li>✓ ${esc(t.title)} <small>${esc(S.boards[t.board]?.name || '')}</small></li>`).join('')}${done.length > 10 ? `<li class="more">e mais ${done.length - 10}</li>` : ''}</ul>` : '<p class="hint">Nenhuma tarefa concluída ainda. Tudo bem: a revisão serve justamente para recomeçar.</p>'}
      ${goalsDone.map(g => `<p class="hint">🏆 Meta feita: <b>${esc(g.title)}</b></p>`).join('')}`;
  } else if (RV.step === 1) {
    const behind = Object.values(S.tasks).filter(t => !isDone(t) && ((t.due && t.due < tk) || t.focus)).sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
    body = `<p class="rvq">O que ficou para trás? Para cada uma: adie, tire do foco ou marque como feita.</p>
      ${behind.map(t => `<div class="rvr"><button type="button" class="t" data-t="${esc(t.id)}"><b>${esc(t.title)}</b><small>${esc(S.boards[t.board]?.name || '')}${t.due && t.due < tk ? ` · prazo ${fmtD(parseDk(t.due))}` : ''}${t.focus ? ' · no foco' : ''}</small></button>
        <span class="rvb"><button type="button" class="btn" data-rvp="${esc(t.id)}">Adiar 1 semana</button>${t.focus ? `<button type="button" class="btn" data-rvf="${esc(t.id)}">Tirar do foco</button>` : ''}<button type="button" class="btn ok" data-rvd="${esc(t.id)}">${ic('check')} Feita</button></span></div>`).join('') || '<p class="hnone">Nada atrasado e nenhum foco pendente. Muito bem! 🌱</p>'}`;
  } else {
    const focus = Object.values(S.tasks).filter(t => t.focus && !isDone(t));
    const sugg = Object.values(S.tasks).filter(t => !isDone(t) && !t.focus && !archived(t)).sort(CMP.valor).slice(0, 6);
    body = `<p class="rvq">Escolha até 5 tarefas para focar na próxima semana. Elas valem +5 XP cada.</p>
      <h3 class="tdsub">No foco <small>${focus.length}/5</small></h3>
      ${focus.map(t => `<div class="rvr"><span class="t"><b>${esc(t.title)}</b><small>${esc(S.boards[t.board]?.name || '')}</small></span><span class="rvb"><button type="button" class="btn" data-rvf="${esc(t.id)}">Tirar</button></span></div>`).join('') || '<p class="hint">Nenhuma ainda.</p>'}
      ${sugg.length ? `<h3 class="tdsub">Sugestões por impacto e esforço</h3>${sugg.map(t => `<div class="rvr"><span class="t"><b>${esc(t.title)}</b><small>${esc(S.boards[t.board]?.name || '')} · I${t.impact} E${t.effort}</small></span><span class="rvb"><button type="button" class="btn" data-rvadd="${esc(t.id)}" ${focus.length >= 5 ? 'disabled' : ''}>+ Foco</button></span></div>`).join('')}` : ''}`;
  }
  const already = !!(S.profile.revs || {})[revKey()];
  openSheet(`<div class="rv"><div class="dh"><h2>Revisão da semana</h2><button type="button" class="ib x" data-close aria-label="Fechar">${ic('x')}</button></div>
    <div class="rvsteps">${['O que fez', 'Para trás', 'Próximo foco'].map((n, i) => `<span class="${i === RV.step ? 'on' : i < RV.step ? 'ok' : ''}">${n}</span>`).join('')}</div>
    ${body}
    <div class="foot">${RV.step ? '<button type="button" class="btn" data-rv="-1">Voltar</button>' : ''}<span class="sp"></span><button type="button" class="primary" data-rv="1">${RV.step < 2 ? 'Próximo' : already ? 'Concluir' : `Concluir · +${REVIEW_XP} XP`}</button></div></div>`, () => { RV = null; });
}
function reviewClick(el) {
  const mv = el.closest('[data-rv]');
  if (mv) {
    const d = +mv.dataset.rv;
    if (d > 0 && RV.step === 2) {
      const k = revKey(), had = !!(S.profile.revs || {})[k], lv = stats().level;
      S.profile.revs = { ...(S.profile.revs || {}), [k]:Date.now() };
      RV = null; closeSheet(); save(); render();
      if (!had) reward(REVIEW_XP, lv, null, () => { const r = { ...S.profile.revs }; delete r[k]; S.profile.revs = r; save(); render(); });
      else toast('Revisão atualizada');
      return true;
    }
    RV.step = Math.max(0, Math.min(2, RV.step + d)); drawReview(); return true;
  }
  const p = el.closest('[data-rvp]'); if (p) { const t = clone(S.tasks[p.dataset.rvp]); t.due = dk(addDays(startOfDay(Date.now()), 7)); putTask(t); drawReview(); return true; }
  const f = el.closest('[data-rvf]'); if (f) { const t = clone(S.tasks[f.dataset.rvf]); t.focus = false; putTask(t); drawReview(); return true; }
  const a = el.closest('[data-rvadd]'); if (a) { const t = clone(S.tasks[a.dataset.rvadd]); t.focus = true; putTask(t); drawReview(); return true; }
  const dn = el.closest('[data-rvd]'); if (dn) { const r = dn.getBoundingClientRect(); toggleDone(dn.dataset.rvd, { x:r.left + r.width / 2, y:r.top }); drawReview(); return true; }
  const o = el.closest('.rv [data-t]'); if (o) { RV = null; closeSheet(); openTask(o.dataset.t); return true; }
  return false;
}

/* ================= prazos para o Calendário (.ics) ================= */
function icsExport() {
  const ts = Object.values(S.tasks).filter(t => t.due && !isDone(t)).sort((a, b) => a.due.localeCompare(b.due));
  if (!ts.length) return toast('Nenhuma tarefa aberta com prazo');
  const e = x => String(x).replace(/[\\;,]/g, m => '\\' + m).replace(/\r?\n/g, '\\n');
  const now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Rumo//PT-BR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Rumo'];
  for (const t of ts) {
    const d0 = t.due.replace(/-/g, ''), d1 = dk(addDays(parseDk(t.due).getTime(), 1)).replace(/-/g, '');
    L.push('BEGIN:VEVENT', `UID:${t.id}@rumo`, `DTSTAMP:${now}`, `DTSTART;VALUE=DATE:${d0}`, `DTEND;VALUE=DATE:${d1}`, `SUMMARY:${e(t.title)}`,
      `DESCRIPTION:${e(keyOf(t) + ' · ' + (S.boards[t.board]?.name || '') + (t.rep ? ' · ' + REP[t.rep] : ''))}`, 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${e(t.title)}`, 'TRIGGER;RELATED=START:PT9H', 'END:VALARM', 'END:VEVENT');
  }
  L.push('END:VCALENDAR');
  const blob = new Blob([L.join('\r\n')], { type:'text/calendar;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `rumo-prazos-${dk(Date.now())}.ics`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast(`${ts.length} prazo${ts.length > 1 ? 's' : ''} no arquivo. Abra-o para adicionar ao Calendário`);
}

/* ================= adicionar pelo iPhone (app Atalhos) ================= */
function quickBox() {
  const url = location.origin + location.pathname + '?add=';
  const cp = (v, label) => `<button type="button" class="btn qacp" id="qa-copy" data-v="${esc(v)}">${label}</button>`;
  return `<details class="fld qa"><summary><span>Adicionar pelo iPhone (Atalhos)</span></summary>
    <p class="hint">Crie um atalho no app <b>Atalhos</b> e coloque no botão de ação ou fale "E aí Siri, [nome do atalho]". Na frase, dá para usar #tag, !impacto, ~esforço, @hoje, @amanha e +vida ou +trabalho para escolher o quadro.</p>
    <p class="hint"><b>Jeito simples</b> (abre o Safari por um instante):</p>
    <ol class="hint qal"><li>Ação <b>Pedir Entrada</b> (Texto).</li><li>Ação <b>Codificar URL</b> com a entrada.</li><li>Ação <b>Abrir URLs</b> com: <code>${esc(url)}</code> + o texto codificado. ${cp(url, 'Copiar endereço')}</li></ol>
    <p class="hint">O Safari guarda os dados separado do app instalado. Para a tarefa chegar aqui, ligue a sincronização no Safari também (mesmo token).</p>
    ${SY.cfg.gist ? `<p class="hint"><b>Jeito sem abrir nada</b> (usa a sincronização):</p>
    <ol class="hint qal"><li>Ação <b>Pedir Entrada</b> (Texto).</li>
      <li>Ação <b>Obter Conteúdo do URL</b>: endereço <code>https://api.github.com/gists/${esc(SY.cfg.gist)}</code> ${cp('https://api.github.com/gists/' + SY.cfg.gist, 'Copiar')}, método <b>PATCH</b>, cabeçalho <code>Authorization</code> = <code>Bearer</code> + espaço + o seu token.</li>
      <li>Corpo <b>JSON</b>: campo <code>files</code> (Dicionário) → dentro, um campo com nome <code>entrada-</code> + <b>Data Atual</b> (formato personalizado aaaaMMddHHmmss) + <code>.txt</code> (Dicionário) → dentro dele, <code>content</code> = <b>Entrada Fornecida</b>.</li></ol>
    <p class="hint">A tarefa entra no Rumo na próxima vez que ele sincronizar (ao abrir o app).</p>` : '<p class="hint">Com a sincronização ligada, aparece aqui também um jeito que não abre nada.</p>'}
  </details>`;
}
/* jardim da semana: cresce de semente a flor conforme XP / meta */
const STAGES = ['Semente plantada', 'Broto', 'Muda', 'Botão', 'Em flor', 'Colheita!'];
const stage = p => STAGES[p <= 0 ? 0 : p < .25 ? 1 : p < .5 ? 2 : p < .75 ? 3 : p < 1 ? 4 : 5];
const HSUG = [['Beber água', 2000, 'ml', 250, HC[6], 'drop'], ['Ler', 10, 'páginas', 5, HC[3], 'book'], ['Exercício', 30, 'min', 10, HC[4], 'heart'], ['Meditar', 10, 'min', 5, HC[2], 'leaf'], ['Dormir antes da meia-noite', 1, '', 1, HC[2], 'moon'], ['Sem doces', 1, '', 1, HC[1], 'mush']];
function vWelcome() {
  return `<div class="welcome"><h1>Seu rumo, sua semana.</h1>
    <p>Organize trabalho e vida em quadros, priorize pelo que dá mais resultado com menos esforço e transforme a semana num jogo.</p>
    <ul><li><b>Quadros</b> no estilo Trello, com colunas que você define</li><li><b>Lista</b> tipo backlog do Jira, com códigos como TRB-12</li><li><b>Matriz</b> impacto × esforço para achar vitórias rápidas</li><li><b>Hábitos</b> diários com sequência e relatório</li><li><b>Semana</b> com XP, níveis, desafios e conquistas</li></ul>
    <div class="acts"><button type="button" class="primary" data-act="starter">Criar quadros Trabalho e Vida</button><button type="button" class="btn" data-act="blank">Começar do zero</button></div>
    <p class="hint" style="margin-top:14px">Já usa o Rumo em outro aparelho? <a href="#" data-act="welsync">Conecte a sincronização</a> antes de criar quadros.</p></div>`;
}

/* ================= folhas (diálogos) ================= */
let sheetClose = null;
function openSheet(html, onClose, cls) {
  const s = $('#sheet'), d = s.querySelector('.dlg'); d.className = 'dlg' + (cls ? ' ' + cls : ''); d.innerHTML = html; s.hidden = false; sheetClose = onClose || null;
  const f = s.querySelector('[autofocus]'); if (f && matchMedia('(pointer:fine)').matches) f.focus();
}
function closeSheet() {
  const s = $('#sheet'); if (s.hidden) return;
  const fn = sheetClose; sheetClose = null; s.hidden = true; s.querySelector('.dlg').innerHTML = '';
  if (fn) fn();
}
const seg = (id, vals, cur, labels) => `<div class="seg${vals.length === 3 ? ' s3' : vals.length === 2 ? ' s2' : vals.length === 4 ? ' s4' : ''}" id="${id}" role="group">${vals.map((v, i) => `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${labels ? `<b>${v}</b><small>${labels[i]}</small>` : `<b>${v}</b>`}</button>`).join('')}</div>`;
// botões só com texto (sem número em cima): o texto nunca some no celular
const segT = (id, vals, cur, labels) => seg(id, vals, cur, labels).replace(/<b>[^<]*<\/b><small>([^<]*)<\/small>/g, '<span class="lb">$1</span>');
const swatches = (id, list, cur) => `<div class="sw" id="${id}">${list.map(([v, c, n]) => `<button type="button" data-v="${v}" aria-pressed="${v === cur}" style="background:${c || v}" aria-label="${n || c}" title="${n || c}"></button>`).join('')}</div>`;

/* ---- editor de tarefa ---- */
let E = null;
function openTask(id, preset) {
  const isNew = !id;
  const t = isNew ? preset : clone(S.tasks[id]);
  if (!t) return;
  E = { t, isNew, timer:0, fedit:null, fnew:false };
  const done = !isNew && isDone(t);
  openSheet(`<form id="ed" class="pg" autocomplete="off">
    <div class="pg-top"><span class="key">${isNew ? 'Nova tarefa' : esc(keyOf(t))}</span><span class="sp"></span>
      ${isNew ? '' : `<button type="button" class="btn ${done ? '' : 'ok'}" id="ed-done">${ic('check')} ${done ? 'Reabrir' : 'Concluir'}</button><button type="button" class="ib" id="ed-del" aria-label="Excluir tarefa" title="Excluir tarefa">${ic('trash')}</button>`}
      <button type="button" class="ib x" data-close aria-label="Fechar">${ic('x')}</button></div>
    <textarea id="ed-title" class="pg-title grow" rows="1" placeholder="Sem título" autofocus>${esc(t.title)}</textarea>
    <div class="props" id="ed-props"></div>
    <div class="pg-verdict" id="ed-verdict"></div>
    <section class="pg-sec" id="ed-subs"></section>
    <section class="pg-sec"><h3>Checklist <span id="ed-ckn"></span></h3><div class="checks" id="ed-checks"></div><input id="ed-newck" class="pin" placeholder="+ Adicionar item e Enter"></section>
    <section class="pg-sec"><h3>Notas</h3>
      <div id="ed-notes-v" class="md" tabindex="0" role="button" aria-label="Editar notas"></div>
      <textarea id="ed-notes" class="pin grow" rows="4" placeholder="Escreva aqui. “- ” vira lista, **negrito**, links ficam clicáveis." hidden>${esc(t.notes)}</textarea></section>
    ${isNew ? `<div class="foot"><button type="submit" class="primary">Criar tarefa</button><span class="sp"></span><button type="button" class="btn" data-close>Cancelar</button></div>` : ''}
  </form>`, () => { flushTask(); E = null; }, 'page');
  drawProps(); drawSubs(); drawChecks(); drawVerdict(); drawNotes();
  document.querySelectorAll('#ed .grow').forEach(grow);
}
const grow = el => { if (el.hidden) return; el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; };

/* ---- campos (propriedades) da página da tarefa ---- */
const FTYPES = { scale:'Escala 1 a 5', num:'Número', text:'Texto', select:'Seleção', date:'Data', check:'Caixa de seleção', url:'Link' };
const FICON = { scale:'▮', num:'#', text:'≡', select:'▾', date:'◷', check:'☑', url:'↗' };
const SCL_N = ['', '1', '2', '3', '4', '5'];
const fieldsOf = b => (b && b.fields) || [];
const fieldById = id => { for (const b of Object.values(S.boards)) { const f = fieldsOf(b).find(f => f.id === id); if (f) return f; } return null; };
const fval = (t, f) => t.f?.[f.id];
function scaleHtml(key, n, labels) {
  return `<div class="scl" data-scl="${esc(key)}" role="group">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-v="${i}" aria-pressed="${i <= (n || 0)}" aria-label="${i}${labels[i] && labels[i] !== String(i) ? ': ' + labels[i] : ''}" title="${esc(labels[i] || i)}"></button>`).join('')}<b>${n || ''}</b><span class="hint">${n ? (labels[n] !== String(n) ? esc(labels[n] || '') : '') : 'Vazio'}</span></div>`;
}
const prow = (icon, label, val, fid) => `<div class="pr">${fid ? `<button type="button" class="pl" data-fed="${esc(fid)}" title="Editar campo"><span class="fi">${icon}</span><span>${esc(label)}</span></button>` : `<span class="pl"><span class="fi">${icon}</span><span>${esc(label)}</span></span>`}<div class="pv">${val}</div></div>`;
function fieldInput(t, f) {
  const v = fval(t, f), id = esc(f.id), val = v == null ? '' : esc(String(v));
  if (f.type === 'scale') return scaleHtml('cf:' + f.id, v, SCL_N);
  if (f.type === 'check') return `<label class="pchk"><input type="checkbox" data-fv="${id}" ${v ? 'checked' : ''}> ${v ? 'Sim' : 'Não'}</label>`;
  if (f.type === 'date') return `<input type="date" class="pin" data-fv="${id}" value="${val}">`;
  if (f.type === 'num') return `<input type="number" class="pin" data-fv="${id}" value="${val}" placeholder="Vazio" inputmode="decimal">`;
  if (f.type === 'select') return `<input class="pin" data-fv="${id}" value="${val}" placeholder="Vazio" list="dl-${id}"><datalist id="dl-${id}">${(f.opts || []).map(o => `<option value="${esc(o)}">`).join('')}</datalist>`;
  if (f.type === 'url') return `<input type="url" class="pin" data-fv="${id}" value="${val}" placeholder="https://…">${v ? `<a class="plink" href="${val}" target="_blank" rel="noopener">Abrir ↗</a>` : ''}`;
  return `<input class="pin" data-fv="${id}" value="${val}" placeholder="Vazio">`;
}
function drawProps() {
  if (!E) return;
  const t = E.t, b = S.boards[t.board], allTags = [...new Set(Object.values(S.tasks).flatMap(x => x.tags))].sort();
  const rows = [
    prow('▦', 'Quadro', `<select id="ed-board" class="pin">${boardsSorted().map(x => `<option value="${esc(x.id)}" ${x.id === t.board ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>`),
    prow('◉', 'Status', `<select id="ed-col" class="pin">${b.cols.map(c => `<option value="${esc(c.id)}" ${c.id === t.col ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>`),
    prow('▮', 'Impacto', scaleHtml('impact', t.impact, IMP)),
    prow('▮', 'Esforço', scaleHtml('effort', t.effort, EFF)),
    prow('◷', 'Prazo', `<input id="ed-due" type="date" class="pin" value="${esc(t.due)}">`),
    prow('↻', 'Repetir', `<select id="ed-rep" class="pin"><option value="">Não repete</option>${Object.entries(REP).map(([k, n]) => `<option value="${k}" ${t.rep === k ? 'selected' : ''}>${n}</option>`).join('')}</select>`),
    prow('◈', 'Tags', `${t.tags.map((g, i) => `<span class="chip tchip" style="background:${tagColor(g)}">${esc(g)}<button type="button" data-tagrm="${i}" aria-label="Tirar a tag ${esc(g)}">×</button></span>`).join('')}<input id="ed-tagin" class="pin" placeholder="${t.tags.length ? '+ tag' : 'Vazio'}" autocomplete="off" autocapitalize="none" enterkeyhint="done" style="flex:1 1 70px;min-width:70px;max-width:180px"><div class="tagsug" id="ed-tagsug" hidden></div>`),
    ...(kidsOf(t).length || E.isNew ? [] : [prow('↑', 'Tarefa principal', parentOf(t)
      ? `<button type="button" class="plink" data-subopen="${esc(t.parent)}"><span class="key">${esc(keyOf(parentOf(t)))}</span> ${esc(parentOf(t).title)}</button><button type="button" class="ib sm" id="ed-unpar" aria-label="Tirar da tarefa principal" title="Tirar da tarefa principal">${ic('x')}</button>`
      : `<select id="ed-par" class="pin"><option value="">Nenhuma (tarefa solta)</option>${Object.values(S.tasks).filter(x => x.board === t.board && x.id !== t.id && !x.parent && !isDone(x)).sort((a, c) => (a.num || 0) - (c.num || 0)).map(x => `<option value="${esc(x.id)}">${esc(keyOf(x))} · ${esc(x.title.slice(0, 60))}</option>`).join('')}</select>`)]),
    ...(Object.keys(S.goals).length ? [prow('◎', 'Meta', goalSelect('ed-goal', t.goal))] : []),
    prow('✿', 'Foco da semana', `<label class="pchk"><input type="checkbox" id="ed-focus" ${t.focus ? 'checked' : ''}> +5 XP</label>`),
    ...fieldsOf(b).map(f => prow(FICON[f.type] || '#', f.name, fieldInput(t, f), f.id) + (E.fedit === f.id ? `<div class="fedit">
      <input class="pin" id="fe-name" value="${esc(f.name)}" aria-label="Nome do campo">
      <select class="pin" id="fe-type" aria-label="Tipo">${Object.entries(FTYPES).map(([k, n]) => `<option value="${k}" ${k === f.type ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <label class="pchk"><input type="checkbox" id="fe-card" ${f.card ? 'checked' : ''}> Mostrar no cartão</label>
      <span class="sp"></span><button type="button" class="btn danger" id="fe-del">${ic('trash')} Excluir campo</button><button type="button" class="btn" id="fe-ok">Pronto</button></div>` : ''))
  ];
  $('#ed-props').innerHTML = rows.join('') + (E.fnew ? `<div class="fedit">
      <input class="pin" id="fn-name" placeholder="Nome do campo (ex.: Urgência)" aria-label="Nome do novo campo">
      <select class="pin" id="fn-type" aria-label="Tipo do novo campo">${Object.entries(FTYPES).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select>
      <span class="sp"></span><button type="button" class="btn" id="fn-cancel">Cancelar</button><button type="button" class="btn ok" id="fn-go">Criar campo</button></div>`
    : `<button type="button" class="addprop" id="fn-open">+ Adicionar campo <span class="hint">(vale para todo o quadro ${esc(b.name)})</span></button>`);
  if (E.fnew) $('#fn-name').focus();
}
function setBoardFields(b, fields) { S.boards[b.id] = { ...S.boards[b.id], fields }; save(); render(); }
function addField() {
  const name = $('#fn-name').value.trim(); if (!name) return $('#fn-name').focus();
  const b = S.boards[E.t.board], f = { id:'f' + rid(), name:name.slice(0, 40), type:$('#fn-type').value, card:false };
  setBoardFields(b, [...fieldsOf(b), f]); E.fnew = false; drawProps();
}
// sugestões de tags: aparecem assim que o campo ganha foco (a lista nativa do iPhone só aparecia depois)
function drawTagSug() {
  const box = $('#ed-tagsug'), inp = $('#ed-tagin'); if (!box || !inp || !E) return;
  const q = fold(inp.value.replace(/^#/, '')), n = {};
  for (const x of Object.values(S.tasks)) for (const g of x.tags) n[g] = (n[g] || 0) + 1;
  const l = Object.keys(n).filter(g => !E.t.tags.includes(g) && (!q || fold(g).includes(q)))
    .sort((a, b) => (q ? fold(b).startsWith(q) - fold(a).startsWith(q) : 0) || n[b] - n[a] || a.localeCompare(b)).slice(0, q ? 12 : 16);
  box.innerHTML = l.map(g => `<button type="button" class="chip tchip" data-tagadd="${esc(g)}" style="background:${tagColor(g)}">${esc(g)}</button>`).join('')
    + (q && !Object.keys(n).some(g => fold(g) === q) ? `<button type="button" class="chip tnew" data-tagadd="${esc(inp.value)}">+ criar “${esc(inp.value.trim())}”</button>` : '');
  box.hidden = !box.innerHTML;
}
// tags repetidas: as que só mudam no acento ou na maiúscula viram uma só (fica a com acento; empate, a mais usada)
const tagCount = () => { const n = {}; for (const t of Object.values(S.tasks)) for (const g of t.tags) n[g] = (n[g] || 0) + 1; return n; };
const accents = g => (g.normalize('NFD').match(/[\u0300-\u036f]/g) || []).length;
function renameTags(map) {
  let k = 0;
  for (const t of Object.values(S.tasks)) { const nt = [...new Set(t.tags.map(g => map[g] || g))]; if (nt.join() !== t.tags.join()) { S.tasks[t.id] = { ...t, tags:nt }; k++; } }
  for (const [b, l] of Object.entries(S.ui.filt || {})) S.ui.filt[b] = l.map(r => r.f === 'tags' && map[r.v] ? { ...r, v:map[r.v] } : r);
  return k;
}
function mergeTagDupes() {
  const n = tagCount(), groups = {}, map = {};
  for (const g of Object.keys(n)) (groups[fold(g)] = groups[fold(g)] || []).push(g);
  for (const l of Object.values(groups)) if (l.length > 1) {
    const best = [...l].sort((a, b) => accents(b) - accents(a) || n[b] - n[a] || a.localeCompare(b))[0];
    for (const g of l) if (g !== best) map[g] = best;
  }
  return Object.keys(map).length ? renameTags(map) : 0;
}
// tag nova igual a uma que já existe (fora o acento): usa a que existe
const sameTag = v => Object.keys(tagCount()).find(g => fold(g) === fold(v)) || v;
function addTag(v) {
  v = String(v || '').trim().toLowerCase().replace(/^#/, '').replace(/\s+/g, '-'); if (v) v = sameTag(v); if (!v || E.t.tags.includes(v)) return;
  E.t.tags = [...E.t.tags, v]; touchTask(true); drawProps(); $('#ed-tagin')?.focus();
}

/* ---- notas: texto simples com um markdown pequeno (listas, negrito, títulos, links) ---- */
function md(src) {
  const inline = x => esc(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
  let out = '', depth = 0, para = [];
  const flush = () => { if (para.length) { out += `<p>${para.map(inline).join('<br>')}</p>`; para = []; } };
  const setDepth = n => { while (depth < n) { out += '<ul>'; depth++; } while (depth > n) { out += '</ul>'; depth--; } };
  for (const line of String(src || '').replace(/\r/g, '').split('\n')) {
    const li = line.match(/^(\s*)[-*•]\s+(.*)$/), h = line.match(/^(#{1,3})\s+(.*)$/);
    if (li) { flush(); setDepth(Math.min(4, Math.floor(li[1].replace(/\t/g, '  ').length / 2) + 1)); out += `<li>${inline(li[2])}</li>`; }
    else if (h) { flush(); setDepth(0); out += `<h4>${inline(h[2])}</h4>`; }
    else if (!line.trim()) { flush(); setDepth(0); }
    else { if (depth) setDepth(0); para.push(line); }
  }
  flush(); setDepth(0);
  return out;
}
function drawNotes() {
  const v = $('#ed-notes-v'); if (!v) return;
  v.innerHTML = E.t.notes.trim() ? md(E.t.notes) : '<span class="ph">Toque para escrever notas, listas e links…</span>';
}
function editNotes() { const ta = $('#ed-notes'), v = $('#ed-notes-v'); v.hidden = true; ta.hidden = false; grow(ta); ta.focus(); }
function drawSubs() {
  const el = $('#ed-subs'); if (!el || !E) return;
  const t = E.t;
  if (parentOf(t)) { el.hidden = true; return; } // só um nível, como no Jira
  el.hidden = false;
  if (E.isNew) { el.innerHTML = `<h3>Subtarefas</h3><p class="hint">Crie a tarefa para poder dividir em subtarefas.</p>`; return; }
  const ks = kidsOf(t), d = ks.filter(isDone).length;
  el.innerHTML = `<h3>Subtarefas ${ks.length ? `<span class="sbw">${sbar(d, ks.length)}</span>` : ''}</h3>
    <div class="subl">${ks.map(k => `<div class="subr${isDone(k) ? ' done' : ''}"><button type="button" class="chk" data-subchk="${esc(k.id)}" aria-label="${isDone(k) ? 'Reabrir' : 'Concluir'} ${esc(k.title)}">${ic('check')}</button>
      <button type="button" class="subt" data-subopen="${esc(k.id)}"><span class="key">${esc(keyOf(k))}</span> ${esc(k.title)}</button><span class="pill${isDone(k) ? ' ok' : ''}">${esc(colNameOf(k))}</span></div>`).join('')}</div>
    <input id="ed-newsub" class="pin" placeholder="+ Adicionar subtarefa e Enter">`;
}
function addSub(v) {
  const p = E.t, b = S.boards[p.board];
  // nasce na coluna da principal (se ela ainda não estiver concluída)
  const k = newTask(b, isDone(p) ? null : p.col, v); if (!k) return;
  k.parent = p.id; putTask(k); drawSubs(); drawProps();
  $('#ed-newsub')?.focus();
}
function drawVerdict() {
  const t = E.t, el = $('#ed-verdict'); if (!el) return;
  const kind = t.impact >= 3 ? (t.effort <= 2 ? 'Vitória rápida' : 'Grande aposta') : (t.effort <= 2 ? 'Pequena tarefa' : 'Repensar');
  el.innerHTML = `${quick(t) ? sp('sun', 1) : ''}<b>${kind}</b><span>Valor ${ratio(t).toFixed(1)} (impacto ÷ esforço)</span><span style="margin-left:auto"><b>${calcXp(t)} XP</b> ao concluir</span>`;
}
function drawChecks() {
  const n = E.t.checks.length; $('#ed-ckn').textContent = n ? `${E.t.checks.filter(c => c.d).length}/${n}` : '';
  $('#ed-checks').innerHTML = E.t.checks.map((c, i) => `<div class="ck"><input type="checkbox" data-ck="${i}" ${c.d ? 'checked' : ''} aria-label="Feito"><input type="text" id="ck-${i}" data-ckt="${i}" value="${esc(c.t)}" aria-label="Item"><button type="button" class="rm" data-ckrm="${i}" aria-label="Remover">${ic('x')}</button></div>`).join('');
}
function touchTask(now) {
  if (!E) return; drawVerdict();
  clearTimeout(E.timer);
  if (E.isNew) return;
  if (now) flushTask(); else E.timer = setTimeout(flushTask, 400);
}
function flushTask() {
  if (!E || E.isNew) return;
  clearTimeout(E.timer);
  const t = E.t; t.title = t.title.trim() || S.tasks[t.id]?.title || 'Sem título';
  if (JSON.stringify(t) !== JSON.stringify(S.tasks[t.id])) { putTask(clone(t)); if (S.tasks[t.id]?.repNext) t.repNext = S.tasks[t.id].repNext; else delete t.repNext; if (REPMSG) { toast('Repete: ' + REPMSG); REPMSG = ''; } }
}
function createFromEditor() {
  const t = E.t; t.title = t.title.trim();
  if (!t.title) { $('#ed-title').focus(); return; }
  const b = S.boards[t.board];
  b.seq = (b.seq || 0) + 1; t.num = b.seq;
  t.order = Math.max(0, ...Object.values(S.tasks).filter(x => x.col === t.col).map(x => x.order || 0)) + 1;
  if (isDoneCol(b, t.col)) { t.doneAt = Date.now(); t.xp = calcXp(t); }
  S.boards[b.id] = b; E = null; closeSheet(); putTask(t);
}

/* ---- quadro: criar / editar ---- */
const TPL = {
  trabalho:['Backlog', 'A fazer', 'Em andamento', 'Feito'],
  vida:['Ideias', 'Esta semana', 'Hoje', 'Feito'],
  simples:['A fazer', 'Fazendo', 'Feito']
};
const mkCols = names => names.map((n, i) => ({ id:rid() + i, name:n, done:i === names.length - 1 }));
const mkKey = n => (n.normalize('NFD').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'QDR');
let BE = null;
function openBoard(id) {
  const isNew = !id;
  BE = isNew ? { id:rid(), name:'', key:'', bg:BG[(boardsSorted().length) % BG.length][0], cols:mkCols(TPL.simples), seq:0, order:boardsSorted().length, isNew:true, tpl:'simples' }
             : { ...clone(S.boards[id]), isNew:false };
  drawBoardSheet();
}
function drawBoardSheet(focusId) {
  const b = BE;
  const n = id => Object.values(S.tasks).filter(t => t.board === b.id && t.col === id).length;
  openSheet(`<form id="be" autocomplete="off">
    <div class="dh"><h2>${b.isNew ? 'Novo quadro' : 'Editar quadro'}</h2><button type="button" class="ib x" data-close aria-label="Fechar">${ic('x')}</button></div>
    <div class="two"><label class="fld"><span>Nome</span><input id="be-name" class="in" value="${esc(b.name)}" placeholder="Ex.: Vida, Trabalho, Estudos" autofocus></label>
      <label class="fld"><span>Sigla dos códigos</span><input id="be-key" class="in" value="${esc(b.key)}" placeholder="${esc(mkKey(b.name || 'Quadro'))}" maxlength="5"></label></div>
    <div class="fld"><span>Cor do quadro</span>${swatches('be-bg', BG, b.bg)}</div>
    <div class="fld"><span>Fundo</span>${segT('be-mode', ['cor', 'paisagem', 'imagem'], b.bgMode || 'cor', ['Cor e símbolos', 'Paisagem ilustrada', 'Sua imagem'])}
      ${(b.bgMode || 'cor') === 'imagem' ? `<div class="bgmode">${b.img || getImg(b.id) ? `<span class="bgthumb" style="background-image:url('${b.img || getImg(b.id)}')"></span>` : ''}<label class="btn" style="cursor:pointer">${b.img || getImg(b.id) ? 'Trocar imagem' : 'Escolher imagem'}<input type="file" id="be-img" accept="image/*" hidden></label><label class="toggle"><input type="checkbox" id="be-px" ${b.imgPx === false ? '' : 'checked'}> Efeito pixel</label></div>` : ''}</div>
    ${b.isNew ? `<div class="fld"><span>Modelo de colunas</span>${seg('be-tpl', ['simples', 'trabalho', 'vida'], b.tpl)}</div><p class="hint">${TPL[b.tpl].join(' → ')}</p>` : ''}
    <div class="fld"><span>Colunas (a marcada como “concluída” dá XP)</span><div class="colsed">${b.cols.map((c, i) => `<div class="cer">
      <input class="in" id="ce-${esc(c.id)}" data-cn="${i}" value="${esc(c.name)}" aria-label="Nome da coluna">
      <label><input type="checkbox" data-cd="${i}" ${c.done ? 'checked' : ''}> concluída</label>
      <button type="button" class="ib" data-cu="${i}" aria-label="Subir" ${i ? '' : 'disabled'}>${ic('up')}</button>
      <button type="button" class="ib" data-cdn="${i}" aria-label="Descer" ${i < b.cols.length - 1 ? '' : 'disabled'}>${ic('down')}</button>
      <button type="button" class="ib" data-cx="${i}" aria-label="Excluir coluna${n(c.id) ? ` (${n(c.id)} tarefas vão para a primeira coluna)` : ''}" ${b.cols.length > 1 ? '' : 'disabled'}>${ic('trash')}</button></div>`).join('')}</div>
      <button type="button" class="ghostbtn" data-act="becol">+ Adicionar coluna</button></div>
    <div class="foot"><button type="submit" class="primary">${b.isNew ? 'Criar quadro' : 'Salvar'}</button>${b.isNew ? '' : `<button type="button" class="btn danger" id="be-del">${ic('trash')} Excluir quadro</button>`}<span class="sp"></span><button type="button" class="btn" data-close>Cancelar</button></div>
  </form>`, () => { BE = null; });
  if (focusId) document.getElementById(focusId)?.focus();
}
function saveBoardSheet() {
  const b = BE; b.name = b.name.trim() || 'Sem nome'; b.key = (b.key.trim() || mkKey(b.name)).toUpperCase();
  if (b.isNew) b.cols = mkCols(TPL[b.tpl]).map((c, i) => b.cols[i] && b.tpl === BE.tplApplied ? b.cols[i] : c);
  const first = b.cols[0].id;
  for (const t of Object.values(S.tasks)) if (t.board === b.id && !b.cols.some(c => c.id === t.col)) S.tasks[t.id] = { ...t, col:first };
  if (b.img && !setImg(b.id, b.img)) b.bgMode = 'cor';
  const { isNew, tpl, tplApplied, img, ...data } = b;
  S.ui.board = b.id; if (isNew) S.ui.view = 'quadro';
  BE = null; closeSheet(); putBoard(data); location.hash = S.ui.view;
}

/* ---- hábito ---- */
let HE = null;
function openHabit(id, preset) {
  const isNew = !id;
  HE = isNew ? { id:rid(), name:'', target:1, unit:'', step:1, color:HC[habitsSorted().length % HC.length], days:[0,1,2,3,4,5,6], log:{}, created:startOfDay(Date.now()), order:habitsSorted().length, ...preset, isNew:true }
             : { ...clone(S.habits[id]), isNew:false };
  const h = HE;
  const key = S.ui.hday && S.ui.hday <= dk(Date.now()) ? S.ui.hday : dk(Date.now());
  openSheet(`<form id="he" autocomplete="off">
    <div class="dh"><h2>${isNew ? 'Novo hábito' : 'Editar hábito'}</h2><button type="button" class="ib x" data-close aria-label="Fechar">${ic('x')}</button></div>
    <label class="fld"><span>Nome</span><input id="he-name" class="in" value="${esc(h.name)}" placeholder="Ex.: Beber água, Ler, Caminhar" autofocus></label>
    <div class="fld"><span>Frequência</span>${segT('he-freq', ['dia', 'semana', 'mes'], hfreq(h), ['Todo dia', 'Na semana', 'No mês'])}</div>
    <div class="two"><label class="fld"><span id="he-tlbl">Meta ${FREQ_TXT[hfreq(h)]}</span><input id="he-target" class="in" type="number" min="1" inputmode="numeric" value="${h.target}"></label>
      <label class="fld"><span>Unidade (opcional)</span><input id="he-unit" class="in" value="${esc(h.unit)}" placeholder="ml, min, páginas"></label></div>
    <label class="fld"><span>Quanto soma cada toque no +</span><input id="he-step" class="in" type="number" min="1" inputmode="numeric" value="${h.step || 1}"></label>
    <div class="fld" id="he-daysf" ${periodic(h) ? 'hidden' : ''}><span>Dias da semana</span><div class="seg" style="grid-template-columns:repeat(7,minmax(0,1fr))" id="he-days">${DSEM.map((d, i) => `<button type="button" data-v="${i}" aria-pressed="${h.days.includes(i)}"><b style="font-size:14px">${d}</b></button>`).join('')}</div></div>
    ${Object.keys(S.goals).length ? `<label class="fld"><span>Meta (opcional)</span>${goalSelect('he-goal', h.goal).replace('class="pin"', 'class="in"')}</label>` : ''}
    <div class="fld"><span>Ícone</span><div class="icons" id="he-icon">${(window.PX ? PX.names : []).filter(n => n !== 'seed').map(n => `<button type="button" data-v="${n}" aria-pressed="${(h.icon || 'leaf') === n}" aria-label="${n}">${sp(n, 2)}</button>`).join('')}</div></div>
    <div class="fld"><span>Cor</span>${swatches('he-color', HC.map(c => [c, c, c]), h.color)}</div>
    ${isNew ? '' : `<label class="fld"><span>Registro de ${fmtD(parseDk(key))}</span><input id="he-val" class="in" type="number" min="0" inputmode="numeric" value="${hval(h, key)}" data-key="${key}"></label>
      <p class="hint">Sequência atual: ${streakTxt(h, hStreak(h))} · melhor: ${streakTxt(h, hBest(h))} · ${periodic(h) ? 'períodos cumpridos' : 'dias cumpridos'}: ${hReached(h).length}</p>`}
    <div class="foot"><button type="submit" class="primary">${isNew ? 'Criar hábito' : 'Salvar'}</button>${isNew ? '' : `<button type="button" class="btn danger" id="he-del">${ic('trash')} Excluir</button>`}<span class="sp"></span><button type="button" class="btn" data-close>Cancelar</button></div>
  </form>`, () => { HE = null; });
}

/* ---- ajustes ---- */
function openSettings() {
  const p = S.profile;
  openSheet(`<div><div class="dh"><h2>Ajustes</h2><button type="button" class="ib x" data-close aria-label="Fechar">${ic('x')}</button></div>
    <div class="fld"><span>Aparência</span>${segT('st-mode', ['auto', 'light', 'dark'], p.mode, ['Sistema', 'Claro', 'Escuro'])}</div>
    <div class="fld"><span>Fundo da Semana e dos Hábitos</span>${swatches('st-home', BG, p.homeBg || 'bosque')}
      <div style="margin-top:8px">${segT('st-hmode', ['cor', 'paisagem'], p.homeMode || 'cor', ['Cor e símbolos', 'Paisagem ilustrada'])}</div></div>
    <div class="fld"><span>Cor de destaque</span>${swatches('st-acc', ACC.map(([c, n]) => [c, c, n]), p.acc)}</div>
    <div class="fld"><span>Lista e Matriz</span>${segT('st-extra', ['false', 'true'], String(!!p.extra), ['Esconder', 'Mostrar'])}
      <p class="hint" style="margin:6px 0 0">Telas extras para ver as tarefas em tabela ou por impacto e esforço.</p></div>
    <div class="fld"><span>Cartões</span>${segT('st-dense', ['false', 'true'], String(!!p.dense), ['Confortáveis', 'Compactos'])}</div>
    <div class="fld"><span>O que aparece nos cartões</span>${cardFieldsHtml()}</div>
    <label class="fld"><span>Meta de XP por semana</span><input id="st-goal" class="in" type="number" min="50" step="10" inputmode="numeric" value="${p.goal}" style="max-width:200px"></label>
    <div class="fld"><span>Concluídas antigas</span>${segT('st-arch', ['7', '14', '30', '0'], String(archDays()), ['7 dias', '14 dias', '30 dias', 'Nunca'])}
      <p class="hint" style="margin:6px 0 0">Depois desse tempo, a tarefa concluída sai do quadro e da lista. Ela continua na busca e no seu XP.</p></div>
    ${(() => { const n = tagCount(), l = Object.keys(n).sort((a, b) => a.localeCompare(b)); if (l.length < 2) return '';
      const opts = sel => l.map(g => `<option value="${esc(g)}" ${g === sel ? 'selected' : ''}>${esc(g)} (${n[g]})</option>`).join('');
      return `<div class="fld"><span>Juntar tags</span><p class="hint" style="margin:0 0 6px">Para tags parecidas, como estudo e estudos. As que só mudam no acento já são juntadas sozinhas.</p>
      <div class="tgm"><select id="tg-from" class="in">${opts(l[0])}</select><span>vira</span><select id="tg-to" class="in">${opts(l[1])}</select><button type="button" class="btn" id="tg-go">Juntar</button></div></div>`; })()}
    ${syncBox()}
    ${quickBox()}
    <div class="fld"><span>Calendário do iPhone</span><p class="hint" style="margin:0 0 6px">Baixa um arquivo com as tarefas abertas que têm prazo, com aviso às 9h do dia. Abra o arquivo e toque em <b>Adicionar todos</b>. Ele não se atualiza sozinho: quando mudar os prazos, baixe de novo.</p>
      <button type="button" class="btn" style="width:auto;border-width:1px" id="st-ics">${ic('cal')} Baixar prazos (.ics)</button></div>
    ${trelloBox()}
    <div class="fld"><span>Backup</span><p class="hint" style="margin:0 0 6px">${SY.cfg.token ? 'Além da sincronização, vale' : 'Seus dados ficam só neste aparelho. Vale'} baixar um backup de vez em quando.</p>
      <div class="sw"><button type="button" class="btn" style="width:auto;border-width:1px" id="st-exp">Baixar backup</button><button type="button" class="btn" style="width:auto;border-width:1px" id="st-copy">Copiar backup</button><label class="btn" style="display:inline-flex;align-items:center;cursor:pointer">Restaurar arquivo<input type="file" id="st-file" accept="application/json,.json" hidden></label></div>
      <textarea id="st-paste" class="in" rows="3" placeholder="…ou cole aqui o texto de um backup e toque em Restaurar texto" style="margin-top:8px"></textarea>
      <div><button type="button" class="btn" id="st-imp" style="margin-top:8px">Restaurar texto</button></div></div>
    <p class="hint" style="margin-top:12px">Dica de digitação rápida: “Comprar presente #casa !4 ~2 @amanha +vida” cria a tarefa no quadro Vida, com tag casa, impacto 4, esforço 2 e prazo amanhã.</p>
  </div>`);
}
/* ---- importar do Trello (arquivo JSON exportado pelo próprio Trello) ---- */
function trelloBox() {
  const bs = boardsSorted(); if (!bs.length) return '';
  const def = (bs.find(b => /trabalh/i.test(b.name)) || curBoard() || bs[0]).id;
  return `<div class="fld"><span>Importar do Trello</span>
    <p class="hint" style="margin:0 0 6px">No Trello, abra o quadro → menu <b>…</b> → <b>Imprimir, exportar e compartilhar</b> → <b>Exportar como JSON</b>. No celular, dá para abrir o endereço do quadro com <b>.json</b> no fim. Listas viram colunas, etiquetas Alta/Média/Baixa viram impacto e as outras viram tags. Importar de novo só traz os cartões novos.</p>
    <label class="fld" style="margin:0 0 8px"><span>Para o quadro</span><select id="tr-board" class="in">${bs.map(b => `<option value="${esc(b.id)}" ${b.id === def ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></label>
    <div class="sw"><label class="btn" style="display:inline-flex;align-items:center;cursor:pointer">Escolher arquivo .json<input type="file" id="tr-file" accept="application/json,.json" hidden></label></div>
    <textarea id="tr-paste" class="in" rows="2" placeholder="…ou cole aqui o JSON do quadro" style="margin-top:8px"></textarea>
    <div><button type="button" class="btn" id="tr-go" style="margin-top:8px">Importar texto</button></div></div>`;
}
const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const COL_SYN = [['a fazer', 'to do', 'todo', 'fazer', 'pendente'], ['em andamento', 'em desenvolvimento', 'fazendo', 'doing', 'em progresso', 'in progress'],
  ['feito', 'feitos', 'concluido', 'concluidos', 'done', 'pronto', 'finalizado'], ['backlog', 'ideias']];
const sameCol = (a, b) => { a = fold(a); b = fold(b); return a === b || COL_SYN.some(g => g.includes(a) && g.includes(b)); };
const DONE_RE = /^(feito|feitos|concluid[oa]s?|done|pronto|finalizad[oa]s?)$/;
const IMP_LABEL = { urgente:5, critica:5, alta:4, high:4, media:3, medium:3, baixa:2, low:2 };
function trelloImport(txt, boardId) {
  let d;
  try { d = JSON.parse(txt); if (!d || !Array.isArray(d.cards) || !Array.isArray(d.lists)) throw 0; }
  catch { return toast('Isso não parece o JSON de um quadro do Trello'); }
  const orig = S.boards[boardId] || curBoard(); if (!orig) return;
  const b = clone(orig);
  const have = new Set(Object.values(S.tasks).filter(t => t.trello).map(t => t.trello));
  const lists = d.lists.filter(l => !l.closed).sort((x, y) => (x.pos || 0) - (y.pos || 0));
  const colOf = {}; let prev = -1;
  for (const l of lists) {
    let c = b.cols.find(c => sameCol(c.name, l.name));
    if (!c) {   // coluna nova entra logo depois da anterior, na ordem do Trello
      c = { id:rid(), name:String(l.name).slice(0, 40), done:DONE_RE.test(fold(l.name)) };
      b.cols.splice(c.done ? b.cols.length : prev + 1, 0, c);
    }
    prev = b.cols.indexOf(c); colOf[l.id] = c.id;
  }
  const checks = {};
  for (const cl of d.checklists || []) (checks[cl.idCard] ||= []).push(...(cl.checkItems || []).sort((x, y) => (x.pos || 0) - (y.pos || 0)).map(i => ({ t:String(i.name), d:i.state === 'complete' })));
  const labelsById = Object.fromEntries((d.labels || []).map(l => [l.id, l]));
  const tagsOf = c => {
    const labels = (c.labels && c.labels.length ? c.labels : (c.idLabels || []).map(id => labelsById[id]).filter(Boolean)).map(l => l.name || '').filter(Boolean);
    const imps = [], tags = [];
    for (const n of labels) { const k = fold(n); if (IMP_LABEL[k]) imps.push(IMP_LABEL[k]); else tags.push(n.toLowerCase().trim().replace(/\s+/g, '-')); }
    return { impact:imps.length ? Math.max(...imps) : 3, tags:[...new Set(tags)] };
  };
  // cartões já importados por uma versão antiga, que tirava os acentos das tags: corrige só isso
  let fixed = 0;
  const byTrello = Object.fromEntries(Object.values(S.tasks).filter(t => t.trello).map(t => [t.trello, t]));
  for (const c of d.cards) {
    const t = byTrello[c.id]; if (!t) continue;
    const good = tagsOf(c).tags, nt = t.tags.map(g => good.find(x => x !== g && fold(x) === g) || g);
    if (nt.join() !== t.tags.join()) { S.tasks[t.id] = { ...t, tags:nt }; fixed++; }
  }
  if (fixed) save();
  const cards = d.cards.filter(c => !c.closed && colOf[c.idList] && !have.has(c.id))
    .sort((x, y) => lists.findIndex(l => l.id === x.idList) - lists.findIndex(l => l.id === y.idList) || (x.pos || 0) - (y.pos || 0));
  const base = Math.max(0, ...Object.values(S.tasks).map(t => t.order || 0));
  const added = [];
  cards.forEach((c, i) => {
    const { impact, tags } = tagsOf(c);
    b.seq = (b.seq || 0) + 1;
    const due = c.due ? dk(Date.parse(c.due)) : '';
    added.push(normTask({ id:rid() + i, board:b.id, col:colOf[c.idList], title:String(c.name || 'Sem título').slice(0, 300), impact, effort:3, tags,
      checks:checks[c.id] || [], notes:String(c.desc || ''), due, order:base + i + 1, num:b.seq, created:Date.parse(c.dateLastActivity) || Date.now(), trello:c.id }));
  });
  if (!added.length) { if (fixed) { closeSheet(); render(); } return toast(fixed ? `Acentos das tags corrigidos em ${fixed} cartões` : cards.length === 0 && have.size ? 'Nada novo: esses cartões já foram importados' : 'Nenhum cartão aberto encontrado'); }
  // cartões que chegam em coluna concluída ficam concluídos, mas sem XP: não inventamos histórico
  S.boards[b.id] = b; added.forEach(t => S.tasks[t.id] = t);
  S.ui.board = b.id; save(); closeSheet(); go('quadro');
  toast(`${added.length} cartões importados do Trello`, () => { added.forEach(t => delete S.tasks[t.id]); S.boards[orig.id] = orig; save(); render(); });
}
const backupText = () => JSON.stringify({ app:'rumo', v:1, exported:new Date().toISOString(), boards:S.boards, tasks:S.tasks, habits:S.habits, goals:S.goals, profile:S.profile }, null, 1);
function restore(txt) {
  try {
    const d = JSON.parse(txt);
    if (!d || typeof d !== 'object' || !d.boards || !d.tasks) throw 0;
    const before = { boards:S.boards, tasks:S.tasks, habits:S.habits, goals:S.goals, profile:S.profile };
    S.boards = d.boards; S.tasks = d.tasks; S.habits = d.habits || {}; S.goals = d.goals || {}; S.profile = { ...DEF, ...(d.profile || {}) };
    Object.values(S.tasks).forEach(normTask); S.started = true; S.ui.board = null;
    save(); closeSheet(); render();
    toast('Backup restaurado', () => { Object.assign(S, before); save(); render(); });
  } catch { toast('Esse texto não parece um backup do Rumo'); }
}

/* ================= metas: do ano, de 5 e de 10 anos =================
   10 anos é a direção (poucas, mudam pouco). 5 anos são os marcos que levam até lá. As do ano são o que
   dá para fazer agora, cada uma ligada a uma de 5 anos. O prazo das longas anda junto com o tempo
   (sempre "daqui a 5 anos"); por isso, uma vez por ano, cada uma é revista: mantida, ajustada ou concluída.
   Quando o texto muda num ano novo, a versão antiga fica no histórico. */
const thisYear = () => new Date().getFullYear();
const GHN = { ano:'Este ano', 5:'Em 5 anos', 10:'Em 10 anos' };
const GST = { nao:'Ainda não', tentando:'Tentando', feita:'Feita' };
const GPRIO = ['', 'Máxima', 'Alta', 'Média', 'Baixa'];
// cores dos temas: bem diferentes entre si; temas comuns têm cor fixa, os outros pegam a próxima livre
const GTC = ['#3f8f45', '#3d74c2', '#cf4a5a', '#8a55c0', '#d97a1f', '#23928a', '#b8901a', '#c2508f', '#6b7c2e', '#5a5fd0'];
const GTFIX = { financeiro:0, dinheiro:0, carreira:1, 'carreira formal':1, trabalho:1, 'bem-estar':2, saude:2, proposito:3, familia:4, estudos:5, estudo:5, lazer:6, relacionamentos:7, amor:7 };
function gthColor(t) {
  const k = fold(t); if (k in GTFIX) return GTC[GTFIX[k]];
  const used = new Set(), names = [...new Set(goalsAll().map(g => fold(g.theme)).filter(Boolean))].sort();
  for (const n of names) if (n in GTFIX) used.add(GTFIX[n]);
  let i = 0; for (const n of names.filter(n => !(n in GTFIX))) { while (used.has(i % GTC.length) && used.size < GTC.length) i++; if (n === k) return GTC[i % GTC.length]; used.add(i % GTC.length); }
  return tagColor(k);
}
const gthChip = t => `<span class="gth" style="--c:${gthColor(t)}">${esc(t)}</span>`;
const GOAL_XP = { ano:60, 5:150, 10:300 };
const goalsAll = () => Object.values(S.goals).sort((a, b) => (a.prio || 4) - (b.prio || 4) || (a.order || 0) - (b.order || 0) || (a.created || 0) - (b.created || 0));
const goalsOf = (h, y) => goalsAll().filter(g => g.h === h && (h !== 'ano' || g.y === y));
const gYears = () => [...new Set([thisYear(), ...goalsAll().filter(g => g.h === 'ano').map(g => g.y)])].sort();
const gReview = g => g.h !== 'ano' && g.st !== 'feita' && (g.rev || new Date(g.created || Date.now()).getFullYear()) < thisYear();
const gLinks = g => ({ tasks:Object.values(S.tasks).filter(t => t.goal === g.id), habits:Object.values(S.habits).filter(h => h.goal === g.id) });
// metas que podem receber tarefas e hábitos: as do ano atual e as longas que não estão feitas
const goalChoices = cur => goalsAll().filter(g => g.id === cur || (g.st !== 'feita' && (g.h !== 'ano' || g.y === thisYear())));
const goalSelect = (id, cur) => `<select id="${id}" class="pin"><option value="">Nenhuma</option>${['ano', '5', '10'].map(h => {
  const l = goalChoices(cur).filter(g => g.h === h); return l.length ? `<optgroup label="${GHN[h]}${h === 'ano' ? ' (' + thisYear() + ')' : ''}">${l.map(g => `<option value="${esc(g.id)}" ${g.id === cur ? 'selected' : ''}>${esc(g.title.slice(0, 70))}</option>`).join('')}</optgroup>` : ''; }).join('')}</select>`;
function setGoalSt(id, st) {
  const before = clone(S.goals[id]), g = clone(before), lv = stats().level;
  g.st = st;
  let gained = 0;
  if (st === 'feita' && !g.doneAt) { g.doneAt = Date.now(); g.xp = GOAL_XP[g.h] || 60; gained = g.xp; }
  if (st !== 'feita') { g.doneAt = null; g.xp = 0; }
  putGoal(g);
  return { gained, lv, undo:() => putGoal(before) };
}
// metas com número: começo, agora e alvo (aceita 45k, 45 mil, 45.000, 1,5)
function parseNum(v) {
  if (typeof v === 'number') return isFinite(v) ? v : null;
  let s = String(v ?? '').trim().toLowerCase().replace(/^r\$\s*/, ''); if (!s) return null;
  let m = 1; const mm = s.match(/\s*(k|mil|mi|milh[õo]es|milh[ãa]o|m)$/u);
  if (mm) { m = mm[1] === 'k' || mm[1] === 'mil' ? 1e3 : 1e6; s = s.slice(0, mm.index); }
  s = s.replace(/\s/g, '');
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '');
  const n = parseFloat(s.replace(',', '.')); return isFinite(n) ? n * m : null;
}
const isMoney = u => /^(r\$|reais|real)$/i.test(String(u || '').trim());
function fmtN(n, unit) {
  const s = new Intl.NumberFormat('pt-BR', { notation:Math.abs(n) >= 10000 ? 'compact' : 'standard', maximumFractionDigits:1 }).format(n);
  return isMoney(unit) ? 'R$ ' + s : s + (unit ? ' ' + unit : '');
}
function gProg(g) {
  if (g.tgt == null) return null;
  const ini = g.ini || 0, cur = g.cur ?? ini, span = g.tgt - ini;
  const pct = span ? Math.max(0, Math.min(1, (cur - ini) / span)) : cur === g.tgt ? 1 : 0;
  let pace = '', ok = true;
  if (g.h === 'ano' && g.y === thisYear() && pct < 1 && g.st !== 'feita') {
    const y0 = new Date(g.y, 0, 1).getTime(), f = (Date.now() - y0) / (new Date(g.y + 1, 0, 1).getTime() - y0);
    ok = pct >= f - .04; pace = ok ? 'no ritmo' : 'atrás do ritmo: o esperado hoje era ' + fmtN(ini + span * f, g.unit);
  }
  return { pct, txt:fmtN(cur, g.unit) + ' de ' + fmtN(g.tgt, g.unit), pace, ok };
}
// sugere o alvo a partir do título ("Ter 45k investidos" → 45 mil)
function gSuggest(title) {
  const m = String(title || '').match(/(\d[\d.,]*)\s*(k|mil|mi)?\b\s*([\p{L}$]+)?/u); if (!m) return null;
  const n = parseNum(m[1] + (m[2] || '')); if (!n) return null;
  return { n, unit:/invest|reais|guardad|poupad|junt|renda|ganh/i.test(title) ? 'R$' : (m[2] ? '' : (m[3] || '')) };
}
function goalRow(g) {
  const L = gLinks(g), par = g.parent && S.goals[g.parent];
  const open = L.tasks.filter(t => !isDone(t)).length;
  const meta = [g.prio ? 'P' + g.prio : '', g.theme ? gthChip(g.theme) : '',
    par ? `↑ ${esc(par.title.slice(0, 40))}` : '',
    L.tasks.length ? `${L.tasks.length} tarefa${L.tasks.length > 1 ? 's' : ''}${open ? ` (${open} aberta${open > 1 ? 's' : ''})` : ''}` : '',
    L.habits.length ? `${L.habits.length} hábito${L.habits.length > 1 ? 's' : ''}` : ''].filter(Boolean).join(' · ');
  const nx = { nao:'tentando', tentando:'feita', feita:'nao' }[g.st || 'nao'];
  return `<div class="gitem st-${g.st || 'nao'}"><button type="button" class="gst" data-gst="${esc(g.id)}" data-nx="${nx}" title="${GST[g.st || 'nao']} → ${GST[nx]}" aria-label="${GST[g.st || 'nao']}. Mudar para ${GST[nx]}">${g.st === 'feita' ? ic('check') : ''}</button>
    <button type="button" class="gmain" data-gedit="${esc(g.id)}"><b>${esc(g.title)}</b>${meta ? `<small>${meta}</small>` : ''}${(() => { const p = gProg(g); return p ? `<span class="gpb${p.ok ? '' : ' late'}"><i style="width:${p.pct * 100}%"></i></span><small class="gpt">${esc(p.txt)} · ${Math.round(p.pct * 100)}%${p.pace ? ` · <em class="${p.ok ? 'ok' : 'late'}">${esc(p.pace)}</em>` : ''}</small>` : ''; })()}</button>
    ${gReview(g) ? `<button type="button" class="btn grv" data-grev="${esc(g.id)}" title="Ainda faz sentido? Marque como revista em ${thisYear()}">Revisar</button>` : ''}</div>`;
}
function vGoals() {
  const ty = thisYear(), y = S.ui.gy && S.ui.gy <= ty + 1 && S.ui.gy > 1990 ? S.ui.gy : ty;
  const ys = goalsOf('ano', y), done = ys.filter(g => g.st === 'feita').length, pct = ys.length ? done / ys.length : 0;
  const by = S.ui.gby === 'prio' ? 'prio' : 'tema';
  // filtros: tema e esconder as feitas
  const themes = [...new Set(goalsAll().filter(g => g.h !== 'ano' || g.y === y).map(g => g.theme).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const fth = themes.includes(S.ui.gth) ? S.ui.gth : '', hide = !!S.ui.ghide;
  const okTh = g => !fth || g.theme === fth, show = g => okTh(g) && !(hide && g.st === 'feita');
  const groups = {};
  for (const g of ys.filter(okTh)) { const k = by === 'prio' ? (g.prio ? 'Prioridade ' + g.prio + ' · ' + GPRIO[g.prio] : 'Sem prioridade') : (g.theme || 'Sem tema'); (groups[k] = groups[k] || []).push(g); }
  const gk = Object.keys(groups).sort((a, b) => by === 'prio' ? a.localeCompare(b) : groups[b].length - groups[a].length || a.localeCompare(b));
  const nVis = ys.filter(show).length;
  const yearList = ys.length ? (nVis ? gk.map(k => { const l = groups[k], d = l.filter(g => g.st === 'feita').length, v = l.filter(show);
      return v.length ? `<div class="ggrp"><h3>${by === 'tema' && k !== 'Sem tema' ? gthChip(k) : esc(k)}<small>${d}/${l.length}</small></h3>${v.map(goalRow).join('')}</div>` : ''; }).join('')
      : `<p class="hnone">${hide ? 'Tudo feito por aqui! 🌱' : 'Nenhuma meta com esse tema.'}</p>`)
    : `<p class="hnone">Nenhuma meta para ${y} ainda.${y > ty ? '' : ' Crie uma ou importe a sua planilha.'}</p>`;
  const prevOpen = goalsOf('ano', y - 1).filter(g => g.st !== 'feita');
  const long = h => { const l = goalsOf(h, null).filter(show); return `<section class="gcard glong">
      <h2 class="hh">${GHN[h]}<small>até ${ty + +h}</small></h2>
      ${l.length ? l.map(goalRow).join('') : `<p class="hnone">${h === '10' ? 'Quem você quer ser e onde quer estar daqui a 10 anos? Três a cinco frases bastam.' : 'Que marcos concretos levam às metas de 10 anos?'}</p>`}
      <button type="button" class="ghostbtn" data-gnew="${h}">+ Meta de ${h} anos</button></section>`; };
  const pend = goalsAll().filter(gReview);
  const late = new Date().getMonth() === 11 || new Date().getMonth() === 0;
  return `<div class="gl">
    <section class="gcard gyear">
      <div class="gyh"><button type="button" class="ib" data-gy="${y - 1}" aria-label="Ano anterior">${ic('left')}</button><h2>${y}</h2><button type="button" class="ib" data-gy="${y + 1}" aria-label="Próximo ano" ${y > ty ? 'disabled' : ''}>${ic('right')}</button>
        <span class="sp"></span>${segT('g-by', ['tema', 'prio'], by, ['Por tema', 'Por prioridade'])}</div>
      <div class="gprog"><b>${done}<span> de ${ys.length} feitas</span></b><span class="sbar"><i style="width:${pct * 100}%"></i></span><b>${Math.round(pct * 100)}%</b></div>
      ${y > ty && prevOpen.length && !ys.length ? `<div class="gtip">${sp('sprout', 1)}<span>${prevOpen.length} metas de ${y - 1} não foram concluídas.</span><button type="button" class="btn" data-gcarry="${y}">Trazer para ${y}</button></div>` : ''}
      ${themes.length || done ? `<div class="gfil" role="group" aria-label="Filtrar metas">
        <button type="button" class="gfb" data-gfth="" aria-pressed="${!fth}">Todos</button>
        ${themes.map(t => `<button type="button" class="gfb" data-gfth="${esc(t)}" aria-pressed="${t === fth}" style="--c:${gthColor(t)}"><i></i>${esc(t)}</button>`).join('')}
        <span class="sp"></span><button type="button" class="gfb gfh" data-ghide aria-pressed="${hide}">${hide ? ic('check') : ''}Esconder feitas</button></div>` : ''}
      ${yearList}
      <div class="gacts"><button type="button" class="ghostbtn" data-gnew="ano">+ Meta de ${y}</button><button type="button" class="btn" data-act="gimp">${ic('plus')} Importar planilha (.csv)</button><input type="file" id="g-file" accept=".csv,text/csv" hidden></div>
    </section>
    <div class="gside">
      ${long('5')}${long('10')}
      <section class="gcard grev${pend.length || late ? ' on' : ''}">
        <h2 class="hh">Revisão anual<small>${pend.length ? pend.length + ' para revisar' : late ? 'é época de fazer' : 'em dezembro ou janeiro'}</small></h2>
        <ol>
          <li><b>Feche ${late && new Date().getMonth() === 0 ? ty - 1 : ty}.</b> Marque o que foi feito e veja o que ficou.</li>
          <li><b>Releia as de 10 anos.</b> Ainda é isso que você quer? Ajuste o texto: a versão antiga fica guardada.</li>
          <li><b>Ajuste as de 5 anos.</b> O prazo anda junto (agora até ${ty + 5}). Conclua, troque ou mantenha cada uma e toque em <i>Revisar</i>.</li>
          <li><b>Escolha as metas de ${late && new Date().getMonth() === 11 ? ty + 1 : ty}.</b> Poucas e ligadas a uma meta de 5 anos. ${late && new Date().getMonth() === 11 ? `<button type="button" class="linkbtn" data-gy="${ty + 1}">Planejar ${ty + 1} →</button>` : ''}</li>
          <li><b>Ligue tarefas e hábitos.</b> Na página da tarefa ou no hábito, escolha a meta. Assim a meta vira coisa da semana.</li>
        </ol>
      </section>
    </div>
  </div>`;
}
/* ---- editor de meta ---- */
let GE = null;
function openGoal(id, preset) {
  const isNew = !id;
  GE = isNew ? { id:rid(), h:'ano', y:S.ui.gy || thisYear(), title:'', prio:2, theme:'', st:'nao', parent:'', notes:'', created:Date.now(), order:goalsAll().length, ...preset, isNew:true }
             : { ...clone(S.goals[id]), isNew:false };
  drawGoalSheet(true);
}
function drawGoalSheet(first) {
  const g = GE, L = gLinks(g), themes = [...new Set(goalsAll().map(x => x.theme).filter(Boolean))].sort();
  const parents = goalsAll().filter(x => x.id !== g.id && (g.h === 'ano' ? x.h !== 'ano' : g.h === '5' ? x.h === '10' : false));
  openSheet(`<form id="ge" autocomplete="off">
    <div class="dh"><h2>${g.isNew ? 'Nova meta' : 'Meta'}</h2><button type="button" class="ib x" data-close aria-label="Fechar">${ic('x')}</button></div>
    <label class="fld"><span>Meta</span><textarea id="ge-title" class="in grow" rows="1" placeholder="Ex.: Ter 45 mil investidos" ${first && g.isNew ? 'autofocus' : ''}>${esc(g.title)}</textarea></label>
    <div class="fld"><span>Prazo</span>${segT('ge-h', ['ano', '5', '10'], g.h, ['Um ano', '5 anos', '10 anos'])}</div>
    ${g.h === 'ano' ? `<label class="fld"><span>Ano</span><input id="ge-y" class="in" type="number" inputmode="numeric" min="2000" max="2100" value="${g.y}"></label>` : ''}
    <div class="fld"><span>Prioridade</span>${segT('ge-p', [1, 2, 3, 4], g.prio || 4, GPRIO.slice(1))}</div>
    <div class="fld"><span>Status</span>${segT('ge-st', ['nao', 'tentando', 'feita'], g.st || 'nao', Object.values(GST))}</div>
    ${(() => { const sg = gSuggest(g.title), num = v => v == null || v === '' ? '' : typeof v === 'number' ? v.toLocaleString('pt-BR') : esc(v);
      return `<div class="fld"><span>Progresso em número (opcional)</span><div class="gnum">
      <label><small>Começo</small><input id="ge-ini" class="in" inputmode="decimal" value="${num(g.ini)}" placeholder="0"></label>
      <label><small>Agora</small><input id="ge-cur" class="in" inputmode="decimal" value="${num(g.cur)}" placeholder="0"></label>
      <label><small>Alvo</small><input id="ge-tgt" class="in" inputmode="decimal" value="${num(g.tgt)}" placeholder="${sg ? sg.n.toLocaleString('pt-BR') : 'ex.: 12'}"></label>
      <label><small>Unidade</small><input id="ge-unit" class="in" value="${esc(g.unit || '')}" placeholder="${sg?.unit ? esc(sg.unit) : 'R$, livros, km'}"></label></div>
      <p class="hint">Aceita 45k, 45 mil ou 45.000. Com um alvo, a meta mostra a barra e diz se você está no ritmo do ano. Chegou no alvo, ela vira Feita.${sg && g.tgt == null ? ` Se deixar o Alvo vazio, uso ${esc(fmtN(sg.n, sg.unit))}, que está no título.` : ''}</p></div>`; })()}
    <label class="fld"><span>Tema</span><input id="ge-theme" class="in" list="ge-themes" value="${esc(g.theme)}" placeholder="Financeiro, Bem-estar, Carreira…"><datalist id="ge-themes">${themes.map(t => `<option value="${esc(t)}">`).join('')}</datalist></label>
    ${parents.length ? `<label class="fld"><span>Faz parte de</span><select id="ge-par" class="in"><option value="">Nenhuma</option>${['5', '10'].map(h => { const l = parents.filter(x => x.h === h); return l.length ? `<optgroup label="${GHN[h]}">${l.map(x => `<option value="${esc(x.id)}" ${x.id === g.parent ? 'selected' : ''}>${esc(x.title.slice(0, 70))}</option>`).join('')}</optgroup>` : ''; }).join('')}</select></label>` : ''}
    <label class="fld"><span>Notas (por que importa, como medir)</span><textarea id="ge-notes" class="in grow" rows="2">${esc(g.notes || '')}</textarea></label>
    ${g.isNew ? '' : `<div class="fld"><span>Ligado a esta meta</span>${L.tasks.length || L.habits.length ? `<div class="glinks">${L.tasks.map(t => `<button type="button" class="glk${isDone(t) ? ' done' : ''}" data-gtask="${esc(t.id)}">${isDone(t) ? '✓' : '○'} ${esc(keyOf(t))} ${esc(t.title)}</button>`).join('')}${L.habits.map(h => `<span class="glk">${sp(h.icon || 'leaf', 1)} ${esc(h.name)}</span>`).join('')}</div>` : '<p class="hint">Nada ainda. Na página de uma tarefa ou no editor de um hábito, escolha esta meta em "Meta".</p>'}</div>`}
    ${(g.hist || []).length ? `<div class="fld"><span>Como esta meta mudou</span><ul class="ghist">${g.hist.map(v => `<li><b>${v.y}</b> ${esc(v.title)}</li>`).join('')}</ul></div>` : ''}
    <div class="foot"><button type="submit" class="primary">${g.isNew ? 'Criar meta' : 'Salvar'}</button>${g.isNew ? '' : `<button type="button" class="btn danger" id="ge-del">${ic('trash')} Excluir</button>`}<span class="sp"></span><button type="button" class="btn" data-close>Cancelar</button></div>
  </form>`, () => { GE = null; });
  document.querySelectorAll('#ge .grow').forEach(grow);
}
function saveGoal() {
  const { isNew, ...g } = GE; g.title = g.title.trim();
  if (!g.title) { $('#ge-title').focus(); return; }
  const old = S.goals[g.id];
  // meta longa reescrita num ano novo: guarda a versão anterior
  if (old && g.h !== 'ano' && old.title !== g.title) {
    const oy = old.rev || new Date(old.created || Date.now()).getFullYear();
    if (oy < thisYear()) g.hist = [...(old.hist || []), { y:oy, title:old.title }];
  }
  if (old && old.title !== g.title && g.h !== 'ano') g.rev = thisYear();
  if (g.h !== 'ano') delete g.y; else g.y = +g.y || thisYear();
  for (const k of ['ini', 'cur', 'tgt']) { const v = parseNum(g[k]); if (v == null) delete g[k]; else g[k] = v; }
  g.unit = String(g.unit || '').trim(); if (!g.unit) delete g.unit;
  if (g.tgt == null && (g.cur != null || g.ini != null)) { // preencheu o Agora mas não o Alvo
    const sg = gSuggest(g.title);
    if (sg) { g.tgt = sg.n; if (!g.unit && sg.unit) g.unit = sg.unit; }
    else { const el = $('#ge-tgt'); el?.focus(); el?.classList.add('need'); toast('Falta o Alvo: até quanto você quer chegar?'); return; }
  }
  if (g.tgt == null) { delete g.ini; delete g.cur; }
  else if (g.cur != null) { // número manda no status: chegou no alvo vira Feita; começou a andar vira Tentando
    const ini = g.ini || 0, hit = g.tgt >= ini ? g.cur >= g.tgt : g.cur <= g.tgt;
    if (hit) g.st = 'feita'; else if (g.cur !== ini && g.st === 'nao') g.st = 'tentando';
  }
  if (g.st === 'feita' && !g.doneAt) { g.doneAt = Date.now(); g.xp = GOAL_XP[g.h] || 60; }
  if (g.st !== 'feita') { g.doneAt = null; g.xp = 0; }
  if (!g.parent) delete g.parent;
  const lv = stats().level, gained = g.st === 'feita' && !(old && old.st === 'feita') ? g.xp : 0;
  GE = null; closeSheet(); putGoal(g);
  if (g.h === 'ano') S.ui.gy = g.y;
  if (isNew && S.ui.view !== 'metas') go('metas');
  if (gained) reward(gained, lv, null, () => putGoal(old || g));
}
/* ---- importar a planilha de metas (CSV exportado do Google Planilhas ou do Excel) ---- */
function csvRows(txt) {
  const rows = []; let row = [], cell = '', q = false;
  const sep = (txt.split('\n')[0].match(/;/g) || []).length > (txt.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) { if (c === '"') { if (txt[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && txt[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
function goalsImport(txt, y) {
  const rows = csvRows(txt.replace(/^\uFEFF/, ''));
  const hi = rows.findIndex(r => r.some(c => fold(c) === 'objetivo' || fold(c) === 'meta'));
  if (hi < 0) return toast('Não achei a coluna "Objetivo" (ou "Meta") na planilha');
  const H = rows[hi].map(c => fold(c).replace(/[?:]/g, '').trim());
  const col = (...ns) => H.findIndex(c => ns.includes(c));
  const ci = { t:col('objetivo', 'meta'), p:col('prioridade'), th:col('tema', 'area'), f:col('feito', 'feita', 'concluido', 'concluida'), tr:col('tentando', 'em andamento') };
  const yes = v => /^(true|verdadeiro|sim|x|1|✓)$/i.test(String(v || '').trim());
  const before = clone(S.goals); let n = 0, k = goalsAll().length;
  for (const r of rows.slice(hi + 1)) {
    const title = String(r[ci.t] || '').trim(); if (!title) continue;
    if (goalsAll().some(g => g.h === 'ano' && g.y === y && fold(g.title) === fold(title))) continue;
    const st = yes(r[ci.f]) ? 'feita' : yes(r[ci.tr]) ? 'tentando' : 'nao';
    const prio = Math.min(4, Math.max(1, parseInt(r[ci.p], 10) || 4));
    const g = { id:rid() + n, h:'ano', y, title, prio, theme:ci.th >= 0 ? String(r[ci.th] || '').trim() : '', st, notes:'', created:Date.now(), order:k++, doneAt:null, xp:0 };
    S.goals[g.id] = g; n++;
  }
  if (!n) return toast('Nada novo: essas metas já estão aqui');
  S.ui.gy = y; save(); render();
  toast(`${n} metas importadas para ${y}`, () => { S.goals = before; save(); render(); });
}

/* ---- trocar quadro (celular) ---- */
function openSwitch() {
  const st = stats();
  openSheet(`<div><div class="dh"><h2>Quadros</h2><button type="button" class="ib x" data-close aria-label="Fechar">${ic('x')}</button></div>
    <div class="player" style="margin-bottom:6px">${$('#player').innerHTML}</div>
    <div class="bl">${boardsSorted().map(b => `<button type="button" data-b="${esc(b.id)}" aria-current="${b.id === S.ui.board}"><span class="dot" style="background:${thOf(b.bg).field}"></span>${esc(b.name)}</button>`).join('')}
      <button type="button" data-v="habitos" aria-current="${S.ui.view === 'habitos'}"><span class="dot" style="background:${HC[1]}"></span>Hábitos</button>
      <button type="button" data-v="metas" aria-current="${S.ui.view === 'metas'}"><span class="dot" style="background:#c99a3a"></span>Metas</button></div>
    <div class="foot" style="border:0;padding:0">${curBoard() ? `<button type="button" class="btn" data-act="editboard">Editar quadro atual</button>` : ''}<button type="button" class="btn" data-act="newboard">+ Novo quadro</button></div></div>`);
  void st;
}

/* ================= toast e efeitos ================= */
let toastT = 0;
function toast(msg, undo) {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button type="button">Desfazer</button>' : ''}`;
  if (undo) el.querySelector('button').onclick = () => { undo(); el.classList.remove('on'); };
  el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 5000);
}
function burst(at, text) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const fx = $('#fx'), x = at?.x ?? innerWidth / 2, y = at?.y ?? innerHeight / 2;
  const cols = [getComputedStyle(document.body).getPropertyValue('--acc'), '#7f9a4a', '#f2c14e', '#a9c27a', '#e8a898'];
  for (let i = 0; i < 16; i++) {
    const p = document.createElement('i'); p.className = 'pt';
    const a = Math.random() * Math.PI * 2, r = 40 + Math.random() * 60;
    p.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % cols.length]};--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r - 30}px`;
    fx.appendChild(p); setTimeout(() => p.remove(), 850);
  }
  const t = document.createElement('span'); t.className = 'plus'; t.textContent = text; t.style.cssText = `left:${x - 30}px;top:${y - 30}px`;
  fx.appendChild(t); setTimeout(() => t.remove(), 1000);
}

/* ================= arrastar e soltar (mouse e toque) ================= */
let press = null, justDragged = 0, asRaf = 0;
function startDrag(st, x, y) {
  st.started = true;
  const el = st.card, r = el.getBoundingClientRect();
  const ghost = el.cloneNode(true); ghost.classList.add('ghost'); ghost.style.width = r.width + 'px';
  document.body.appendChild(ghost);
  el.classList.add('ph');
  drag = { id:st.id, el, ghost, ox:x - r.left, oy:y - r.top, x, y };
  moveDrag(x, y);
  asRaf = requestAnimationFrame(autoScroll);
}
function moveDrag(x, y) {
  drag.x = x; drag.y = y;
  drag.ghost.style.transform = `translate(${x - drag.ox}px,${y - drag.oy}px) rotate(2deg)`;
  const under = document.elementFromPoint(x, y);
  const list = under?.closest('.list') || under?.closest('.col')?.querySelector('.list');
  if (!list) return;
  const cards = [...list.querySelectorAll('.card:not(.ph)')];
  const before = cards.find(c => { const r = c.getBoundingClientRect(); return y < r.top + r.height / 2; });
  if (before) { if (before.previousElementSibling !== drag.el) list.insertBefore(drag.el, before); }
  else if (list.lastElementChild !== drag.el) list.appendChild(drag.el);
}
function autoScroll() {
  if (!drag) return;
  const cols = $('#cols'), { x, y } = drag;
  if (cols) {
    const r = cols.getBoundingClientRect(), edge = x < r.left + 44 ? -1 : x > r.right - 44 ? 1 : 0;
    if (matchMedia('(max-width:900px)').matches) {
      const now = performance.now();
      if (!edge) drag.edgeT = 0;
      else if (!drag.edgeT) drag.edgeT = now;
      else if (now - drag.edgeT > 420) {
        const f = cols.querySelector('.col'); drag.edgeT = now + 300;
        cols.scrollBy({ left:edge * (f.getBoundingClientRect().width + parseFloat(getComputedStyle(cols).columnGap || 0)), behavior:'smooth' });
        setTimeout(() => { if (drag) moveDrag(drag.x, drag.y); }, 380);
      }
    } else if (edge) cols.scrollLeft += edge * 12;
  }
  const list = drag.el.parentElement;
  if (list) { const r = list.getBoundingClientRect(); if (y < r.top + 40) list.scrollTop -= 10; else if (y > r.bottom - 40) list.scrollTop += 10; }
  asRaf = requestAnimationFrame(autoScroll);
}
function endDrag(cancel) {
  if (!drag) return;
  cancelAnimationFrame(asRaf);
  const d = drag; drag = null;
  d.ghost.remove(); d.el.classList.remove('ph');
  justDragged = Date.now();
  if (!cancel) {
    const list = d.el.parentElement, colId = list?.dataset.c;
    if (colId) {
      const before = clone(S.tasks[d.id]), t = clone(before);
      const o = el => el ? (S.tasks[el.dataset.t]?.order || 0) : null;
      const p = o(d.el.previousElementSibling), n = o(d.el.nextElementSibling);
      const order = p != null && n != null ? (p + n) / 2 : p != null ? p + 1 : n != null ? n - 1 : 0;
      if (t.col !== colId || !sorts().length) {
        const lv = stats().level;
        const gained = moveTask(t, colId, order);
        putTask(t);
        if (gained) reward(gained, lv, { x:d.x, y:d.y }, () => putTask(before));
        pend = false; return;
      }
    }
  }
  pend = false; draw();
}
document.addEventListener('pointerdown', e => {
  if (DR && !e.target.closest('.draft,[data-act=newcard],#sheet,#toast')) { if (DR.title.trim()) createDraft(false); else { DR = null; render(); } }
  const card = e.target.closest('#cols .card:not(.draft)');
  if (!card || e.button > 0 || e.target.closest('button,input,a,[data-tag]')) return;
  press = { card, id:card.dataset.t, x:e.clientX, y:e.clientY, pid:e.pointerId, type:e.pointerType, started:false };
  if (e.pointerType !== 'mouse') { const st = press; st.timer = setTimeout(() => { if (press === st) startDrag(st, st.lx ?? st.x, st.ly ?? st.y); }, 280); }
});
document.addEventListener('pointermove', e => {
  const st = press; if (!st || e.pointerId !== st.pid) return;
  if (!st.started) {
    const dist = Math.hypot(e.clientX - st.x, e.clientY - st.y);
    st.lx = e.clientX; st.ly = e.clientY;
    if (st.type === 'mouse') { if (dist > 5) startDrag(st, e.clientX, e.clientY); }
    else if (dist > 10) { clearTimeout(st.timer); press = null; }
    return;
  }
  if (st.type === 'mouse') moveDrag(e.clientX, e.clientY);
});
document.addEventListener('pointerup', e => { if (press && e.pointerId === press.pid) { clearTimeout(press.timer); const was = press.started; press = null; if (was && e.pointerType === 'mouse') endDrag(false); } });
document.addEventListener('pointercancel', e => { if (press && !press.started) { clearTimeout(press.timer); press = null; } });
document.addEventListener('touchmove', e => { if (drag) { e.preventDefault(); const t = e.touches[0]; moveDrag(t.clientX, t.clientY); } }, { passive:false });
document.addEventListener('touchend', () => { if (drag) { press = null; endDrag(false); } });
document.addEventListener('touchcancel', () => { if (drag) { press = null; endDrag(true); } });
document.addEventListener('contextmenu', e => { if (e.target.closest('#cols .card') && (drag || press)) e.preventDefault(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (drag) endDrag(true); else closeSheet(); } });

/* ================= eventos ================= */
function go(v) { S.ui.view = v; if (location.hash.slice(1) !== v) location.hash = v; render(); }
function newThing() {
  if (S.ui.view === 'habitos') return openHabit();
  if (S.ui.view === 'metas') return openGoal();
  const b = curBoard(); if (!b) return openBoard();
  openTask(null, normTask({ id:rid(), board:b.id, col:b.cols.find(c => !c.done)?.id || b.cols[0].id, title:'', created:Date.now(), due:S.ui.view === 'hoje' ? dk(Date.now()) : '' }));
}
function starter() {
  const w = { id:rid(), name:'Trabalho', key:'TRB', bg:'lago', cols:mkCols(TPL.trabalho), seq:0, order:0 };
  const v = { id:rid(), name:'Vida', key:'VID', bg:'musgo', cols:mkCols(TPL.vida), seq:0, order:1 };
  S.boards[w.id] = w; S.boards[v.id] = v;
  [['Arraste este cartão para outra coluna (no celular, segure e arraste)', 2, 1],
   ['Toque no círculo para concluir e ganhar XP', 3, 1],
   ['Abra um cartão e defina impacto e esforço', 4, 1],
   ['Escreva no campo abaixo: Comprar presente #casa !4 ~2', 3, 2]].forEach(([title, i, e], k) => {
    const t = normTask({ id:rid() + k, board:v.id, col:v.cols[1].id, title, impact:i, effort:e, tags:['dica'], order:k, num:++v.seq, created:Date.now() });
    S.tasks[t.id] = t;
  });
  S.started = true; S.ui.board = v.id; save(); go('quadro');
}

$('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) go(b.dataset.v); });
$('#bnav').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) go(b.dataset.v); });
$('#boards').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.v) return go(b.dataset.v);
  S.ui.board = b.dataset.b; if (HOMEV.includes(S.ui.view)) S.ui.view = 'quadro'; go(S.ui.view);
});
$('#player').onclick = () => go('semana');
$('#sidehide').onclick = () => { S.ui.noside = true; saveUi(); render(); };
$('#sideshow').onclick = () => { S.ui.noside = false; saveUi(); render(); };
$('#lvchip').onclick = () => go('semana');
$('#newboard').onclick = () => openBoard();
$('#gear').onclick = $('#gear2').onclick = openSettings;
$('#add').onclick = newThing;
$('#bsw').onclick = () => {
  if (matchMedia('(max-width:900px)').matches || S.ui.noside) return openSwitch();
  if (HOMEV.includes(S.ui.view)) return;
  if (curBoard()) openBoard(curBoard().id);
};
$('#q').addEventListener('input', e => { S.ui.q = e.target.value; $('.search').classList.toggle('has', !!S.ui.q); render(); });
/* ---- painel Ordenar e exibir ---- */
function cardFieldsHtml() {
  const o = cardOpt();
  return `<div class="cflds">${CARDF.map(([k, n]) => `<button type="button" data-cfld="${k}" aria-pressed="${!!o[k]}">${ic('check')}${n}</button>`).join('')}${fieldsOf(curBoard()).map(f => `<button type="button" data-cfc="${esc(f.id)}" aria-pressed="${!!f.card}">${ic('check')}${esc(f.name)}</button>`).join('')}</div>`;
}
function toggleCardField(b) {
  const k = b.dataset.cfld, o = cardOpt(); o[k] = !o[k];
  S.profile.card = o; save(); render();
  document.querySelectorAll(`[data-cfld="${k}"]`).forEach(x => x.setAttribute('aria-pressed', o[k]));
}
const opts = (pairs, cur) => pairs.map(([v, n]) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${esc(n)}</option>`).join('');
// no celular, Filtrar e Ordenar dividem um botão só: abas no topo da janela
const ptabs = cur => S.ui.view === 'quadro' || S.ui.view === 'lista' ? `<div class="ptabs" role="tablist"><button type="button" role="tab" data-ptab="f" aria-selected="${cur === 'f'}">Filtrar${filters().filter(r => NOVAL.includes(r.op) || (r.v != null && r.v !== '')).length ? ` (${filters().filter(r => NOVAL.includes(r.op) || (r.v != null && r.v !== '')).length})` : ''}</button><button type="button" role="tab" data-ptab="s" aria-selected="${cur === 's'}">Ordenar${sorts().length ? ` (${sorts().length})` : ''}</button></div>` : '';
function drawPop() {
  const l = sorts(), used = new Set(l.map(s => s.f));
  const cur = JSON.stringify(l);
  $('#sortpop').innerHTML = `${ptabs('s')}<div class="ph"><b>Ordenar</b><span class="hint">A 1ª regra manda; empatou, vale a próxima.</span></div>
    <div class="srows">${l.map((s, i) => `<div class="srow" data-i="${i}">
      <span class="sn">${i + 1}º</span>
      <select class="in" data-sf aria-label="Campo da regra ${i + 1}">${opts(allSortFields().filter(([k]) => k === s.f || !used.has(k)), s.f)}</select>
      <select class="in" data-sd aria-label="Direção da regra ${i + 1}">${opts([['desc', fdef(s.f).d[0]], ['asc', fdef(s.f).d[1]]], s.d)}</select>
      <button type="button" class="ib" data-sup aria-label="Subir regra ${i + 1}" ${i ? '' : 'disabled'}>${ic('up')}</button>
      <button type="button" class="ib" data-sx aria-label="Remover regra ${i + 1}">${ic('x')}</button></div>`).join('')
      || '<p class="hint" style="margin:4px 0">Sem regras: os cartões ficam na ordem em que você arrastar.</p>'}</div>
    <div class="sacts">${allSortFields().some(([k]) => !used.has(k)) ? `<button type="button" class="ghostbtn" data-sadd>+ Adicionar regra</button>` : ''}${l.length ? `<button type="button" class="ghostbtn" data-sclr>${ic('trash')} Tirar todas (ordem manual)</button>` : ''}</div>
    <div class="spre"><span class="hint">Atalhos</span>${SORT_PRE.map(([n, v], i) => `<button type="button" data-spre="${i}" aria-pressed="${JSON.stringify(v) === cur}">${esc(n)}</button>`).join('')}</div>
    <div class="ph" style="margin-top:14px"><b>Mostrar nos cartões</b></div>${cardFieldsHtml()}`;
}
function openPop() { closeFilt(); drawPop(); $('#sortpop').hidden = false; $('#sort').setAttribute('aria-expanded', 'true'); }
function closePop() { const p = $('#sortpop'); if (p && !p.hidden) { p.hidden = true; $('#sort').setAttribute('aria-expanded', 'false'); } }
const setSorts = l => { S.ui.sorts = l; saveUi(); render(); };
function openFilt() { closePop(); drawFilt(); $('#filtpop').hidden = false; $('#filt').setAttribute('aria-expanded', 'true'); if (!filters().length) setFilters([fNew('impact')]); }
function closeFilt() { const p = $('#filtpop'); if (p && !p.hidden) { p.hidden = true; $('#filt').setAttribute('aria-expanded', 'false'); } }
$('#filt').addEventListener('click', () => $('#filtpop').hidden ? openFilt() : closeFilt());
$('#filtpop').addEventListener('click', e => {
  if (e.target.closest('[data-ptab="s"]')) return openPop();
  const el = e.target, l = clone(filters()), i = +el.closest('[data-i]')?.dataset.i;
  if (el.closest('[data-fx]')) l.splice(i, 1);
  else if (el.closest('[data-fadd]')) l.push(fNew('status'));
  else if (el.closest('[data-fclr]')) l.length = 0;
  else return;
  setFilters(l); drawFilt();
});
$('#filtpop').addEventListener('change', e => {
  if (e.target.id === 'fp-all') { S.ui.all = e.target.checked; return render(); }
  const el = e.target, l = clone(filters()), i = +el.closest('[data-i]')?.dataset.i;
  if (el.matches('[data-ff]')) l[i] = fNew(el.value);
  else if (el.matches('[data-fo]')) l[i].op = el.value;
  else if (el.matches('[data-fvv]')) l[i].v = el.value;
  else return;
  setFilters(l); if (!el.matches('input')) drawFilt();
});
$('#filtpop').addEventListener('input', e => {
  const el = e.target; if (!el.matches('input[data-fvv]')) return;
  const l = clone(filters()), i = +el.closest('[data-i]').dataset.i; l[i].v = el.value;
  S.ui.filt = { ...(S.ui.filt || {}), [fKey()]:l }; saveUi(); render();
});
$('#sort').addEventListener('click', () => $('#sortpop').hidden ? openPop() : closePop());
$('#sortpop').addEventListener('click', e => {
  if (e.target.closest('[data-ptab="f"]')) return openFilt();
  const el = e.target, l = clone(sorts()), i = +el.closest('[data-i]')?.dataset.i;
  if (el.closest('[data-cfld]')) return toggleCardField(el.closest('[data-cfld]'));
  const cfc = el.closest('[data-cfc]'); if (cfc) { const b = curBoard(); return setBoardFields(b, fieldsOf(b).map(f => f.id === cfc.dataset.cfc ? { ...f, card:!f.card } : f)); }
  if (el.closest('[data-sx]')) { l.splice(i, 1); return setSorts(l); }
  if (el.closest('[data-sup]')) { [l[i - 1], l[i]] = [l[i], l[i - 1]]; return setSorts(l); }
  if (el.closest('[data-sadd]')) { const f = allSortFields().map(([k]) => k).find(k => !l.some(s => s.f === k)); l.push({ f, d:defDir(f) }); return setSorts(l); }
  if (el.closest('[data-sclr]')) return setSorts([]);
  const p = el.closest('[data-spre]'); if (p) return setSorts(clone(SORT_PRE[+p.dataset.spre][1]));
});
$('#sortpop').addEventListener('change', e => {
  const el = e.target, l = clone(sorts()), i = +el.closest('[data-i]')?.dataset.i;
  if (el.matches('[data-sf]')) { l[i] = { f:el.value, d:defDir(el.value) }; return setSorts(l); }
  if (el.matches('[data-sd]')) { l[i].d = el.value; return setSorts(l); }
});
document.addEventListener('pointerdown', e => { if (!e.target.closest('.sortw')) closePop(); if (!e.target.closest('.filtw,#tagbar')) closeFilt(); if (LM && !e.target.closest('#lmenu,[data-lc]')) closeLMenu(); });
addEventListener('resize', () => LM && placeLMenu());
document.addEventListener('scroll', e => { if (LM && !e.target.closest?.('#lmenu')) placeLMenu(); }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sortpop').hidden) { closePop(); $('#sort').focus(); } if (e.key === 'Escape' && LM) closeLMenu(); if (e.key === 'Escape' && !$('#filtpop').hidden) { closeFilt(); $('#filt').focus(); } });
$('#tagbar').addEventListener('click', e => {
  const x = e.target.closest('[data-fpx]'); if (x) { const l = filters(); l.splice(+x.dataset.fpx, 1); return setFilters(l); }
  if (e.target.closest('[data-fpo]')) openFilt();
});

const view = $('#view');
view.addEventListener('scroll', e => { if (e.target.id === 'cols') updDots(); }, true);
view.addEventListener('click', e => {
  if (Date.now() - justDragged < 350) return;
  const el = e.target;
  const act = el.closest('[data-act]')?.dataset.act;
  // metas
  const gg = el.closest('[data-gogo]'); if (gg) return go(gg.dataset.gogo);
  const gs = el.closest('[data-gst]'); if (gs) { const r = gs.getBoundingClientRect(); const res = setGoalSt(gs.dataset.gst, gs.dataset.nx); if (res.gained) reward(res.gained, res.lv, { x:r.left + r.width / 2, y:r.top }, res.undo); return; }
  const ged = el.closest('[data-gedit]'); if (ged) return openGoal(ged.dataset.gedit);
  const grv = el.closest('[data-grev]'); if (grv) { const g = clone(S.goals[grv.dataset.grev]); const before = clone(g); g.rev = thisYear(); putGoal(g); return toast('Meta revista: continua valendo', () => putGoal(before)); }
  const gyb = el.closest('[data-gy]'); if (gyb && !gyb.disabled) { S.ui.gy = +gyb.dataset.gy; return render(); }
  const gn = el.closest('[data-gnew]'); if (gn) return openGoal(null, gn.dataset.gnew === 'ano' ? { h:'ano', y:S.ui.gy || thisYear() } : { h:gn.dataset.gnew, prio:1 });
  const gf = el.closest('[data-gfth]'); if (gf) { S.ui.gth = gf.dataset.gfth && S.ui.gth !== gf.dataset.gfth ? gf.dataset.gfth : ''; saveUi(); return render(); }
  if (el.closest('[data-ghide]')) { S.ui.ghide = !S.ui.ghide; saveUi(); return render(); }
  const gby = el.closest('#g-by button'); if (gby) { S.ui.gby = gby.dataset.v; return render(); }
  const gc = el.closest('[data-gcarry]'); if (gc) {
    const y = +gc.dataset.gcarry, before = clone(S.goals); let k = goalsAll().length;
    for (const g of goalsOf('ano', y - 1).filter(g => g.st !== 'feita')) { const c = { ...clone(g), id:rid() + k, y, st:'nao', doneAt:null, xp:0, created:Date.now(), order:k++, from:g.id }; delete c.upd; S.goals[c.id] = c; }
    save(); render(); return toast(`Metas trazidas para ${y}`, () => { S.goals = before; save(); render(); });
  }
  if (act === 'gimp') return $('#g-file').click();
  if (act === 'starter') return starter();
  if (act === 'newcard') { if (DR?.title.trim()) createDraft(false); DR = newDraft(el.closest('[data-c]').dataset.c); render(); return setTimeout(() => $('#dr-title')?.focus(), 30); }
  if (el.closest('.draft')) {
    const sc = el.closest('.scl button'); if (sc) { const k = sc.parentElement.dataset.scl.slice(3); return draftSet(k, +sc.dataset.v); }
    const ro = el.closest('[data-dro]');
    if (ro) { const k = ro.dataset.dro, f = k.startsWith('cf:') && fieldById(k.slice(3)); if (f && f.type === 'check') return draftSet(k, !DR.f[f.id]); DR.open = DR.open === k ? null : k; render(); return setTimeout(() => document.querySelector('.draft .drow.on input')?.focus(), 30); }
    if (el.closest('[data-dr="open"]')) {
      if (DR.title.trim()) { const t = createDraft(false); if (t) setTimeout(() => openTask(t.id), 50); return; }
      const b = curBoard(), d = DR; DR = null; render();
      return openTask(null, normTask({ id:rid(), board:b.id, col:d.col, title:'', impact:d.impact || 3, effort:d.effort || 3, due:d.due, tags:d.tags, f:{ ...d.f }, created:Date.now() }));
    }
    return;
  }
  if (act === 'blank') { S.started = true; save(); return openBoard(); }
  if (act === 'welsync') { e.preventDefault(); openSettings(); return setTimeout(() => $('#sy-box')?.scrollIntoView({ block:'center' }), 50); }
  if (act === 'addcol') { const b = curBoard(); BE = { ...clone(b), isNew:false }; BE.cols.push({ id:rid(), name:'Nova coluna', done:false }); const last = BE.cols.at(-1).id; drawBoardSheet('ce-' + last); return; }
  if (act === 'colmenu') { const b = curBoard(); BE = { ...clone(b), isNew:false }; return drawBoardSheet('ce-' + el.closest('.col').dataset.c); }
  if (act === 'hnew') return openHabit();
  if (act === 'newtask') return newThing();
  if (act === 'arch') { S.ui.arch = !S.ui.arch; return render(); }
  if (act === 'review') return openReview();
  if (act === 'ics') return icsExport();
  const tag = el.closest('[data-tag]'); if (tag) { const l = filters(); if (!l.some(r => r.f === 'tags' && r.v === tag.dataset.tag)) setFilters([...l, { f:'tags', op:'has', v:tag.dataset.tag }]); return; }
  if (act === 'chk') { const c = el.closest('[data-t]'); const r = el.getBoundingClientRect(); return toggleDone(c.dataset.t, { x:r.left + r.width / 2, y:r.top }); }
  const fd = el.closest('[data-fdone]'); if (fd) { const r = fd.getBoundingClientRect(); return toggleDone(fd.dataset.fdone, { x:r.left + 12, y:r.top }); }
  const fo = el.closest('[data-focus]'); if (fo) { const t = clone(S.tasks[fo.dataset.focus]); t.focus = true; putTask(t); return toast('Adicionada ao foco da semana', () => { t.focus = false; putTask({ ...t }); }); }
  const hd = el.closest('[data-hday]'); if (hd) { S.ui.hday = hd.dataset.hday; return render(); }
  const hw = el.closest('[data-hweek]'); if (hw) { const base = S.ui.hday ? parseDk(S.ui.hday).getTime() : startOfDay(Date.now()); let n = addDays(base, +hw.dataset.hweek); if (n > startOfDay(Date.now())) n = startOfDay(Date.now()); S.ui.hday = dk(n); return render(); }
  const hi = el.closest('[data-hinc]'); if (hi) {
    const key = hi.dataset.k && hi.dataset.k <= dk(Date.now()) ? hi.dataset.k : dk(Date.now());
    const r = hi.getBoundingClientRect();
    const res = bumpHabit(hi.dataset.hinc, key, +hi.dataset.d);
    if (res.gained) reward(res.gained, res.lv, { x:r.left + r.width / 2, y:r.top }, res.undo);
    return;
  }
  const he = el.closest('[data-hedit]'); if (he) return openHabit(he.dataset.hedit);
  const sg = el.closest('[data-sug]'); if (sg) { const [name, target, unit, step, color, icon] = HSUG[+sg.dataset.sug]; const h = { id:rid(), name, target, unit, step, color, icon, days:[0,1,2,3,4,5,6], log:{}, created:startOfDay(Date.now()), order:habitsSorted().length }; return putHabit(h); }
  const th = el.closest('[data-lc]'); if (th) { LM = LM?.k === th.dataset.lc ? null : { k:th.dataset.lc }; return placeLMenu(); }
  if (el.closest('a')) return;
  const t = el.closest('[data-t]'); if (t) return openTask(t.dataset.t);
});
view.addEventListener('keydown', e => {
  const id = e.target.id;
  if (DR && e.key === 'Escape') { e.stopPropagation(); DR = null; return render(); }
  if (DR && e.key === 'Enter') {
    if (id === 'dr-title') { e.preventDefault(); return createDraft(true); }
    if (id === 'dr-tag') { e.preventDefault(); const v = e.target.value.trim().toLowerCase().replace(/^#/, '').replace(/\s+/g, '-'); if (v && !DR.tags.includes(v)) DR.tags.push(v); e.target.value = ''; DR.open = 'tags'; render(); return setTimeout(() => $('#dr-tag')?.focus(), 30); }
    if (e.target.dataset.drf) { e.preventDefault(); const f = fieldById(e.target.dataset.drf); return draftSet('cf:' + f.id, f.type === 'num' ? (e.target.value === '' ? null : +e.target.value) : e.target.value.trim()); }
  }
  if (e.key === 'Enter' && e.target.matches('.card:not(.draft),tr[data-t]')) openTask(e.target.dataset.t);
});
view.addEventListener('toggle', e => { if (e.target.classList?.contains('wmore')) { S.ui.wmore = e.target.open; saveUi(); } }, true);
view.addEventListener('input', e => { if (DR && e.target.id === 'dr-title') DR.title = e.target.value; });
view.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'td-add') { const inp = $('#td-in'), b = curBoard(); if (!b) return openBoard(); const t = newTask(b, null, inp.value); if (!t) return; if (!t.due) t.due = dk(Date.now()); inp.value = ''; putTask(t); toast('Adicionada para hoje em ' + S.boards[t.board].name); setTimeout(() => $('#td-in')?.focus(), 50); return; }
  const f = e.target.closest('.addf'); if (!f) return;
  const input = f.querySelector('input'), b = curBoard();
  const t = newTask(b, f.dataset.c, input.value);
  if (!t) return;
  if (isDoneCol(b, t.col)) { t.doneAt = Date.now(); t.xp = calcXp(t); }
  input.value = ''; putTask(t);
});
view.addEventListener('change', e => {
  if (e.target.id === 'g-file' && e.target.files[0]) { const y = S.ui.gy || thisYear(); e.target.files[0].text().then(t => goalsImport(t, y)); e.target.value = ''; return; }
  if (DR && e.target.id === 'dr-due') { DR.due = e.target.value; return draftSet('due'); }
  if (DR && e.target.dataset.drf) { const f = fieldById(e.target.dataset.drf); if (f.type === 'date' || f.type === 'select') return draftSet('cf:' + f.id, e.target.value); }
  if (e.target.id === 'opt-all') { S.ui.all = e.target.checked; render(); }
  if (e.target.id === 'opt-hide') { S.ui.hideDone = e.target.checked; render(); }
});

/* eventos das folhas */
const dlg = $('#sheet .dlg');
$('#sheet').addEventListener('click', e => {
  const el = e.target;
  if (el.closest('[data-close]')) return closeSheet();
  if (RV && reviewClick(el)) return;
  // trocar quadro
  const bb = el.closest('.bl [data-b]'); if (bb) { S.ui.board = bb.dataset.b; if (HOMEV.includes(S.ui.view)) S.ui.view = 'quadro'; closeSheet(); return go(S.ui.view); }
  const bv = el.closest('.bl [data-v]'); if (bv) { closeSheet(); return go(bv.dataset.v); }
  const act = el.closest('[data-act]')?.dataset.act;
  if (act === 'editboard') { closeSheet(); return openBoard(curBoard().id); }
  if (act === 'newboard') { closeSheet(); return openBoard(); }
  // editor de tarefa
  if (E) {
    const sb = el.closest('.seg button');
    if (sb) { const g = sb.parentElement.id; const v = +sb.dataset.v; if (g === 'ed-imp') E.t.impact = v; if (g === 'ed-eff') E.t.effort = v; sb.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === sb)); return touchTask(true); }
    const rm = el.closest('[data-ckrm]'); if (rm) { E.t.checks.splice(+rm.dataset.ckrm, 1); drawChecks(); return touchTask(true); }
    const sc = el.closest('.scl button');
    if (sc) {
      const key = sc.parentElement.dataset.scl; let v = +sc.dataset.v;
      if (key === 'impact') E.t.impact = v; else if (key === 'effort') E.t.effort = v;
      else { const id = key.slice(3); E.t.f = { ...(E.t.f || {}) }; if (E.t.f[id] === v) delete E.t.f[id]; else E.t.f[id] = v; }
      drawProps(); return touchTask(true);
    }
    const ta = el.closest('[data-tagadd]'); if (ta) { $('#ed-tagin').value = ''; return addTag(ta.dataset.tagadd); }
    const tr = el.closest('[data-tagrm]'); if (tr) { E.t.tags = E.t.tags.filter((_, i) => i !== +tr.dataset.tagrm); drawProps(); return touchTask(true); }
    if (el.closest('#ed-notes-v') && !el.closest('a')) return editNotes();
    if (el.closest('#fn-open')) { E.fnew = true; E.fedit = null; return drawProps(); }
    if (el.closest('#fn-cancel')) { E.fnew = false; return drawProps(); }
    if (el.closest('#fn-go')) return addField();
    const fe = el.closest('[data-fed]'); if (fe) { E.fedit = E.fedit === fe.dataset.fed ? null : fe.dataset.fed; E.fnew = false; return drawProps(); }
    if (el.closest('#fe-ok')) { E.fedit = null; return drawProps(); }
    if (el.closest('#fe-del')) {
      const btn = el.closest('#fe-del');
      if (!btn.dataset.sure) { btn.dataset.sure = 1; btn.textContent = 'Confirmar: apagar o campo e os valores'; return; }
      const b = S.boards[E.t.board], id = E.fedit;
      setBoardFields(b, fieldsOf(b).filter(f => f.id !== id));
      for (const x of Object.values(S.tasks)) if (x.f && id in x.f) { const f = { ...x.f }; delete f[id]; S.tasks[x.id] = { ...x, f }; }
      if (E.t.f) delete E.t.f[id];
      S.ui.sorts = (S.ui.sorts || []).filter(x => x.f !== 'cf:' + id); saveUi();
      E.fedit = null; save(); render(); return drawProps();
    }
    if (el.closest('#ed-done')) { const id = E.t.id; flushTask(); const r = el.getBoundingClientRect(); E = null; closeSheet(); return toggleDone(id, { x:r.left + 40, y:r.top }); }
    const sc2 = el.closest('[data-subchk]'); if (sc2) { const r = sc2.getBoundingClientRect(); toggleDone(sc2.dataset.subchk, { x:r.left + r.width / 2, y:r.top }); return drawSubs(); }
    const so = el.closest('[data-subopen]'); if (so) { flushTask(); return openTask(so.dataset.subopen); }
    if (el.closest('#ed-unpar')) { delete E.t.parent; drawProps(); drawSubs(); return touchTask(true); }
    if (el.closest('#ed-del')) {
      // apagar a principal apaga as subtarefas junto; desfazer traz tudo de volta
      const before = clone(S.tasks[E.t.id]), kids = kidsOf(before).map(clone); clearTimeout(E.timer); E = null; closeSheet();
      delete S.tasks[before.id]; for (const k of kids) delete S.tasks[k.id]; save(); render();
      return toast(kids.length ? `Tarefa e ${kids.length} subtarefa${kids.length > 1 ? 's' : ''} excluídas` : 'Tarefa excluída', () => { S.tasks[before.id] = before; for (const k of kids) S.tasks[k.id] = k; save(); render(); });
    }
  }
  // quadro
  if (BE) {
    const sw = el.closest('#be-bg button'); if (sw) { BE.bg = sw.dataset.v; return drawBoardSheet(); }
    const md = el.closest('#be-mode button'); if (md) { BE.bgMode = md.dataset.v; return drawBoardSheet(); }
    const tp = el.closest('#be-tpl button'); if (tp) { BE.tpl = tp.dataset.v; BE.cols = mkCols(TPL[BE.tpl]); BE.tplApplied = BE.tpl; return drawBoardSheet(); }
    const idx = a => +el.closest(`[${a}]`)?.getAttribute(a);
    if (el.closest('[data-cu]')) { const i = idx('data-cu'); [BE.cols[i - 1], BE.cols[i]] = [BE.cols[i], BE.cols[i - 1]]; return drawBoardSheet(); }
    if (el.closest('[data-cdn]')) { const i = idx('data-cdn'); [BE.cols[i + 1], BE.cols[i]] = [BE.cols[i], BE.cols[i + 1]]; return drawBoardSheet(); }
    if (el.closest('[data-cx]')) { BE.cols.splice(idx('data-cx'), 1); return drawBoardSheet(); }
    if (act === 'becol') { BE.cols.push({ id:rid(), name:'Nova coluna', done:false }); return drawBoardSheet('ce-' + BE.cols.at(-1).id); }
    if (el.closest('#be-del')) {
      const btn = el.closest('#be-del');
      const n = Object.values(S.tasks).filter(t => t.board === BE.id).length;
      if (!btn.dataset.sure) { btn.dataset.sure = 1; btn.textContent = `Confirmar: excluir quadro e ${n} tarefa${n === 1 ? '' : 's'}`; return; }
      const id = BE.id, bs = clone(S.boards[id]), ts = Object.values(S.tasks).filter(t => t.board === id).map(clone);
      BE = null; closeSheet();
      delete S.boards[id]; ts.forEach(t => delete S.tasks[t.id]); S.ui.board = null; save(); render();
      return toast('Quadro excluído', () => { S.boards[id] = bs; ts.forEach(t => S.tasks[t.id] = t); S.ui.board = id; save(); render(); });
    }
  }
  // hábito
  if (GE) {
    const hb = el.closest('#ge-h button'); if (hb) { GE.h = hb.dataset.v; if (GE.h === 'ano' && !GE.y) GE.y = S.ui.gy || thisYear(); if (GE.h === 'ano' ? false : GE.parent && S.goals[GE.parent]?.h !== '10') GE.parent = ''; return drawGoalSheet(false); }
    const pb = el.closest('#ge-p button'); if (pb) { GE.prio = +pb.dataset.v; $('#ge-p').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === pb)); return; }
    const sb = el.closest('#ge-st button'); if (sb) { GE.st = sb.dataset.v; $('#ge-st').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === sb)); return; }
    const gt = el.closest('[data-gtask]'); if (gt) { GE = null; closeSheet(); return openTask(gt.dataset.gtask); }
    if (el.closest('#ge-del')) { const before = clone(S.goals[GE.id]); GE = null; closeSheet(); delete S.goals[before.id]; save(); render(); return toast('Meta excluída', () => putGoal(before)); }
  }
  if (HE) {
    const fq = el.closest('#he-freq button'); if (fq) {
      HE.freq = fq.dataset.v; $('#he-freq').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === fq));
      $('#he-tlbl').textContent = 'Meta ' + FREQ_TXT[HE.freq]; $('#he-daysf').hidden = HE.freq !== 'dia'; return;
    }
    const d = el.closest('#he-days button'); if (d) { const i = +d.dataset.v; HE.days = HE.days.includes(i) ? HE.days.filter(x => x !== i) : [...HE.days, i].sort(); if (!HE.days.length) HE.days = [i]; $('#he-days').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', HE.days.includes(+b.dataset.v))); return; }
    const hi2 = el.closest('#he-icon button'); if (hi2) { HE.icon = hi2.dataset.v; $('#he-icon').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === hi2)); return; }
    const c = el.closest('#he-color button'); if (c) { HE.color = c.dataset.v; $('#he-color').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === c)); return; }
    if (el.closest('#he-del')) {
      const btn = el.closest('#he-del');
      if (!btn.dataset.sure) { btn.dataset.sure = 1; btn.textContent = 'Confirmar exclusão'; return; }
      const before = clone(S.habits[HE.id]); HE = null; closeSheet(); delete S.habits[before.id]; save(); render();
      return toast('Hábito excluído', () => putHabit(before));
    }
  }
  // ajustes
  if (el.closest('[data-cfld]')) return toggleCardField(el.closest('[data-cfld]'));
  if (el.closest('#st-ics')) return icsExport();
  if (el.closest('#tg-go')) {
    const a = $('#tg-from').value, b = $('#tg-to').value; if (!a || !b || a === b) return toast('Escolha duas tags diferentes');
    const before = clone(S.tasks), k = renameTags({ [a]:b }); save(); render(); openSettings();
    setTimeout(() => $('#tg-go')?.scrollIntoView({ block:'center' }), 30);
    return toast(`“${a}” virou “${b}” em ${k} tarefa${k === 1 ? '' : 's'}`, () => { S.tasks = before; save(); render(); });
  }
  if (el.closest('#qa-copy')) { navigator.clipboard?.writeText(el.closest('#qa-copy').dataset.v).then(() => toast('Copiado'), () => toast('Não foi possível copiar')); return; }
  const st = el.closest('#st-mode button,#st-dense button,#st-acc button,#st-home button,#st-hmode button,#st-arch button,#st-extra button');
  if (st) {
    const g = st.parentElement.id, v = st.dataset.v;
    if (g === 'st-mode') S.profile.mode = v;
    if (g === 'st-dense') S.profile.dense = v === 'true';
    if (g === 'st-acc') S.profile.acc = v;
    if (g === 'st-home') S.profile.homeBg = v;
    if (g === 'st-hmode') S.profile.homeMode = v;
    if (g === 'st-arch') S.profile.arch = +v;
    if (g === 'st-extra') S.profile.extra = v === 'true';
    st.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === st));
    save(); render(); return;
  }
  if (el.closest('#st-exp')) {
    const blob = new Blob([backupText()], { type:'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `rumo-backup-${dk(Date.now())}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); return;
  }
  if (el.closest('#st-copy')) { navigator.clipboard?.writeText(backupText()).then(() => toast('Backup copiado'), () => toast('Não foi possível copiar')); return; }
  if (el.closest('#st-imp')) return restore($('#st-paste').value);
  if (el.closest('#sy-go')) return syncConnect($('#sy-token').value);
  if (el.closest('#sy-now')) return syncNow(true);
  if (el.closest('#sy-off')) return syncOff();
  if (el.closest('#tr-go')) return trelloImport($('#tr-paste').value, $('#tr-board').value);
});
dlg.addEventListener('input', e => {
  const el = e.target;
  if (GE) {
    if (el.classList.contains('grow')) grow(el);
    if (el.id === 'ge-title') GE.title = el.value;
    if (el.id === 'ge-theme') GE.theme = el.value.trim();
    if (el.id === 'ge-notes') GE.notes = el.value;
    if (el.id === 'ge-y') GE.y = +el.value || GE.y;
    if (['ge-ini', 'ge-cur', 'ge-tgt', 'ge-unit'].includes(el.id)) { GE[el.id.slice(3)] = el.value; el.classList.remove('need'); }
  }
  if (E) {
    if (el.classList.contains('grow')) grow(el);
    if (el.id === 'ed-title') { E.t.title = el.value; return touchTask(); }
    if (el.id === 'ed-notes') { E.t.notes = el.value; return touchTask(); }
    if (el.id === 'ed-tagin' && /,$/.test(el.value)) return addTag(el.value.slice(0, -1));
    if (el.id === 'ed-tagin') return drawTagSug();
    if (el.dataset.fv != null && el.type !== 'checkbox' && el.type !== 'date') {
      E.t.f = { ...(E.t.f || {}) }; const f = fieldById(el.dataset.fv);
      const v = f?.type === 'num' ? (el.value === '' ? null : +el.value) : el.value.trim() ? el.value : null;
      if (v == null || Number.isNaN(v)) delete E.t.f[el.dataset.fv]; else E.t.f[el.dataset.fv] = v;
      return touchTask();
    }
    if (el.id === 'fe-name') { const b = S.boards[E.t.board]; setBoardFields(b, fieldsOf(b).map(f => f.id === E.fedit ? { ...f, name:el.value.slice(0, 40) || f.name } : f)); const l = $(`[data-fed="${E.fedit}"] span:last-child`); if (l) l.textContent = el.value; return; }
    if (el.dataset.ckt != null) { E.t.checks[+el.dataset.ckt].t = el.value; return touchTask(); }
  }
  if (BE) {
    if (el.id === 'be-name') BE.name = el.value;
    if (el.id === 'be-key') BE.key = el.value;
    if (el.dataset.cn != null) BE.cols[+el.dataset.cn].name = el.value;
  }
  if (HE) {
    if (el.id === 'he-name') HE.name = el.value;
    if (el.id === 'he-unit') HE.unit = el.value;
    if (el.id === 'he-target') HE.target = Math.max(1, +el.value || 1);
    if (el.id === 'he-step') HE.step = Math.max(1, +el.value || 1);
    if (el.id === 'he-val') { HE.log = HE.log || {}; const v = Math.max(0, +el.value || 0); if (v) HE.log[el.dataset.key] = v; else delete HE.log[el.dataset.key]; }
  }
});
dlg.addEventListener('change', e => {
  const el = e.target;
  if (GE && el.id === 'ge-par') GE.parent = el.value;
  if (HE && el.id === 'he-goal') { if (el.value) HE.goal = el.value; else delete HE.goal; }
  if (E && el.id === 'ed-goal') { if (el.value) E.t.goal = el.value; else delete E.t.goal; return touchTask(true); }
  if (E) {
    if (el.dataset.fv != null) {
      const f = fieldById(el.dataset.fv); E.t.f = { ...(E.t.f || {}) };
      const v = el.type === 'checkbox' ? el.checked : el.value;
      if (v === '' || v === false) delete E.t.f[f.id]; else if (f.type !== 'num') E.t.f[f.id] = v;
      if (f?.type === 'select' && v && !(f.opts || []).includes(v)) { const b = S.boards[E.t.board]; setBoardFields(b, fieldsOf(b).map(x => x.id === f.id ? { ...x, opts:[...(x.opts || []), v] } : x)); }
      if (el.type === 'checkbox' || f.type === 'url') drawProps();
      return touchTask(true);
    }
    if (el.id === 'ed-tagin') { if (Date.now() - tagPick < 800) return; return addTag(el.value); }
    if (el.id === 'fe-type' || el.id === 'fe-card') { const b = S.boards[E.t.board]; setBoardFields(b, fieldsOf(b).map(f => f.id === E.fedit ? { ...f, [el.id === 'fe-type' ? 'type' : 'card']:el.id === 'fe-type' ? el.value : el.checked } : f)); return drawProps(); }
    if (el.id === 'ed-board') {
      const b = S.boards[el.value]; E.t.board = b.id; E.t.col = b.cols.find(c => !c.done)?.id || b.cols[0].id; E.fedit = null; drawProps();
      if (!E.isNew) { b.seq = (b.seq || 0) + 1; E.t.num = b.seq; S.boards[b.id] = b; }
      if (parentOf(E.t) && parentOf(E.t).board !== b.id) delete E.t.parent; // subtarefa em outro quadro vira tarefa solta
      if (!E.isNew) for (const k of kidsOf(E.t)) { // as subtarefas vão junto com a principal
        const c = clone(k); c.board = b.id; c.col = (isDone(k) ? b.cols.find(x => x.done) : null)?.id || b.cols.find(x => !x.done)?.id || b.cols[0].id;
        b.seq++; c.num = b.seq; S.tasks[c.id] = c;
      }
      drawProps(); drawSubs();
      return touchTask(true);
    }
    if (el.id === 'ed-col') { if (E.isNew) E.t.col = el.value; else { const lv = stats().level; const g = moveTask(E.t, el.value); touchTask(true); if (g) reward(g, lv); } return; }
    if (el.id === 'ed-due') { E.t.due = el.value; return touchTask(true); }
    if (el.id === 'ed-rep') { if (el.value) E.t.rep = el.value; else delete E.t.rep; return touchTask(true); }
    if (el.id === 'ed-par') { if (el.value) E.t.parent = el.value; else delete E.t.parent; drawProps(); drawSubs(); return touchTask(true); }
    if (el.id === 'ed-focus') { E.t.focus = el.checked; return touchTask(true); }
    if (el.dataset.ck != null) { E.t.checks[+el.dataset.ck].d = el.checked; return touchTask(true); }
  }
  if (BE && el.dataset.cd != null) { BE.cols[+el.dataset.cd].done = el.checked; }
  if (BE && el.id === 'be-px') { BE.imgPx = el.checked; }
  if (el.id === 'st-goal') { S.profile.goal = Math.max(50, +el.value || 300); save(); render(); }
  if (el.id === 'st-file' && el.files[0]) { el.files[0].text().then(restore); }
  if (el.id === 'tr-file' && el.files[0]) { el.files[0].text().then(txt => trelloImport(txt, $('#tr-board').value)); }
  if (BE && el.id === 'be-img' && el.files[0]) { shrinkImage(el.files[0]).then(d => { if (BE) { BE.img = d; drawBoardSheet(); } }, () => toast('Não consegui abrir essa imagem')); }
});
dlg.addEventListener('focusin', e => { if (E && e.target.id === 'ed-tagin') drawTagSug(); });
// tocar numa sugestão não tira o foco do campo (o teclado não fecha)
let tagPick = 0;
dlg.addEventListener('mousedown', e => { if (e.target.closest('.tagsug')) e.preventDefault(); });
dlg.addEventListener('pointerdown', e => { if (e.target.closest('.tagsug')) tagPick = Date.now(); });
dlg.addEventListener('focusout', e => {
  if (E && e.target.id === 'ed-tagin') setTimeout(() => { if (document.activeElement?.id !== 'ed-tagin') { const b = $('#ed-tagsug'); if (b) b.hidden = true; } }, 150);
  if (E && e.target.id === 'ed-notes') { e.target.hidden = true; const v = $('#ed-notes-v'); v.hidden = false; drawNotes(); }
});
dlg.addEventListener('keydown', e => {
  if (E && e.target.id === 'ed-newck' && e.key === 'Enter') {
    e.preventDefault(); const v = e.target.value.trim(); if (!v) return;
    E.t.checks.push({ t:v, d:false }); e.target.value = ''; drawChecks(); touchTask(true);
  }
  if (E && e.target.id === 'ed-newsub' && e.key === 'Enter') { e.preventDefault(); const v = e.target.value.trim(); if (v) addSub(v); return; }
  if (E && e.target.id === 'ed-tagin' && e.key === 'Enter') { e.preventDefault(); return addTag(e.target.value); }
  if (E && e.target.id === 'fn-name' && e.key === 'Enter') { e.preventDefault(); return addField(); }
  if (E && (e.target.id === 'fe-name' || e.target.dataset.fv != null) && e.key === 'Enter') { e.preventDefault(); e.target.blur(); return; }
  if (E && e.target.id === 'ed-notes-v' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return editNotes(); }
  if (E && e.target.id === 'ed-title' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (E.isNew) createFromEditor(); else closeSheet(); }
});
dlg.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'ed' && E?.isNew) return createFromEditor();
  if (e.target.id === 'be' && BE) return saveBoardSheet();
  if (e.target.id === 'ge' && GE) return saveGoal();
  if (e.target.id === 'he' && HE) {
    const { isNew, ...h } = HE; h.name = h.name.trim() || 'Hábito';
    HE = null; closeSheet(); putHabit(h); if (isNew) go('habitos');
  }
});

/* ================= início ================= */
addEventListener('hashchange', () => { const v = location.hash.slice(1); if (VIEWS.includes(v) && v !== S.ui.view) { S.ui.view = v; render(); } });
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', render);
addEventListener('storage', e => { if (e.key === KEY) { load(); render(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { render(); syncNow(); } else if (SY.dirty || saveT) { flushSave(); syncNow(); } }); // vira o dia / semana
load();
{ const h = location.hash.slice(1); if (VIEWS.includes(h)) S.ui.view = h;
  // primeira abertura do dia: começa pela tela Hoje
  else if (S.started && S.ui.day && S.ui.day !== dk(Date.now())) S.ui.view = 'hoje';
  S.ui.day = dk(Date.now()); }
$('#q').value = S.ui.q || ''; $('.search').classList.toggle('has', !!S.ui.q);
/* regra de XP nova: recalcula uma vez o XP das tarefas já concluídas */
if ((S.profile.xpv || 1) < XPV) {
  for (const t of Object.values(S.tasks)) if (t.doneAt && t.xp) t.xp = calcXp(t);
  S.profile.xpv = XPV; STC = null; save();
}
// ?add=texto: o atalho do iPhone abre este endereço e a tarefa entra (cada linha, uma tarefa)
{
  const u = new URL(location.href), a = u.searchParams.get('add');
  if (a != null) {
    u.searchParams.delete('add'); history.replaceState(null, '', u.pathname + u.search + u.hash);
    const got = a.split(/\r?\n/).map(quickAdd).filter(Boolean);
    if (got.length) { save(); setTimeout(() => toast(got.length > 1 ? `${got.length} tarefas adicionadas` : `Adicionada: ${got[0].title}${SY.cfg.token ? '' : '. A sincronização está desligada neste navegador'}`), 300); }
    else if (!curBoard()) setTimeout(() => toast('Crie um quadro antes de adicionar tarefas'), 300);
  }
}
if (mergeTagDupes()) save();
draw();
setSync(SY.cfg.token ? (SY.cfg.last ? 'Sincronizado às ' + hhmm(SY.cfg.last) : 'Sincronização ligada') : S.started ? 'Salvo neste aparelho' : '');
syncNow();
/* iPhone no Safari: convite para instalar como app (tela cheia, sem as barras do navegador) */
{
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  document.documentElement.classList.toggle('standalone', !!standalone);
  /* App da Tela de Início no iPhone: o iOS às vezes deixa a área útil mais baixa que a tela, sobrando uma faixa vazia embaixo. Mede a sobra e estica a página até o fim. */
  if (ios && standalone) {
    // gap: quanto falta agora até o fim da tela (desloca a barra de baixo e as janelas).
    // fill: o maior gap já visto nesta orientação; estica a página e nunca volta a zero sozinho,
    // porque esticar faz o iOS devolver a tela inteira, e desfazer criaria um vai e volta.
    let fill = 0;
    const root = document.documentElement;
    const fit = () => {
      const portrait = matchMedia('(orientation: portrait)').matches;
      const full = portrait ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
      let gap = Math.round(full - innerHeight); if (!(gap > 0 && gap < 90)) gap = 0;
      fill = Math.max(fill, gap);
      root.style.setProperty('--gap', gap + 'px');
      root.style.setProperty('--gapfill', fill + 'px');
      root.classList.toggle('gapfix', gap > 0);
      if (DBG) dbg();
    };
    const DBG = /[?&]debug\b/.test(location.search);
    const dbg = () => {
      let el = $('#dbg'); if (!el) { el = document.createElement('div'); el.id = 'dbg'; el.style.cssText = 'position:fixed;left:8px;top:40%;z-index:99;background:#000c;color:#fff;font:12px monospace;padding:6px;pointer-events:none;white-space:pre'; document.body.appendChild(el); }
      const cs = getComputedStyle(root);
      el.textContent = `tela ${screen.height}  janela ${innerHeight}  visual ${Math.round(visualViewport?.height || 0)}\ngap ${cs.getPropertyValue('--gap')}  fill ${cs.getPropertyValue('--gapfill')}\nsb ${getComputedStyle($('#bnav')).paddingBottom}`;
    };
    fit(); [120, 600, 1500].forEach(t => setTimeout(fit, t));
    addEventListener('resize', fit); window.visualViewport?.addEventListener('resize', fit);
    addEventListener('orientationchange', () => { fill = 0; setTimeout(fit, 300); }); addEventListener('pageshow', fit);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(fit, 200); });
  }
  let seen = 0; try { seen = +localStorage.getItem('rumo.inst') || 0; } catch {}
  if (ios && !standalone && Date.now() - seen > 3 * 864e5) {
    const el = document.createElement('div'); el.className = 'inst'; el.setAttribute('role', 'note');
    el.innerHTML = `<img src="icons/icon-192.png" alt=""><div><b>Use o Rumo como app</b><span>Toque em <svg viewBox="0 0 24 24" class="i" aria-label="Compartilhar"><path d="M12 15V3M7 8l5-5 5 5M5 12v8h14v-8"/></svg> (Compartilhar) e depois em <b>Adicionar à Tela de Início</b>. Ele abre em tela cheia, sem as barras do Safari.</span></div><button type="button" aria-label="Fechar">${ic('x')}</button>`;
    el.querySelector('button').onclick = () => { el.remove(); try { localStorage.setItem('rumo.inst', Date.now()); } catch {} };
    document.body.appendChild(el);
  }
}
// atualização automática: ao voltar para o app, procura versão nova; quando ela assume, recarrega a página
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const hadCtl = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadCtl || reloading || drag || $('#sheet:not([hidden])') || DR) return;
    reloading = true; saveUi(); location.reload();
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache:'none' }).then(reg => {
    const check = () => reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
    setInterval(check, 30 * 60e3);
  }).catch(() => {});
}
navigator.storage?.persist?.().catch(() => {});
}
