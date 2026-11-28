'use strict';
/* Sonora Music: reproductor PWA con música libre (Internet Archive, licencias
   Creative Commons / dominio público) y archivos propios. Las descargas se guardan
   en IndexedDB y se escuchan sin conexión. */

const $ = s => document.querySelector(s);
const view = $('#view');
const audio = $('#audio');

const ICON = {
  play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>',
  dl: '<svg viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zM19 9h-4V3H9v6H5l7 7 7-7z"/></svg>',
  done: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-2 15l-5-5 1.4-1.4 3.6 3.6 7.6-7.6L19 8l-9 9z"/></svg>',
  like: '<svg viewBox="0 0 24 24"><path d="M1 21h4V9H1v12zm22-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L14.2 1 7.6 7.6C7.2 7.9 7 8.4 7 9v10a2 2 0 0 0 2 2h9c.8 0 1.5-.5 1.8-1.2l3-7.1.2-.7v-2z"/></svg>',
  likeOff: '<svg viewBox="0 0 24 24"><path d="M9 21h9c.8 0 1.5-.5 1.8-1.2l3-7.1.2-.7v-2a2 2 0 0 0-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L14.2 1 7.6 7.6C7.2 7.9 7 8.4 7 9v10a2 2 0 0 0 2 2zm0-12l4.3-4.3L12 10h9v2l-3 7H9V9zM1 9h4v12H1z"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20v-2z"/></svg>',
  upload: '<svg viewBox="0 0 24 24"><path d="M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z"/></svg>',
};
const PH = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#272727"/><path d="M42 30v32a8 8 0 1 0 4 7V42h16v-12z" fill="#666"/></svg>');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = t => !isFinite(t) ? '0:00' : `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2400);
}

/* ---------- storage ---------- */
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
let likes = store.get('sonora.likes', []);      // track objects
let history = store.get('sonora.history', []);  // track objects

const db = (() => {
  let p;
  const open = () => p ||= new Promise((res, rej) => {
    const r = indexedDB.open('sonora', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('tracks', { keyPath: 'id' });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  const tx = async (mode, fn) => {
    const d = await open();
    return new Promise((res, rej) => {
      const t = d.transaction('tracks', mode); const req = fn(t.objectStore('tracks'));
      t.oncomplete = () => res(req?.result); t.onerror = () => rej(t.error);
    });
  };
  return {
    all: () => tx('readonly', s => s.getAll()),
    get: id => tx('readonly', s => s.get(id)),
    put: rec => tx('readwrite', s => s.put(rec)),
    del: id => tx('readwrite', s => s.delete(id)),
  };
})();
let downloadedIds = new Set();
async function refreshDownloaded() {
  try { downloadedIds = new Set((await db.all()).map(r => r.id)); } catch { downloadedIds = new Set(); }
}

/* ---------- Internet Archive (música libre) ---------- */
const IA = 'https://archive.org';
const FREE = 'mediatype:(audio) AND collection:(netlabels OR opensource_audio OR audio_music)';
const cache = new Map();

async function iaSearch(q, rows = 20) {
  const key = 's:' + q + rows;
  if (cache.has(key)) return cache.get(key);
  const query = `(${q}) AND ${FREE}`;
  const url = `${IA}/advancedsearch.php?q=${encodeURIComponent(query)}&fl[]=identifier&fl[]=title&fl[]=creator&sort[]=downloads+desc&rows=${rows}&output=json`;
  const r = await fetch(url); if (!r.ok) throw new Error('search');
  const docs = (await r.json()).response.docs.map(d => ({
    id: d.identifier, title: d.title || d.identifier,
    artist: Array.isArray(d.creator) ? d.creator[0] : (d.creator || 'Artista desconocido'),
    cover: `${IA}/services/img/${d.identifier}`,
  }));
  cache.set(key, docs); return docs;
}

async function iaAlbum(id) {
  if (cache.has('a:' + id)) return cache.get('a:' + id);
  const r = await fetch(`${IA}/metadata/${encodeURIComponent(id)}`); if (!r.ok) throw new Error('meta');
  const m = await r.json();
  const meta = m.metadata || {};
  const artist = [].concat(meta.creator || 'Artista desconocido')[0];
  const cover = `${IA}/services/img/${id}`;
  const files = (m.files || []).filter(f => /\.mp3$/i.test(f.name));
  // si hay originales en mp3 y derivados VBR, nos quedamos con uno por tema
  const seen = new Map();
  for (const f of files) {
    const base = f.name.replace(/(_vbr|_64kb)?\.mp3$/i, '').toLowerCase();
    const prev = seen.get(base);
    if (!prev || (prev.format !== 'VBR MP3' && f.format === 'VBR MP3')) seen.set(base, f);
  }
  const tracks = [...seen.values()]
    .sort((a, b) => (parseInt(a.track) || 0) - (parseInt(b.track) || 0) || a.name.localeCompare(b.name))
    .map(f => ({
      id: `ia:${id}/${f.name}`,
      title: f.title || f.name.split('/').pop().replace(/\.mp3$/i, '').replace(/[_]+/g, ' '),
      artist: f.artist || f.creator || artist,
      cover, album: meta.title || id,
      url: `${IA}/download/${encodeURIComponent(id)}/${f.name.split('/').map(encodeURIComponent).join('/')}`,
      license: meta.licenseurl || '',
    }));
  const album = { id, title: meta.title || id, artist, cover, license: meta.licenseurl || '', tracks };
  cache.set('a:' + id, album); return album;
}

/* ---------- player ---------- */
const P = { queue: [], index: -1, shuffle: false, repeat: false, objUrl: null };
const current = () => P.queue[P.index];

async function playQueue(list, i) {
  P.queue = list.slice(); P.index = i; await load();
}
async function load() {
  const t = current(); if (!t) return;
  if (P.objUrl) { URL.revokeObjectURL(P.objUrl); P.objUrl = null; }
  let src = t.url;
  try {
    const rec = await db.get(t.id);
    if (rec?.blob) { P.objUrl = URL.createObjectURL(rec.blob); src = P.objUrl; }
  } catch {}
  if (!src) { toast('Este tema no está disponible sin conexión'); return; }
  audio.src = src;
  audio.play().catch(() => {});
  history = [t, ...history.filter(h => h.id !== t.id)].slice(0, 30);
  store.set('sonora.history', history);
  updateUI(); setMediaSession(t);
}
function next(auto) {
  if (!P.queue.length) return;
  if (P.repeat && auto) { audio.currentTime = 0; audio.play(); return; }
  if (P.shuffle && P.queue.length > 1) {
    let n; do { n = Math.floor(Math.random() * P.queue.length); } while (n === P.index);
    P.index = n;
  } else if (P.index < P.queue.length - 1) P.index++;
  else if (auto) { updateUI(); return; } else P.index = 0;
  load();
}
function prev() {
  if (audio.currentTime > 3) { audio.currentTime = 0; return; }
  if (P.index > 0) { P.index--; load(); }
}
const toggle = () => { if (!current()) return; audio.paused ? audio.play() : audio.pause(); };

function setMediaSession(t) {
  if (!('mediaSession' in navigator)) return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: t.title, artist: t.artist, album: t.album || 'Sonora',
    artwork: t.cover ? [{ src: t.cover, sizes: '512x512' }] : [],
  });
  const ms = navigator.mediaSession;
  ms.setActionHandler('play', () => audio.play());
  ms.setActionHandler('pause', () => audio.pause());
  ms.setActionHandler('previoustrack', prev);
  ms.setActionHandler('nexttrack', () => next(false));
  try { ms.setActionHandler('seekto', e => { audio.currentTime = e.seekTime; }); } catch {}
}

audio.addEventListener('play', updatePlayIcons);
audio.addEventListener('pause', updatePlayIcons);
audio.addEventListener('ended', () => next(true));
audio.addEventListener('error', () => { if (current()) toast('No se pudo reproducir. Probá con otro tema.'); });
audio.addEventListener('timeupdate', () => {
  const p = audio.duration ? audio.currentTime / audio.duration : 0;
  $('#miniBar').style.width = (p * 100) + '%';
  if (!seeking) $('#seek').value = Math.round(p * 1000);
  $('#cur').textContent = fmt(audio.currentTime);
  $('#dur').textContent = fmt(audio.duration);
});
let seeking = false;
$('#seek').addEventListener('input', () => { seeking = true; $('#cur').textContent = fmt($('#seek').value / 1000 * audio.duration); });
$('#seek').addEventListener('change', () => { if (audio.duration) audio.currentTime = $('#seek').value / 1000 * audio.duration; seeking = false; });

function updatePlayIcons() {
  const ic = audio.paused ? ICON.play : ICON.pause;
  $('#miniPlay').innerHTML = ic; $('#playBtn').innerHTML = ic;
}
function updateUI() {
  const t = current();
  $('#mini').classList.toggle('hidden', !t);
  if (!t) return;
  const cover = t.cover || PH;
  $('#miniCover').src = cover; $('#bigCover').src = cover;
  $('#playerBg').style.backgroundImage = `url("${cover}")`;
  $('#miniTitle').textContent = t.title; $('#pTitle').textContent = t.title;
  $('#miniArtist').textContent = t.artist; $('#pArtist').textContent = t.artist;
  const liked = likes.some(l => l.id === t.id);
  $('#likeBtn').innerHTML = (liked ? ICON.like : ICON.likeOff) + `<span>${liked ? 'Te gusta' : 'Me gusta'}</span>`;
  $('#likeBtn').classList.toggle('on', liked);
  const dl = downloadedIds.has(t.id);
  $('#dlBtn').innerHTML = (dl ? ICON.done : ICON.dl) + `<span>${dl ? 'Descargado' : 'Descargar'}</span>`;
  $('#dlBtn').classList.toggle('on', dl);
  $('#shuffleBtn').classList.toggle('on', P.shuffle);
  $('#repeatBtn').classList.toggle('on', P.repeat);
  updatePlayIcons();
  document.querySelectorAll('.row[data-id]').forEach(r => r.classList.toggle('playing', r.dataset.id === t.id));
  if ($('#queueSheet').classList.contains('open')) renderQueue();
}

/* ---------- descargas ---------- */
const downloading = new Set();
async function download(t) {
  if (downloadedIds.has(t.id) || downloading.has(t.id)) return;
  if (!t.url) return;
  downloading.add(t.id); toast(`Descargando “${t.title}”…`);
  try {
    const r = await fetch(t.url); if (!r.ok) throw new Error(r.status);
    const blob = await r.blob();
    await db.put({ ...t, blob, savedAt: Date.now() });
    if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
    downloadedIds.add(t.id); toast('Listo: disponible sin conexión');
  } catch (e) {
    toast('No se pudo descargar (¿sin conexión o espacio lleno?)');
  } finally { downloading.delete(t.id); refreshRows(); updateUI(); }
}
async function removeDownload(id) {
  await db.del(id); downloadedIds.delete(id); toast('Descarga eliminada');
}
async function saveToPhone(t) {
  // exporta el archivo al almacenamiento del celular (carpeta Descargas)
  const rec = await db.get(t.id); if (!rec?.blob) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(rec.blob);
  a.download = `${t.artist} - ${t.title}.mp3`.replace(/[\\/:*?"<>|]/g, '');
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* ---------- archivos propios ---------- */
$('#fileInput').addEventListener('change', async e => {
  const files = [...e.target.files]; if (!files.length) return;
  for (const f of files) {
    const name = f.name.replace(/\.[^.]+$/, '');
    const [artist, title] = name.includes(' - ') ? name.split(' - ', 2) : ['Mis archivos', name];
    const rec = { id: `local:${f.name}:${f.size}`, title: title.trim(), artist: artist.trim(), cover: '', url: '', blob: f, savedAt: Date.now() };
    await db.put(rec); downloadedIds.add(rec.id);
  }
  e.target.value = '';
  toast(`${files.length} tema(s) agregados a tu biblioteca`);
  if (tab === 'library') renderLibrary();
});

/* ---------- vistas ---------- */
const GENRES = [
  { name: 'Electrónica', q: 'subject:(electronic OR techno OR house)', c: '#22d3ee' },
  { name: 'Lo-fi y chill', q: 'subject:(ambient OR chillout OR downtempo)', c: '#a78bfa' },
  { name: 'Rock', q: 'subject:(rock)', c: '#f87171' },
  { name: 'Hip hop', q: 'subject:(hip hop OR rap)', c: '#fbbf24' },
  { name: 'Jazz', q: 'subject:(jazz)', c: '#34d399' },
  { name: 'Clásica', q: 'subject:(classical)', c: '#f9a8d4' },
  { name: 'Pop', q: 'subject:(pop)', c: '#60a5fa' },
  { name: 'Metal', q: 'subject:(metal)', c: '#d4d4d8' },
];
let tab = 'home';
let viewStack = [];

function rowHTML(t, i, opts = {}) {
  const dl = downloadedIds.has(t.id);
  return `<div class="row${current()?.id === t.id ? ' playing' : ''}" data-id="${esc(t.id)}" data-i="${i}">
    <img src="${esc(t.cover || PH)}" alt="" loading="lazy" onerror="this.src='${PH}'">
    <div class="info"><div class="t">${esc(t.title)}</div><div class="a">${esc(t.artist)}${dl ? ' · descargado' : ''}</div></div>
    ${opts.remove ? `<button class="icon-btn" data-act="save" aria-label="Guardar en el celular">${ICON.upload}</button><button class="icon-btn" data-act="del" aria-label="Eliminar">${ICON.trash}</button>`
      : (t.url ? `<button class="icon-btn${dl ? ' done' : ''}" data-act="dl" aria-label="Descargar">${dl ? ICON.done : ICON.dl}</button>` : '')}
  </div>`;
}
function bindRows(container, list, opts = {}) {
  container.onclick = async e => {
    const row = e.target.closest('.row'); if (!row) return;
    const t = list[+row.dataset.i];
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'dl') return download(t);
    if (act === 'save') return saveToPhone(t);
    if (act === 'del') { await removeDownload(t.id); opts.onChange?.(); return; }
    playQueue(list, +row.dataset.i);
  };
}
function refreshRows() {
  document.querySelectorAll('.row[data-id] [data-act="dl"]').forEach(b => {
    const done = downloadedIds.has(b.closest('.row').dataset.id);
    b.classList.toggle('done', done); b.innerHTML = done ? ICON.done : ICON.dl;
  });
}
const cardHTML = (a, i) => `<button class="card" data-i="${i}"><img src="${esc(a.cover)}" alt="" loading="lazy" onerror="this.src='${PH}'"><div class="t">${esc(a.title)}</div><div class="a">${esc(a.artist)}</div></button>`;
const spinner = '<div class="spinner"></div>';
const offlineMsg = '<div class="empty">No hay conexión. Tus descargas siguen disponibles en <b>Biblioteca</b>.</div>';

async function renderHome() {
  const chipsHTML = `<div class="chips">${['Para vos', ...GENRES.map(g => g.name)].map((n, i) => `<button class="chip${i === 0 ? ' active' : ''}" data-g="${i - 1}">${esc(n)}</button>`).join('')}</div>`;
  view.innerHTML = chipsHTML + (history.length ? `<h2>Volver a escuchar</h2><div class="shelf-row" id="histRow">${history.slice(0, 12).map((t, i) => `<button class="card" data-i="${i}"><img src="${esc(t.cover || PH)}" alt="" onerror="this.src='${PH}'"><div class="t">${esc(t.title)}</div><div class="a">${esc(t.artist)}</div></button>`).join('')}</div>` : '') + `<div id="shelves">${spinner}</div>`;
  view.querySelector('.chips').onclick = e => {
    const c = e.target.closest('.chip'); if (!c) return;
    const g = +c.dataset.g; if (g >= 0) openGenre(GENRES[g]);
  };
  const hr = $('#histRow'); if (hr) hr.onclick = e => { const c = e.target.closest('.card'); if (c) playQueue(history, +c.dataset.i); };
  const shelves = $('#shelves');
  const picks = [GENRES[0], GENRES[1], GENRES[2], GENRES[4]];
  try {
    const results = await Promise.all(picks.map(g => iaSearch(g.q, 12)));
    if (tab !== 'home' || viewStack.length) return;
    shelves.innerHTML = picks.map((g, k) => `<h2>${esc(g.name)}</h2><div class="shelf-row" data-k="${k}">${results[k].map(cardHTML).join('')}</div>`).join('');
    shelves.querySelectorAll('.shelf-row').forEach(row => row.onclick = e => {
      const c = e.target.closest('.card'); if (c) openAlbum(results[+row.dataset.k][+c.dataset.i]);
    });
  } catch { shelves.innerHTML = offlineMsg; }
}

function renderExplore() {
  view.innerHTML = `<div class="searchbox"><svg viewBox="0 0 24 24"><path d="M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 14 15.5l.3.3v.8l5 5 1.5-1.5-5-5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z"/></svg><input id="q" type="search" placeholder="Buscar artistas, álbumes, temas" enterkeyhint="search" autocomplete="off"></div>
    <div id="results"><h2>Géneros y estados de ánimo</h2><div class="genre-grid">${GENRES.map((g, i) => `<button class="genre" style="--c:${g.c}" data-g="${i}">${esc(g.name)}</button>`).join('')}</div></div>`;
  view.querySelector('.genre-grid').onclick = e => { const b = e.target.closest('.genre'); if (b) openGenre(GENRES[+b.dataset.g]); };
  const q = $('#q');
  q.addEventListener('keydown', e => { if (e.key === 'Enter') { q.blur(); doSearch(q.value.trim()); } });
}
async function doSearch(term) {
  if (!term) return;
  const res = $('#results'); res.innerHTML = spinner;
  try {
    const safe = term.replace(/[():"]/g, ' ');
    const items = await iaSearch(`title:(${safe}) OR creator:(${safe}) OR subject:(${safe})`, 30);
    res.innerHTML = items.length ? `<h2>Resultados</h2><div class="list">${items.map((a, i) => `<button class="row" data-i="${i}"><img src="${esc(a.cover)}" alt="" loading="lazy" onerror="this.src='${PH}'"><div class="info"><div class="t">${esc(a.title)}</div><div class="a">Álbum · ${esc(a.artist)}</div></div></button>`).join('')}</div>`
      : '<div class="empty">No encontramos nada con ese nombre en el catálogo libre.</div>';
    res.onclick = e => { const r = e.target.closest('.row'); if (r) openAlbum(items[+r.dataset.i]); };
  } catch { res.innerHTML = offlineMsg; }
}

async function openGenre(g) {
  pushView(() => openGenre(g));
  view.innerHTML = backBar(g.name) + spinner;
  try {
    const items = await iaSearch(g.q, 30);
    view.innerHTML = backBar(g.name) + `<div class="list">${items.map((a, i) => `<button class="row" data-i="${i}"><img src="${esc(a.cover)}" alt="" loading="lazy" onerror="this.src='${PH}'"><div class="info"><div class="t">${esc(a.title)}</div><div class="a">${esc(a.artist)}</div></div></button>`).join('')}</div>`;
    bindBack();
    view.querySelector('.list').onclick = e => { const r = e.target.closest('.row'); if (r) openAlbum(items[+r.dataset.i]); };
  } catch { view.innerHTML = backBar(g.name) + offlineMsg; bindBack(); }
}

async function openAlbum(a) {
  pushView(() => openAlbum(a));
  view.innerHTML = backBar('') + spinner; bindBack();
  try {
    const al = await iaAlbum(a.id);
    view.innerHTML = backBar('') + `
      <div style="text-align:center"><img src="${esc(al.cover)}" alt="" style="width:200px;height:200px;border-radius:8px;object-fit:cover;margin:0 auto 14px" onerror="this.src='${PH}'">
      <h2 style="margin:0 0 4px">${esc(al.title)}</h2><div class="sub" style="margin:0 0 4px">${esc(al.artist)} · ${al.tracks.length} temas</div>
      ${al.license ? `<div class="sub" style="margin:0 0 14px"><a href="${esc(al.license)}" target="_blank" rel="noopener" style="color:var(--muted)">Licencia libre</a></div>` : ''}
      <div class="lib-actions" style="justify-content:center"><button class="btn" id="playAll">${ICON.play} Reproducir</button><button class="btn ghost" id="dlAll">${ICON.dl} Descargar todo</button></div></div>
      <div class="list" id="trackList">${al.tracks.map((t, i) => rowHTML(t, i)).join('') || '<div class="empty">Este álbum no tiene temas en MP3.</div>'}</div>`;
    bindBack();
    bindRows($('#trackList'), al.tracks);
    $('#playAll').onclick = () => al.tracks.length && playQueue(al.tracks, 0);
    $('#dlAll').onclick = async () => { for (const t of al.tracks) await download(t); };
  } catch { view.innerHTML = backBar('') + offlineMsg; bindBack(); }
}

async function renderLibrary() {
  view.innerHTML = spinner;
  let recs = [];
  try { recs = (await db.all()).sort((a, b) => b.savedAt - a.savedAt); } catch {}
  const downloads = recs.map(({ blob, ...t }) => t);
  if (tab !== 'library') return;
  view.innerHTML = `
    <div class="chips"><button class="chip active" data-l="dl">Descargas</button><button class="chip" data-l="likes">Me gusta</button></div>
    <div class="lib-actions"><button class="btn ghost" id="addFiles">${ICON.upload} Agregar desde el celular</button></div>
    <div id="libList"></div>`;
  const show = which => {
    view.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c.dataset.l === which));
    const list = which === 'dl' ? downloads : likes;
    const el = $('#libList');
    if (!list.length) {
      el.innerHTML = `<div class="empty">${which === 'dl' ? 'Todavía no descargaste nada.<br>Tocá <b>⬇</b> en cualquier tema para escucharlo sin conexión.' : 'Los temas que marques con “Me gusta” aparecen acá.'}</div>`;
      return;
    }
    el.innerHTML = `<div class="sub" style="margin:4px 0 8px">${list.length} temas</div><div class="list">${list.map((t, i) => rowHTML(t, i, { remove: which === 'dl' })).join('')}</div>`;
    bindRows(el.querySelector('.list'), list, { onChange: renderLibrary });
  };
  view.querySelector('.chips').onclick = e => { const c = e.target.closest('.chip'); if (c) show(c.dataset.l); };
  $('#addFiles').onclick = () => $('#fileInput').click();
  show('dl');
}

const backBar = title => `<div style="display:flex;align-items:center;gap:8px;margin:0 -10px 8px"><button class="icon-btn" id="backBtn" aria-label="Volver">${ICON.back}</button><b style="font-size:18px">${esc(title)}</b></div>`;
function bindBack() { const b = $('#backBtn'); if (b) b.onclick = () => history_back(); }
function pushView(fn) { if (viewStack.at(-1) !== fn) viewStack.push(fn); window.scrollTo(0, 0); }
function history_back() {
  viewStack.pop();
  const prevFn = viewStack.pop();
  prevFn ? prevFn() : showTab(tab);
}

function showTab(name) {
  tab = name; viewStack = [];
  document.querySelectorAll('.bottomnav button').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  window.scrollTo(0, 0);
  ({ home: renderHome, explore: renderExplore, library: renderLibrary })[name]();
}

/* ---------- eventos globales ---------- */
document.querySelector('.bottomnav').onclick = e => { const b = e.target.closest('button'); if (b) showTab(b.dataset.tab); };
$('#searchBtn').onclick = () => { showTab('explore'); setTimeout(() => $('#q')?.focus(), 50); };
$('#miniPlay').onclick = e => { e.stopPropagation(); toggle(); };
$('#miniNext').onclick = e => { e.stopPropagation(); next(false); };
$('#mini').onclick = () => { $('#player').classList.add('open'); $('#player').setAttribute('aria-hidden', 'false'); };
$('#closePlayer').onclick = () => { $('#player').classList.remove('open'); $('#player').setAttribute('aria-hidden', 'true'); };
$('#playBtn').onclick = toggle;
$('#nextBtn').onclick = () => next(false);
$('#prevBtn').onclick = prev;
$('#shuffleBtn').onclick = () => { P.shuffle = !P.shuffle; updateUI(); toast(P.shuffle ? 'Aleatorio activado' : 'Aleatorio desactivado'); };
$('#repeatBtn').onclick = () => { P.repeat = !P.repeat; updateUI(); toast(P.repeat ? 'Repetir tema activado' : 'Repetir desactivado'); };
$('#likeBtn').onclick = () => {
  const t = current(); if (!t) return;
  likes = likes.some(l => l.id === t.id) ? likes.filter(l => l.id !== t.id) : [t, ...likes];
  store.set('sonora.likes', likes); updateUI();
};
$('#dlBtn').onclick = () => { const t = current(); if (t && !downloadedIds.has(t.id)) download(t); };
$('#shareBtn').onclick = async () => {
  const t = current(); if (!t) return;
  const text = `${t.title} — ${t.artist}`;
  try { if (navigator.share) await navigator.share({ title: text, text, url: t.url || location.href }); else { await navigator.clipboard.writeText(`${text} ${t.url || ''}`); toast('Copiado al portapapeles'); } } catch {}
};
function renderQueue() {
  const el = $('#queueList');
  el.innerHTML = `<div class="list">${P.queue.map((t, i) => rowHTML(t, i)).join('')}</div>`;
  el.querySelector('.list').onclick = e => {
    const row = e.target.closest('.row'); if (!row) return;
    if (e.target.closest('[data-act="dl"]')) return download(P.queue[+row.dataset.i]);
    P.index = +row.dataset.i; load();
  };
}
$('#queueBtn').onclick = () => { renderQueue(); $('#queueSheet').classList.add('open'); };
$('#closeQueue').onclick = () => $('#queueSheet').classList.remove('open');

// deslizar hacia abajo para cerrar el reproductor
let y0 = null;
$('#player').addEventListener('touchstart', e => { if (!e.target.closest('input,.actions')) y0 = e.touches[0].clientY; }, { passive: true });
$('#player').addEventListener('touchend', e => { if (y0 !== null && e.changedTouches[0].clientY - y0 > 120) $('#closePlayer').click(); y0 = null; });

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

refreshDownloaded().then(() => showTab('home'));
updatePlayIcons();
