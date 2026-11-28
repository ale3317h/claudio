'use strict';
/* Sonora Music — reproductor PWA sin anuncios.
   Fuente de música: catálogo libre de Internet Archive (Creative Commons / dominio público)
   + archivos propios del usuario. Las descargas viven en IndexedDB y suenan sin conexión. */

const $ = s => document.querySelector(s);
const view = $('#view');
const audio = $('#audio');

/* ================= iconos ================= */
const I = p => `<svg viewBox="0 0 24 24"><path d="${p}"/></svg>`;
const ICON = {
  play: I('M8 5v14l11-7z'),
  pause: I('M6 19h4V5H6v14zm8-14v14h4V5h-4z'),
  dl: I('M5 20h14v-2H5v2zM19 9h-4V3H9v6H5l7 7 7-7z'),
  done: I('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-2 15l-5-5 1.4-1.4 3.6 3.6 7.6-7.6L19 8l-9 9z'),
  like: I('M1 21h4V9H1v12zm22-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L14.2 1 7.6 7.6C7.2 7.9 7 8.4 7 9v10a2 2 0 0 0 2 2h9c.8 0 1.5-.5 1.8-1.2l3-7.1.2-.7v-2z'),
  likeOff: I('M9 21h9c.8 0 1.5-.5 1.8-1.2l3-7.1.2-.7v-2a2 2 0 0 0-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L14.2 1 7.6 7.6C7.2 7.9 7 8.4 7 9v10a2 2 0 0 0 2 2zm0-12l4.3-4.3L12 10h9v2l-3 7H9V9zM1 9h4v12H1z'),
  trash: I('M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z'),
  back: I('M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20v-2z'),
  more: I('M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'),
  next: I('M3 10h11v2H3zm0-4h11v2H3zm0 8h7v2H3zm13-1v8l6-4z'),
  queue: I('M3 6h12v2H3zm0 4h12v2H3zm0 4h8v2H3zm14-4v6.2a3 3 0 1 0 2 2.8V12h3v-2h-5z'),
  plAdd: I('M14 10H3v2h11v-2zm0-4H3v2h11V6zm4 8v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zM3 16h7v-2H3v2z'),
  playlist: I('M15 6H3v2h12V6zm0 4H3v2h12v-2zM3 16h8v-2H3v2zM17 6v8.2a3 3 0 1 0 2 2.8V8h3V6h-5z'),
  phone: I('M17 1H7a2 2 0 0 0-2 2v18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3a2 2 0 0 0-2-2zm0 18H7V5h10v14zm-1-6h-3V8h-2v5H8l4 4 4-4z'),
  upload: I('M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z'),
  importIc: I('M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z'),
  edit: I('M3 17.2V21h3.8l11-11-3.8-3.8-11 11zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8 3.8 3.8L20.7 7z'),
  shuffle: I('M10.6 9.2L5.4 4 4 5.4l5.2 5.2 1.4-1.4zM14.5 4l2 2L4 18.6 5.4 20 18 7.5l2 2V4h-5.5zm.3 9.4l-1.4 1.4 3.1 3.1-2 2H20v-5.5l-2 2-3.2-3z'),
  search: I('M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 14 15.5l.3.3v.8l5 5 1.5-1.5-5-5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z'),
  close: I('M19 6.4L17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z'),
  history: I('M13 3a9 9 0 0 0-9 9H1l3.9 3.9L9 12H6a7 7 0 1 1 2 4.9l-1.4 1.4A9 9 0 1 0 13 3zm-1 5v5l4.3 2.5.7-1.2-3.5-2.1V8H12z'),
  album: I('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 14.5a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9zm0-5.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2z'),
  moon: I('M12.3 2a10 10 0 1 0 9.6 12.8A8 8 0 0 1 12.3 2z'),
  bolt: I('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1 15v-4H8l5-8v4h3l-5 8z'),
  gear: I('M19.1 12.9a7 7 0 0 0 0-1.8l2-1.6-2-3.4-2.3 1a7 7 0 0 0-1.6-.9L14.9 4h-3.8l-.3 2.2a7 7 0 0 0-1.6.9l-2.3-1-2 3.4 2 1.6a7 7 0 0 0 0 1.8l-2 1.6 2 3.4 2.3-1c.5.4 1 .7 1.6.9l.3 2.2h3.8l.3-2.2c.6-.2 1.1-.5 1.6-.9l2.3 1 2-3.4-2-1.6zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z'),
  cloudOff: I('M19.4 10A7.5 7.5 0 0 0 12 4c-1.5 0-2.9.4-4 1.2l1.5 1.5A5.5 5.5 0 0 1 17.5 11v.5H19a3 3 0 0 1 1.4 5.7l1.4 1.4A5 5 0 0 0 19.4 10zM3 5.3L5.8 8A6 6 0 0 0 6 20h11.7l2 2 1.3-1.3L4.3 4 3 5.3zM7.7 10l8 8H6a4 4 0 0 1 0-8h1.7z'),
};
const PH = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#262626"/><path d="M42 30v32a8 8 0 1 0 4 7V42h16v-12z" fill="#5a5a5a"/></svg>');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = t => !isFinite(t) || t < 0 ? '0:00' : `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const img = (src, cls = 'art') => `<img class="${cls}" src="${esc(src || PH)}" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${PH}'">`;
const plArt = (cls = 'art') => `<div class="${cls} pl-art">${ICON.playlist}</div>`;
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/feat\.?.*$/, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const mb = b => b > 1e9 ? (b / 1e9).toFixed(1) + ' GB' : Math.max(0.1, b / 1e6).toFixed(1) + ' MB';

let toastTimer;
function toast(msg, action) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>` + (action ? `<button>${esc(action.label)}</button>` : '');
  if (action) t.querySelector('button').onclick = () => { t.classList.remove('show'); action.fn(); };
  t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), action ? 4000 : 2400);
}

/* ================= almacenamiento ================= */
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const S = {
  likes: store.get('sonora.likes', []),
  history: store.get('sonora.history', []),
  playlists: store.get('sonora.playlists', []),
};
const save = k => store.set('sonora.' + k, S[k]);
const slim = t => ({ id: t.id, title: t.title, artist: t.artist, cover: t.cover || '', album: t.album || '', url: t.url || '', dur: t.dur || 0, ...(t.pending ? { pending: true } : {}) });

const db = (() => {
  let p;
  const open = () => p ||= new Promise((res, rej) => {
    const r = indexedDB.open('sonora', 2);
    r.onupgradeneeded = () => {
      const d = r.result;
      if (!d.objectStoreNames.contains('tracks')) d.createObjectStore('tracks', { keyPath: 'id' });
      if (!d.objectStoreNames.contains('cache')) d.createObjectStore('cache', { keyPath: 'id' });
    };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  const run = async (name, mode, fn) => {
    const d = await open();
    return new Promise((res, rej) => {
      const tx = d.transaction(name, mode); const req = fn(tx.objectStore(name));
      tx.oncomplete = () => res(req?.result); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error);
    });
  };
  const api = name => ({
    all: () => run(name, 'readonly', s => s.getAll()),
    get: id => run(name, 'readonly', s => s.get(id)),
    put: rec => run(name, 'readwrite', s => s.put(rec)),
    del: id => run(name, 'readwrite', s => s.delete(id)),
    clear: () => run(name, 'readwrite', s => s.clear()),
  });
  return { ...api('tracks'), cache: api('cache') };
})();
/* caché automática: lo que escuchás queda guardado sin descargarlo (como en las apps grandes) */
let CA = new Map();
const settings = Object.assign({ autoCache: true, cacheMB: 500, wifiOnly: false }, store.get('sonora.settings', {}));
const saveSettings = () => store.set('sonora.settings', settings);
const isCached = id => CA.has(id);
const isOffline = id => DL.has(id) || CA.has(id);
async function loadCache() {
  try { CA = new Map((await db.cache.all()).map(({ blob, ...t }) => [t.id, { ...t, size: blob?.size || 0 }])); } catch { CA = new Map(); }
}
const cacheSize = () => [...CA.values()].reduce((a, t) => a + (t.size || 0), 0);
const caching = new Set();
function canAutoCache() {
  if (!settings.autoCache || !navigator.onLine) return false;
  const c = navigator.connection;
  if (c?.saveData) return false;
  if (settings.wifiOnly && c?.type && c.type !== 'wifi' && c.type !== 'ethernet') return false;
  return true;
}
async function cacheTrack(t) {
  if (!t?.url || t.pending || isOffline(t.id) || caching.has(t.id) || !canAutoCache()) return;
  caching.add(t.id);
  try {
    const r = await fetch(t.url); if (!r.ok) throw 0;
    const blob = await r.blob();
    if (blob.size < 20000 || isDl(t.id)) return;
    const rec = { ...slim(t), lastPlayed: Date.now() }; delete rec.pending;
    await db.cache.put({ ...rec, blob });
    CA.set(rec.id, { ...rec, size: blob.size });
    await trimCache();
    paintDl(t.id);
  } catch {} finally { caching.delete(t.id); }
}
async function trimCache() {
  const max = settings.cacheMB * 1e6;
  let total = cacheSize();
  if (total <= max) return;
  const old = [...CA.values()].sort((a, b) => a.lastPlayed - b.lastPlayed);
  for (const t of old) {
    if (total <= max * 0.9) break;
    if (cur()?.id === t.id) continue;
    try { await db.cache.del(t.id); } catch {}
    CA.delete(t.id); total -= t.size || 0;
  }
}
async function clearCache() {
  try { await db.cache.clear(); } catch {}
  CA = new Map();
}
/* índice en memoria de lo descargado (sin blobs) para pintar rápido */
let DL = new Map();
async function loadDownloads() {
  try { DL = new Map((await db.all()).map(({ blob, ...t }) => [t.id, { ...t, size: blob?.size || 0 }])); } catch { DL = new Map(); }
}
const isDl = id => DL.has(id);

/* ================= Internet Archive ================= */
const IA = 'https://archive.org';
const FREE = 'mediatype:(audio) AND collection:(netlabels OR opensource_audio OR audio_music)';
const memo = new Map();
async function getJSON(url, signal) {
  const r = await fetch(url, { signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json();
}
async function iaSearch(q, rows = 20, signal) {
  const key = `s|${q}|${rows}`;
  if (memo.has(key)) return memo.get(key);
  const url = `${IA}/advancedsearch.php?q=${encodeURIComponent(`(${q}) AND ${FREE}`)}&fl[]=identifier&fl[]=title&fl[]=creator&sort[]=downloads+desc&rows=${rows}&output=json`;
  const docs = (await getJSON(url, signal)).response.docs.map(d => ({
    id: d.identifier, title: [].concat(d.title || d.identifier)[0],
    artist: [].concat(d.creator || 'Artista desconocido')[0], cover: `${IA}/services/img/${d.identifier}`,
  }));
  memo.set(key, docs); return docs;
}
async function iaAlbum(id) {
  const key = 'a|' + id;
  if (memo.has(key)) return memo.get(key);
  const m = await getJSON(`${IA}/metadata/${encodeURIComponent(id)}`);
  const meta = m.metadata || {};
  const artist = [].concat(meta.creator || 'Artista desconocido')[0];
  const cover = `${IA}/services/img/${id}`;
  const albumTitle = [].concat(meta.title || id)[0];
  const best = new Map();
  for (const f of (m.files || []).filter(f => /\.mp3$/i.test(f.name))) {
    const base = f.name.replace(/(_vbr|_64kb)?\.mp3$/i, '').toLowerCase();
    const prev = best.get(base);
    if (!prev || (prev.format !== 'VBR MP3' && f.format === 'VBR MP3')) best.set(base, f);
  }
  const tracks = [...best.values()]
    .sort((a, b) => (parseInt(a.track) || 0) - (parseInt(b.track) || 0) || a.name.localeCompare(b.name))
    .map(f => ({
      id: `ia:${id}/${f.name}`,
      title: f.title || f.name.split('/').pop().replace(/\.mp3$/i, '').replace(/^\d+[\s._-]*/, '').replace(/_+/g, ' '),
      artist: f.artist || f.creator || artist, cover, album: albumTitle,
      url: `${IA}/download/${encodeURIComponent(id)}/${f.name.split('/').map(encodeURIComponent).join('/')}`,
      dur: parseFloat(f.length) || (String(f.length).includes(':') ? f.length.split(':').reduce((a, b) => a * 60 + +b, 0) : 0),
    }));
  const album = { id, title: albumTitle, artist, cover, license: meta.licenseurl || '', year: (meta.date || meta.year || '').toString().slice(0, 4), tracks };
  memo.set(key, album); return album;
}

/* buscar un tema (por nombre) para listas importadas */
function similarity(a, b) {
  const A = new Set(norm(a).split(' ').filter(Boolean)), B = new Set(norm(b).split(' ').filter(Boolean));
  if (!A.size || !B.size) return 0;
  let n = 0; A.forEach(w => B.has(w) && n++);
  return n / Math.max(A.size, B.size);
}
async function resolveTrack(item) {
  // 1) entre lo descargado / archivos propios
  let best = null, score = 0;
  for (const t of [...DL.values(), ...CA.values()]) {
    const s = similarity(item.title, t.title) * 0.75 + similarity(item.artist, t.artist) * 0.25;
    if (s > score) { score = s; best = t; }
  }
  if (best && score >= 0.6) return slim(best);
  if (!navigator.onLine) return null;
  // 2) en el catálogo libre
  const t = norm(item.title).replace(/\b(official|video|audio|lyrics?|remaster(ed)?)\b/g, ' ').trim();
  if (!t) return null;
  const a = norm(item.artist);
  const q = a ? `title:(${t}) AND creator:(${a})` : `title:(${t})`;
  try {
    let albums = await iaSearch(q, 3);
    if (!albums.length && a) albums = await iaSearch(`(${t}) AND creator:(${a})`, 3);
    for (const al of albums.slice(0, 2)) {
      const full = await iaAlbum(al.id);
      let pick = null, ps = 0;
      for (const tr of full.tracks) { const s = similarity(item.title, tr.title); if (s > ps) { ps = s; pick = tr; } }
      if (pick && (ps >= 0.5 || full.tracks.length === 1)) return pick;
    }
  } catch {}
  return null;
}

/* ================= reproductor ================= */
const P = { queue: [], index: -1, shuffle: false, repeat: 0 /*0 no,1 todo,2 uno*/, objUrl: null, source: '', loading: false, sleep: null };
const cur = () => P.queue[P.index];

async function playList(list, i = 0, source = '') {
  if (!list.length) return;
  P.queue = list.map(slim); P.index = i; P.source = source;
  if (P.shuffle) shuffleRest();
  await load();
}
function shuffleRest() {
  const head = P.queue.slice(0, P.index + 1), rest = P.queue.slice(P.index + 1);
  for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
  P.queue = head.concat(rest);
}
let loadToken = 0;
async function load(autoplay = true) {
  const tk = ++loadToken;
  let t = cur(); if (!t) return;
  P.loading = true; updatePlayer();
  if (t.pending) {
    audio.pause();
    const found = await resolveTrack(t);
    if (tk !== loadToken) return;
    if (!found) { P.loading = false; toast(`“${t.title}” no está en el catálogo libre. Siguiente…`); return skipForward(); }
    P.queue[P.index] = t = { ...found };
  }
  if (P.objUrl) { URL.revokeObjectURL(P.objUrl); P.objUrl = null; }
  let src = t.url;
  if (isDl(t.id)) {
    try { const rec = await db.get(t.id); if (rec?.blob) { P.objUrl = URL.createObjectURL(rec.blob); src = P.objUrl; } } catch {}
  } else if (isCached(t.id)) {
    try {
      const rec = await db.cache.get(t.id);
      if (rec?.blob) {
        P.objUrl = URL.createObjectURL(rec.blob); src = P.objUrl;
        rec.lastPlayed = Date.now(); db.cache.put(rec).catch(() => {}); CA.get(t.id).lastPlayed = rec.lastPlayed;
      }
    } catch {}
  }
  if (tk !== loadToken) return;
  if (!src || (!P.objUrl && !navigator.onLine)) { P.loading = false; toast('Sin conexión: ese tema no está guardado'); return skipForward(); }
  audio.src = src;
  if (autoplay) audio.play().catch(() => { P.loading = false; updatePlayer(); });
  S.history = [slim(t), ...S.history.filter(h => h.id !== t.id)].slice(0, 50); save('history');
  setMediaSession(t); updatePlayer(); markPlayingRows();
  preloadNext();
}
function skipForward() {
  if (P.index < P.queue.length - 1) { P.index++; load(); } else updatePlayer();
}
function next(auto = false) {
  if (!P.queue.length) return;
  if (auto && P.repeat === 2) { audio.currentTime = 0; audio.play(); return; }
  if (P.index < P.queue.length - 1) P.index++;
  else if (P.repeat === 1 || !auto) P.index = 0;
  else { audio.pause(); return; }
  load();
}
function prev() {
  if (audio.currentTime > 3 || P.index === 0) { audio.currentTime = 0; return; }
  P.index--; load();
}
const toggle = () => { if (!cur()) return; audio.paused ? audio.play().catch(() => {}) : audio.pause(); };
/* precarga liviana del siguiente tema para que el cambio sea instantáneo */
let preloader;
function preloadNext() {
  const n = P.queue[P.index + 1];
  if (!n || n.pending || isOffline(n.id) || !n.url || !navigator.onLine || navigator.connection?.saveData) return;
  preloader ||= new Audio(); preloader.preload = 'auto'; preloader.muted = true; preloader.src = n.url;
}

function setMediaSession(t) {
  if (!('mediaSession' in navigator)) return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: t.title, artist: t.artist, album: t.album || 'Sonora',
    artwork: t.cover ? [{ src: t.cover, sizes: '512x512', type: 'image/jpeg' }] : [{ src: 'icon.svg', sizes: '512x512', type: 'image/svg+xml' }],
  });
}
if ('mediaSession' in navigator) {
  const ms = navigator.mediaSession, h = (a, f) => { try { ms.setActionHandler(a, f); } catch {} };
  h('play', () => audio.play()); h('pause', () => audio.pause());
  h('previoustrack', prev); h('nexttrack', () => next());
  h('seekto', e => { audio.currentTime = e.seekTime; });
  h('seekbackward', () => { audio.currentTime = Math.max(0, audio.currentTime - 10); });
  h('seekforward', () => { audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 10); });
}

audio.addEventListener('playing', () => { P.loading = false; updatePlayIcons(); });
audio.addEventListener('waiting', () => { P.loading = true; updatePlayIcons(); });
audio.addEventListener('play', updatePlayIcons);
audio.addEventListener('pause', updatePlayIcons);
audio.addEventListener('ended', () => {
  if (P.sleep === 'end') { setSleep(null); toast('Temporizador: música en pausa'); return; }
  next(true);
});
audio.addEventListener('error', () => {
  if (!cur() || !audio.src) return;
  P.loading = false; updatePlayIcons();
  toast('No se pudo reproducir este tema', { label: 'Siguiente', fn: () => next() });
});
let seeking = false, lastSec = -1;
audio.addEventListener('timeupdate', () => {
  const d = audio.duration, c = audio.currentTime, p = d ? c / d : 0;
  $('#miniBar').style.transform = `scaleX(${p})`;
  if ($('#player').classList.contains('open') && !seeking) { $('#seek').value = Math.round(p * 1000); $('#seek').style.setProperty('--v', p * 100 + '%'); }
  const s = Math.floor(c);
  if (s === 12 && !P.objUrl) cacheTrack(cur());
  if (s !== lastSec) {
    lastSec = s; $('#cur').textContent = fmt(c); $('#dur').textContent = fmt(d);
    if (d && 'setPositionState' in (navigator.mediaSession || {})) { try { navigator.mediaSession.setPositionState({ duration: d, position: Math.min(c, d), playbackRate: 1 }); } catch {} }
  }
});
const seek = $('#seek');
seek.addEventListener('input', () => { seeking = true; seek.style.setProperty('--v', seek.value / 10 + '%'); $('#cur').textContent = fmt(seek.value / 1000 * audio.duration); });
seek.addEventListener('change', () => { if (audio.duration) audio.currentTime = seek.value / 1000 * audio.duration; seeking = false; });

function updatePlayIcons() {
  const ic = audio.paused ? ICON.play : ICON.pause;
  $('#miniPlay').innerHTML = ic;
  $('#playBtn').innerHTML = P.loading && cur() ? '<div class="spin"></div>' : ic;
  $('#player').classList.toggle('paused', audio.paused);
  if ('mediaSession' in navigator) navigator.mediaSession.playbackState = audio.paused ? 'paused' : 'playing';
}
function updatePlayer() {
  const t = cur();
  $('#mini').classList.toggle('hidden', !t);
  document.body.classList.toggle('has-mini', !!t);
  if (!t) return;
  const cover = t.cover || PH;
  if ($('#bigCover').getAttribute('src') !== cover) {
    $('#miniCover').src = cover; $('#bigCover').src = cover;
    $('#playerBg').style.backgroundImage = `url("${cover}")`;
  }
  $('#miniTitle').textContent = $('#pTitle').textContent = t.title;
  $('#miniArtist').textContent = $('#pArtist').textContent = t.artist;
  $('#pSrc').textContent = P.source ? `Reproduciendo desde ${P.source}` : 'Reproduciendo';
  const liked = S.likes.some(l => l.id === t.id);
  $('#likeBtn').innerHTML = (liked ? ICON.like : ICON.likeOff) + `<span>${liked ? 'Te gusta' : 'Me gusta'}</span>`;
  $('#likeBtn').classList.toggle('on', liked);
  paintPlayerDl();
  $('#shuffleBtn').classList.toggle('on', P.shuffle);
  $('#repeatBtn').classList.toggle('on', P.repeat > 0);
  $('#repeatBtn').innerHTML = P.repeat === 2 ? I('M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zm-4-2V9h-1l-2 1v1h1.5v4H13z') : I('M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z');
  updatePlayIcons();
}
function paintPlayerDl() {
  const t = cur(); if (!t) return;
  const prog = DLQ.progress.get(t.id);
  const b = $('#dlBtn');
  if (isDl(t.id)) b.innerHTML = ICON.done + '<span>Descargado</span>';
  else if (prog != null) b.innerHTML = `<span class="dlb"><span class="ring" style="--p:${prog}"></span></span><span>${prog}%</span>`;
  else b.innerHTML = ICON.dl + `<span>${t.url || t.pending ? 'Descargar' : 'No disponible'}</span>`;
  b.classList.toggle('on', isDl(t.id));
}
function markPlayingRows() {
  const id = cur()?.id;
  document.querySelectorAll('.row[data-id]').forEach(r => r.classList.toggle('playing', r.dataset.id === id));
}

/* temporizador de apagado */
let sleepTimer;
function setSleep(v) {
  clearTimeout(sleepTimer); P.sleep = v;
  if (typeof v === 'number') sleepTimer = setTimeout(() => { audio.pause(); setSleep(null); toast('Temporizador: música en pausa'); }, v * 60000);
  $('#sleepLbl').textContent = v == null ? 'Temporizador' : v === 'end' ? 'Al terminar el tema' : `${v} min`;
  $('#sleepBtn').classList.toggle('on', v != null);
}

/* ================= descargas ================= */
const DLQ = { list: [], progress: new Map(), active: 0, ctrls: new Map() };
function download(t, quiet = false) {
  if (!t || isDl(t.id) || DLQ.progress.has(t.id)) return;
  if (!t.url && !t.pending) { toast('Este tema no se puede descargar'); return; }
  DLQ.progress.set(t.id, 0); DLQ.list.push(t); paintDl(t.id);
  if (!quiet) toast(`Descargando “${t.title}”`, { label: 'Ver', fn: () => showTab('downloads') });
  pumpDownloads();
}
async function pumpDownloads() {
  while (DLQ.active < 2 && DLQ.list.length) {
    const t = DLQ.list.shift(); DLQ.active++;
    runDownload(t).finally(() => { DLQ.active--; pumpDownloads(); });
  }
  updateNavBadge();
}
async function runDownload(t) {
  const ctrl = new AbortController(); DLQ.ctrls.set(t.id, ctrl);
  try {
    let track = t;
    if (t.pending) { track = await resolveTrack(t); if (!track) throw new Error('nf'); }
    const cached = isCached(track.id) ? await db.cache.get(track.id).catch(() => null) : null;
    if (cached?.blob) {
      const { blob, lastPlayed, ...meta } = cached;
      const rec = { ...meta, savedAt: Date.now() };
      await db.put({ ...rec, blob }); DL.set(rec.id, { ...rec, size: blob.size });
      await db.cache.del(rec.id).catch(() => {}); CA.delete(rec.id);
      if (t.pending) { DL.set(t.id, { ...rec, size: blob.size, alias: true }); replacePending(t.id, rec); }
      return;
    }
    const r = await fetch(track.url, { signal: ctrl.signal });
    if (!r.ok || !r.body) throw new Error('HTTP ' + r.status);
    const total = +r.headers.get('content-length') || 0;
    const reader = r.body.getReader(); const chunks = []; let got = 0, lastPaint = 0;
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      chunks.push(value); got += value.length;
      const now = performance.now();
      if (total && now - lastPaint > 250) { lastPaint = now; DLQ.progress.set(t.id, Math.min(99, Math.round(got / total * 100))); paintDl(t.id); }
    }
    const blob = new Blob(chunks, { type: r.headers.get('content-type') || 'audio/mpeg' });
    const rec = { ...slim(track), savedAt: Date.now() }; delete rec.pending;
    await db.put({ ...rec, blob });
    DL.set(rec.id, { ...rec, size: blob.size });
    if (t.pending) { DL.set(t.id, { ...rec, size: blob.size, alias: true }); replacePending(t.id, rec); }
    navigator.storage?.persist?.().catch(() => {});
  } catch (e) {
    if (e.name !== 'AbortError') toast(e.message === 'nf' ? `“${t.title}” no está en el catálogo libre` : (e.name === 'QuotaExceededError' ? 'No hay espacio en el celular' : `Falló la descarga de “${t.title}”`));
  } finally {
    DLQ.progress.delete(t.id); DLQ.ctrls.delete(t.id);
    paintDl(t.id); updateNavBadge();
    if (tab === 'downloads' && !viewStack.length) renderDownloads();
  }
}
function cancelDownload(id) {
  DLQ.list = DLQ.list.filter(t => t.id !== id); DLQ.ctrls.get(id)?.abort();
  DLQ.progress.delete(id); paintDl(id); updateNavBadge();
}
function replacePending(oldId, rec) {
  // en listas importadas, el item “pendiente” pasa a ser el tema real
  let changed = false;
  for (const pl of S.playlists) pl.items = pl.items.map(it => it.id === oldId ? (changed = true, slim(rec)) : it);
  if (changed) save('playlists');
  DL.delete(oldId);
}
async function removeDownload(id) {
  await db.del(id); DL.delete(id); paintDl(id); toast('Descarga eliminada');
}
async function exportToPhone(t) {
  const rec = await db.get(t.id); if (!rec?.blob) return toast('Primero descargalo');
  const name = `${t.artist} - ${t.title}`.replace(/[\\/:*?"<>|]/g, '').slice(0, 120) + (rec.blob.type.includes('mpeg') ? '.mp3' : '');
  const file = new File([rec.blob], name, { type: rec.blob.type });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: name }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast('Guardado en la carpeta Descargas del celular');
}
function dlBtn(t) {
  const p = DLQ.progress.get(t.id);
  if (isDl(t.id)) return `<button class="icon-btn dlb done" data-act="dl" data-dl="${esc(t.id)}" aria-label="Descargado">${ICON.done}</button>`;
  if (p != null) return `<button class="icon-btn dlb" data-act="dl" data-dl="${esc(t.id)}" aria-label="Descargando"><span class="ring" style="--p:${p}"></span></button>`;
  if (!t.url && !t.pending) return '';
  return `<button class="icon-btn dlb" data-act="dl" data-dl="${esc(t.id)}" aria-label="Descargar">${ICON.dl}</button>`;
}
function paintDl(id) {
  document.querySelectorAll(`[data-dl="${CSS.escape(id)}"]`).forEach(b => {
    const row = b.closest('.row'); const t = { id, url: 'x' };
    b.outerHTML = dlBtn(t);
    if (row) {
      const a = row.querySelector('.a');
      if (a) { a.querySelector('.dl-badge')?.remove(); if (isDl(id)) a.insertAdjacentHTML('afterbegin', `<span class="dl-badge">${ICON.done}</span>`); else if (isCached(id)) a.insertAdjacentHTML('afterbegin', `<span class="dl-badge cached">${ICON.bolt}</span>`); }
    }
  });
  if (cur()?.id === id) paintPlayerDl();
}
function updateNavBadge() {
  const n = DLQ.progress.size, btn = document.querySelector('[data-tab="downloads"]');
  btn.querySelector('.badge')?.remove();
  if (n) btn.insertAdjacentHTML('beforeend', `<span class="badge">${n}</span>`);
}

/* ================= archivos propios ================= */
$('#fileInput').addEventListener('change', async e => {
  const files = [...e.target.files]; e.target.value = ''; if (!files.length) return;
  let ok = 0;
  for (const f of files) {
    const name = f.name.replace(/\.[^.]+$/, '').replace(/_/g, ' ');
    const [artist, title] = name.includes(' - ') ? name.split(' - ', 2).map(s => s.trim()) : ['Mis archivos', name.trim()];
    const rec = { id: `local:${f.name}:${f.size}`, title, artist, cover: '', album: 'Mis archivos', url: '', savedAt: Date.now() };
    try { await db.put({ ...rec, blob: f }); DL.set(rec.id, { ...rec, size: f.size }); ok++; } catch {}
  }
  toast(`${ok} tema(s) agregados a Descargados`);
  if (tab === 'downloads') renderDownloads();
});

/* ================= playlists ================= */
function createPlaylist(name, items = [], source = '') {
  const pl = { id: uid(), name: name.trim() || 'Mi playlist', items: items.map(slim), created: Date.now(), source };
  S.playlists.unshift(pl); save('playlists'); return pl;
}
function addToPlaylist(pl, tracks) {
  const ids = new Set(pl.items.map(i => i.id)); let n = 0;
  for (const t of tracks) if (!ids.has(t.id)) { pl.items.push(slim(t)); n++; }
  save('playlists'); toast(n ? `Agregado a “${pl.name}”` : 'Ya estaba en la playlist');
}
const plCover = pl => pl.items.find(i => i.cover)?.cover || '';

/* importación: CSV de Exportify (Spotify), Google Takeout (YouTube Music) o texto “Artista - Tema” */
function parseCSV(text) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim()));
}
function parseImport(text) {
  text = text.replace(/^\uFEFF/, '').trim();
  const first = text.split(/\r?\n/)[0] || '';
  if (first.includes(',') && /(track|song|title|t[ií]tulo|name|nombre|artist|video id)/i.test(first)) {
    const rows = parseCSV(text); const head = rows.shift().map(h => h.trim().toLowerCase());
    const find = re => head.findIndex(h => re.test(h));
    const ti = find(/^(track name|song title|title|t[ií]tulo|name|nombre|canci[oó]n)/);
    const ai = find(/artist|artista|creator/);
    if (ti < 0) {
      if (find(/video id/) >= 0) throw new Error('takeout-ids');
      throw new Error('csv');
    }
    return rows.map(r => ({ title: (r[ti] || '').trim(), artist: (ai >= 0 ? (r[ai] || '').split(/[,;]/)[0] : '').trim() })).filter(x => x.title);
  }
  return text.split(/\r?\n/).map(l => l.replace(/^\s*(\d+[.)-]\s*|[-*•]\s*)/, '').trim()).filter(l => l && !/^https?:/i.test(l)).map(l => {
    const m = l.split(/\s+[-–—]\s+/);
    return m.length >= 2 ? { artist: m[0].trim(), title: m.slice(1).join(' - ').trim() } : { artist: '', title: l };
  });
}
function importItems(name, entries, source) {
  const items = entries.slice(0, 1000).map(e => ({ id: 'imp:' + uid(), title: e.title, artist: e.artist || 'Desconocido', cover: '', url: '', pending: true }));
  const pl = createPlaylist(name, items, source);
  // si ya tenés algunos temas descargados, se vinculan al toque
  for (const it of pl.items) {
    let best = null, sc = 0;
    for (const t of DL.values()) { const s = similarity(it.title, t.title) * .75 + similarity(it.artist, t.artist) * .25; if (s > sc) { sc = s; best = t; } }
    if (best && sc >= .6) Object.assign(it, slim(best), { pending: undefined });
  }
  pl.items = pl.items.map(i => (i.pending === undefined && delete i.pending, i)); save('playlists');
  return pl;
}

/* ================= navegación (con botón “atrás” de Android) ================= */
const GENRES = [
  { name: 'Electrónica', q: 'subject:(electronic OR techno OR house)', c: '#22d3ee' },
  { name: 'Relax', q: 'subject:(ambient OR chillout OR downtempo)', c: '#a78bfa' },
  { name: 'Rock', q: 'subject:(rock)', c: '#f87171' },
  { name: 'Hip hop', q: 'subject:(hip hop OR rap)', c: '#fbbf24' },
  { name: 'Jazz', q: 'subject:(jazz)', c: '#34d399' },
  { name: 'Clásica', q: 'subject:(classical)', c: '#f9a8d4' },
  { name: 'Pop', q: 'subject:(pop)', c: '#60a5fa' },
  { name: 'Metal', q: 'subject:(metal)', c: '#d4d4d8' },
  { name: 'Folk', q: 'subject:(folk OR acoustic)', c: '#fb923c' },
  { name: 'Para concentrarse', q: 'subject:(instrumental OR piano OR lofi)', c: '#818cf8' },
];
let tab = 'home', viewStack = [], navStack = [], ignorePop = 0, renderTk = 0;
const scrollPos = {};

function pushNav(closeFn) { navStack.push(closeFn); history.pushState({ n: navStack.length }, ''); }
window.addEventListener('popstate', () => {
  if (ignorePop) { ignorePop--; return; }
  const fn = navStack.pop(); fn && fn();
});
const goBack = () => history.back();
function resetNav() {
  if (!navStack.length) return;
  const n = navStack.length; navStack = []; ignorePop++; history.go(-n);
}

function openSub(render) {
  viewStack.push(render); window.scrollTo(0, 0); render();
  pushNav(() => { viewStack.pop(); (viewStack.at(-1) || TABS[tab])(); });
}
function showTab(name) {
  if (tab === name && !viewStack.length) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  scrollPos[tab] = viewStack.length ? 0 : scrollY;
  closePlayer(true); closeSheet(true); resetNav();
  tab = name; viewStack = [];
  document.querySelectorAll('.bottomnav button').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  TABS[name]();
  requestAnimationFrame(() => window.scrollTo(0, scrollPos[name] || 0));
}

/* ================= componentes ================= */
function rowHTML(t, i, o = {}) {
  const dl = isDl(t.id);
  return `<div class="row${cur()?.id === t.id ? ' playing' : ''}" data-id="${esc(t.id)}" data-i="${i}" role="button" tabindex="0">
    ${o.num ? `<span class="num">${i + 1}</span>` : img(t.cover)}
    <div class="info"><div class="t">${esc(t.title)}</div><div class="a">${dl ? `<span class="dl-badge">${ICON.done}</span>` : isCached(t.id) ? `<span class="dl-badge cached" title="Guardado al escucharlo">${ICON.bolt}</span>` : ''}<span${t.pending ? ' class="pending"' : ''}>${esc(t.artist)}${o.sub && o.sub(t) ? ' • ' + esc(o.sub(t)) : ''}</span></div></div>
    ${o.noDl ? '' : dlBtn(t)}
    <button class="icon-btn" data-act="more" aria-label="Más opciones">${ICON.more}</button>
  </div>`;
}
function bindTrackList(el, list, source, ctx = {}) {
  el.addEventListener('click', e => {
    const row = e.target.closest('.row[data-i]'); if (!row) return;
    const t = list[+row.dataset.i]; if (!t) return;
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'dl') {
      if (isDl(t.id)) return trackMenu(t, ctx);
      if (DLQ.progress.has(t.id)) return cancelDownload(t.id), toast('Descarga cancelada');
      return download(t);
    }
    if (act === 'more') return trackMenu(t, ctx);
    playList(list, +row.dataset.i, source);
  });
}
const skCards = n => `<div class="shelf-row">${'<div class="sk-card"><div class="sk"></div><div class="sk"></div></div>'.repeat(n)}</div>`;
const skRows = n => '<div class="sk-row"><div class="sk"></div><div class="sk"></div></div>'.repeat(n);
const cardHTML = (a, i) => `<button class="card" data-i="${i}">${img(a.cover)}<div class="t">${esc(a.title)}</div><div class="a">${esc(a.artist)}</div></button>`;
const emptyHTML = (icon, html) => `<div class="empty">${icon}${html}</div>`;
const offlineHTML = () => emptyHTML(ICON.cloudOff, 'Sin conexión.<br>Tus temas en <b>Descargados</b> siguen funcionando.');
const backbar = title => `<div class="backbar"><button class="icon-btn" data-back aria-label="Volver">${ICON.back}</button><b>${esc(title)}</b></div>`;
view.addEventListener('click', e => { if (e.target.closest('[data-back]')) goBack(); });

/* ================= vistas ================= */
async function renderHome() {
  const tk = ++renderTk;
  const picks = dedupe([...S.history, ...S.likes, ...[...DL.values()].filter(t => !t.alias), ...CA.values()]).filter(t => navigator.onLine || isOffline(t.id)).slice(0, 20);
  view.innerHTML = `
    <div class="install-card hidden" id="installCard"><img src="icon-192.png" alt="" width="44" height="44"><div class="ic-text"><b>Instalá Sonora</b><span>Abrila como una app, a pantalla completa y sin conexión</span></div><button class="btn" id="icGo">Instalar</button><button class="icon-btn" id="icX" aria-label="Cerrar">${ICON.close}</button></div>
    <div class="chips" id="homeChips">${GENRES.map((g, i) => `<button class="chip" data-g="${i}">${esc(g.name)}</button>`).join('')}</div>
    ${picks.length ? `<section class="shelf"><div class="kicker">Empezá con un tema</div><h2>Selecciones rápidas</h2><div class="qp" id="qp">${picks.map((t, i) => rowHTML(t, i)).join('')}</div></section>` : ''}
    ${S.history.length ? `<section class="shelf"><h2>Volver a escuchar</h2><div class="shelf-row" id="histRow">${S.history.slice(0, 12).map(cardHTML).join('')}</div></section>` : ''}
    ${S.playlists.length ? `<section class="shelf"><h2>Tus playlists</h2><div class="shelf-row" id="plRow">${S.playlists.slice(0, 10).map((p, i) => `<button class="card" data-i="${i}">${plCover(p) ? img(plCover(p)) : plArt('art')}<div class="t">${esc(p.name)}</div><div class="a">${p.items.length} temas</div></button>`).join('')}</div></section>` : ''}
    <div id="shelves">${[0, 1].map(() => `<h2><span class="sk" style="display:inline-block;width:160px;height:20px"></span></h2>${skCards(3)}`).join('')}</div>`;
  paintInstall();
  $('#icGo').onclick = installApp;
  $('#icX').onclick = () => { store.set('sonora.hideInstall', true); paintInstall(); };
  $('#homeChips').onclick = e => { const c = e.target.closest('.chip'); if (c) openSub(() => renderGenre(GENRES[+c.dataset.g])); };
  if ($('#qp')) bindTrackList($('#qp'), picks, 'Selecciones rápidas');
  if ($('#histRow')) $('#histRow').onclick = e => { const c = e.target.closest('.card'); if (c) playList(S.history, +c.dataset.i, 'Historial'); };
  if ($('#plRow')) $('#plRow').onclick = e => { const c = e.target.closest('.card'); if (c) openSub(() => renderPlaylist(S.playlists[+c.dataset.i].id)); };

  const shelves = [GENRES[0], GENRES[1], GENRES[2], GENRES[9], GENRES[4]];
  let data = store.get('sonora.homeCache', null);
  const fresh = data && Date.now() - data.t < 6 * 3600e3;
  const paint = results => {
    if (tk !== renderTk) return;
    $('#shelves').innerHTML = shelves.map((g, k) => results[k]?.length ? `<section class="shelf"><div class="shelf-head"><h2>${esc(g.name)}</h2><button class="more" data-g="${GENRES.indexOf(g)}">Más</button></div><div class="shelf-row" data-k="${k}">${results[k].map(cardHTML).join('')}</div></section>` : '').join('');
    $('#shelves').onclick = e => {
      const more = e.target.closest('.more'); if (more) return openSub(() => renderGenre(GENRES[+more.dataset.g]));
      const c = e.target.closest('.card'), row = e.target.closest('.shelf-row');
      if (c && row) openSub(() => renderAlbum(results[+row.dataset.k][+c.dataset.i]));
    };
  };
  if (data) paint(data.r);
  if (fresh) return;
  if (!navigator.onLine) { if (!data) $('#shelves').innerHTML = offlineHTML(); return; }
  try {
    const r = await Promise.all(shelves.map(g => iaSearch(g.q, 12).catch(() => [])));
    if (r.some(x => x.length)) { store.set('sonora.homeCache', { t: Date.now(), r }); paint(r); }
    else if (!data) $('#shelves').innerHTML = offlineHTML();
  } catch { if (!data && tk === renderTk) $('#shelves').innerHTML = offlineHTML(); }
}
const dedupe = list => { const s = new Set(); return list.filter(t => t && !s.has(t.id) && s.add(t.id)); };

function renderExplore() {
  ++renderTk;
  const recent = store.get('sonora.searches', []);
  view.innerHTML = `
    <div class="searchbox">${ICON.search}<input id="q" type="search" placeholder="Buscar temas, artistas, álbumes" enterkeyhint="search" autocomplete="off" autocapitalize="off"><button class="icon-btn hidden" id="qClear" aria-label="Borrar">${ICON.close}</button></div>
    <div id="results">
      ${recent.length ? `<h2>Búsquedas recientes</h2><div class="list" id="recent">${recent.map(r => `<button class="row" data-q="${esc(r)}">${I('M13 3a9 9 0 0 0-9 9H1l3.9 3.9L9 12H6a7 7 0 1 1 2 4.9l-1.4 1.4A9 9 0 1 0 13 3z')}<div class="info"><div class="t">${esc(r)}</div></div></button>`).join('')}</div>` : ''}
      <h2>Géneros y estados de ánimo</h2>
      <div class="genre-grid">${GENRES.map((g, i) => `<button class="genre" style="--c:${g.c}" data-g="${i}">${esc(g.name)}</button>`).join('')}</div>
    </div>`;
  const q = $('#q'), clear = $('#qClear');
  $('#results').addEventListener('click', e => {
    const g = e.target.closest('.genre'); if (g) return openSub(() => renderGenre(GENRES[+g.dataset.g]));
    const r = e.target.closest('[data-q]'); if (r) { q.value = r.dataset.q; runSearch(r.dataset.q); }
  });
  let deb;
  q.addEventListener('input', () => { clear.classList.toggle('hidden', !q.value); clearTimeout(deb); if (q.value.trim().length >= 3) deb = setTimeout(() => runSearch(q.value.trim(), false), 600); });
  q.addEventListener('keydown', e => { if (e.key === 'Enter') { clearTimeout(deb); q.blur(); runSearch(q.value.trim()); } });
  clear.onclick = () => { q.value = ''; clear.classList.add('hidden'); renderExplore(); setTimeout(() => $('#q').focus(), 0); };
}
let searchCtrl;
async function runSearch(term, remember = true) {
  if (!term) return;
  if (remember) store.set('sonora.searches', [term, ...store.get('sonora.searches', []).filter(x => x !== term)].slice(0, 8));
  const res = $('#results'); if (!res) return;
  searchCtrl?.abort(); searchCtrl = new AbortController();
  // primero lo que ya tenés
  const local = [...DL.values(), ...S.likes].filter(t => !t.alias && (similarity(term, t.title) > .3 || similarity(term, t.artist) > .3 || norm(t.title).includes(norm(term))));
  const localList = dedupe(local).slice(0, 5);
  res.innerHTML = (localList.length ? `<h2>En tu biblioteca</h2><div class="list" id="resLocal">${localList.map((t, i) => rowHTML(t, i)).join('')}</div>` : '') + `<h2>Álbumes</h2>${skRows(6)}`;
  if (localList.length) bindTrackList($('#resLocal'), localList, 'Tu biblioteca');
  if (!navigator.onLine) { res.insertAdjacentHTML('beforeend', offlineHTML()); res.querySelectorAll('.sk-row').forEach(x => x.remove()); return; }
  try {
    const s = term.replace(/[():"\\[\]{}^~*?!+-]/g, ' ').trim();
    const items = await iaSearch(`title:(${s}) OR creator:(${s}) OR subject:(${s})`, 30, searchCtrl.signal);
    res.querySelectorAll('.sk-row').forEach(x => x.remove());
    res.insertAdjacentHTML('beforeend', items.length ? `<div class="list" id="resAlb">${items.map((a, i) => `<button class="row" data-i="${i}">${img(a.cover)}<div class="info"><div class="t">${esc(a.title)}</div><div class="a">Álbum • ${esc(a.artist)}</div></div></button>`).join('')}</div>`
      : emptyHTML(ICON.search, `Sin resultados para “${esc(term)}” en el catálogo libre.`));
    $('#resAlb')?.addEventListener('click', e => { const r = e.target.closest('.row'); if (r) openSub(() => renderAlbum(items[+r.dataset.i])); });
  } catch (e) { if (e.name !== 'AbortError') { res.querySelectorAll('.sk-row').forEach(x => x.remove()); res.insertAdjacentHTML('beforeend', offlineHTML()); } }
}

async function renderGenre(g) {
  const tk = ++renderTk;
  view.innerHTML = backbar(g.name) + skRows(8);
  try {
    const items = await iaSearch(g.q, 40);
    if (tk !== renderTk) return;
    view.innerHTML = backbar(g.name) + `<div class="list" id="gl">${items.map((a, i) => `<button class="row" data-i="${i}">${img(a.cover)}<div class="info"><div class="t">${esc(a.title)}</div><div class="a">Álbum • ${esc(a.artist)}</div></div></button>`).join('')}</div>`;
    $('#gl').onclick = e => { const r = e.target.closest('.row'); if (r) openSub(() => renderAlbum(items[+r.dataset.i])); };
  } catch { if (tk === renderTk) view.innerHTML = backbar(g.name) + offlineHTML(); }
}

async function renderAlbum(a) {
  const tk = ++renderTk;
  view.innerHTML = backbar('') + `<div class="hero">${img(a.cover)}<h1>${esc(a.title)}</h1><div class="sub">${esc(a.artist)}</div></div>` + skRows(6);
  try {
    const al = await iaAlbum(a.id);
    if (tk !== renderTk) return;
    const total = al.tracks.reduce((s, t) => s + (t.dur || 0), 0);
    view.innerHTML = backbar('') + `
      <div class="hero">${img(al.cover)}<h1>${esc(al.title)}</h1>
        <div class="sub">Álbum • ${esc(al.artist)}${al.year ? ' • ' + esc(al.year) : ''}</div>
        <div class="sub">${al.tracks.length} temas${total ? ' • ' + Math.round(total / 60) + ' min' : ''}${al.license ? ` • <a href="${esc(al.license)}" target="_blank" rel="noopener" style="color:inherit">licencia libre</a>` : ''}</div>
        <div class="btn-row">
          <button class="btn round ghost" id="aDl" aria-label="Descargar álbum">${al.tracks.every(t => isDl(t.id)) ? ICON.done : ICON.dl}</button>
          <button class="btn round play" id="aPlay" aria-label="Reproducir">${ICON.play}</button>
          <button class="btn round ghost" id="aMore" aria-label="Más">${ICON.more}</button>
        </div></div>
      <div class="list" id="tl">${al.tracks.map((t, i) => rowHTML(t, i, { num: true })).join('') || emptyHTML(ICON.album, 'Este álbum no tiene temas en MP3.')}</div>`;
    bindTrackList($('#tl'), al.tracks, al.title);
    $('#aPlay').onclick = () => playList(al.tracks, 0, al.title);
    $('#aDl').onclick = () => { const left = al.tracks.filter(t => !isDl(t.id)); left.forEach(t => download(t, true)); toast(left.length ? `Descargando ${left.length} temas` : 'Ya está todo descargado', left.length ? { label: 'Ver', fn: () => showTab('downloads') } : null); };
    $('#aMore').onclick = () => collectionMenu(al.title, al.tracks, al.cover);
  } catch { if (tk === renderTk) view.innerHTML = backbar('') + offlineHTML(); }
}

function renderDownloads() {
  ++renderTk;
  const list = [...DL.values()].filter(t => !t.alias).sort((a, b) => b.savedAt - a.savedAt);
  const pending = [...DLQ.progress.keys()];
  const size = list.reduce((s, t) => s + (t.size || 0), 0);
  view.innerHTML = `
    <h2 style="margin-top:6px">Descargados</h2>
    <div class="storage"><div class="top"><div><b>${list.length} temas</b><div class="sub">${mb(size)} en este celular · se escuchan sin conexión</div></div>
      <button class="btn ghost" id="addFiles">${ICON.upload}Agregar</button></div><div class="bar"><div id="stBar"></div></div><div class="sub" id="stTxt" style="margin-top:6px"></div></div>
    ${pending.length ? `<h2>Descargando (${pending.length})</h2><div class="sub" style="margin-top:-6px">Tocá el círculo para cancelar.</div>` : ''}
    ${list.length ? `<div class="btn-row" style="margin:6px 0 8px"><button class="btn" id="dPlay">${ICON.play}Reproducir</button><button class="btn ghost" id="dShuf">${ICON.shuffle}Aleatorio</button></div>
      <div class="list" id="dl">${list.map((t, i) => rowHTML(t, i, { sub: t => mb(t.size || 0) })).join('')}</div>`
      : emptyHTML(ICON.dl, '<b>Todavía no descargaste nada</b><br>Tocá <b>⬇</b> en cualquier tema o álbum y queda guardado acá para escucharlo sin internet. También podés agregar música que ya tengas en el celular.')}`;
  $('#addFiles').onclick = () => $('#fileInput').click();
  if (list.length) {
    bindTrackList($('#dl'), list, 'Descargados', { inDownloads: true });
    $('#dPlay').onclick = () => { P.shuffle = false; playList(list, 0, 'Descargados'); };
    $('#dShuf').onclick = () => { P.shuffle = true; playList(list, Math.floor(Math.random() * list.length), 'Descargados'); };
  }
  renderCachedSection();
  navigator.storage?.estimate?.().then(({ usage, quota }) => {
    if (!quota || !$('#stBar')) return;
    $('#stBar').style.width = Math.min(100, usage / quota * 100) + '%';
    $('#stTxt').textContent = `Espacio disponible para la app: ${mb(Math.max(0, quota - usage))}`;
  }).catch(() => {});
}

function renderCachedSection() {
  const list = [...CA.values()].sort((a, b) => b.lastPlayed - a.lastPlayed);
  view.insertAdjacentHTML('beforeend', `
    <div class="shelf-head"><h2>Guardado al escuchar</h2><button class="more" id="cSet">Ajustes</button></div>
    <div class="sub" style="margin:-6px 0 10px">${settings.autoCache ? `Lo que escuchás se guarda solo y suena sin conexión. ${list.length} temas · ${mb(cacheSize())} de ${settings.cacheMB >= 1000 ? settings.cacheMB / 1000 + ' GB' : settings.cacheMB + ' MB'}. Los más viejos se borran solos.` : 'Desactivado. Activalo en Ajustes para que lo que escuchás quede guardado sin descargarlo.'}</div>
    ${list.length ? `<div class="list" id="cl">${list.map((t, i) => rowHTML(t, i)).join('')}</div>` : settings.autoCache ? '<div class="sub" style="margin-bottom:10px">Escuchá cualquier tema unos segundos y aparece acá.</div>' : ''}`);
  $('#cSet').onclick = settingsSheet;
  if (list.length) bindTrackList($('#cl'), list, 'Guardado al escuchar');
}
function settingsSheet() {
  const opt = (m, label, on) => `<button class="menu-item" data-m="${m}">${label}${on ? '<span class="r">✓</span>' : ''}</button>`;
  openSheet(`<div class="sheet-title"><h3>Ajustes</h3></div>
    <div class="kicker" style="margin-top:4px">Guardar lo que escucho</div>
    ${opt('auto', `${ICON.bolt}Guardar automáticamente al escuchar`, settings.autoCache)}
    ${opt('wifi', `${I('M1 9l2 2a12.7 12.7 0 0 1 18 0l2-2A15.5 15.5 0 0 0 1 9zm8 8l3 3 3-3a4.2 4.2 0 0 0-6 0zm-4-4l2 2a7 7 0 0 1 10 0l2-2a9.9 9.9 0 0 0-14 0z')}Solo con Wi-Fi`, settings.wifiOnly)}
    <div class="kicker">Espacio máximo</div>
    ${[250, 500, 1000, 2000].map(v => opt('mb' + v, `${ICON.dl}${v >= 1000 ? v / 1000 + ' GB' : v + ' MB'}`, settings.cacheMB === v)).join('')}
    <button class="menu-item danger" data-m="clear">${ICON.trash}Borrar lo guardado automáticamente (${mb(cacheSize())})</button>
    <div class="kicker">App</div>
    ${canInstall() ? `<button class="menu-item" data-m="install">${ICON.phone}Instalar en el celular</button>` : ''}
    <button class="menu-item" data-m="update">${I('M21 10.1h-6.8l2.7-2.8a7 7 0 0 0-9.8 0 6.8 6.8 0 0 0 0 9.7 7 7 0 0 0 9.8 0c.9-.9 1.4-1.9 1.9-3.1h2c-.4 1.6-1.2 3.1-2.5 4.5a9 9 0 0 1-12.6 0 8.7 8.7 0 0 1 0-12.5 9 9 0 0 1 12.6 0L21 3v7.1z')}Buscar actualizaciones<span class="r sub">${APP.version ? 'v' + esc(APP.version) : ''}</span></button>
    <p class="help">Lo guardado automáticamente se borra solo cuando se llena el espacio (primero lo que hace más tiempo no escuchás). Lo que descargás con ⬇ no se borra nunca.</p>`, m => {
    if (m === 'install') { setTimeout(installApp, 280); return; }
    if (m === 'update') { checkUpdates(true); return; }
    if (m === 'auto') settings.autoCache = !settings.autoCache;
    if (m === 'wifi') settings.wifiOnly = !settings.wifiOnly;
    if (m.startsWith('mb')) { settings.cacheMB = +m.slice(2); trimCache(); }
    saveSettings();
    if (m === 'clear') { clearCache().then(() => { toast('Listo, se liberó el espacio'); if (tab === 'downloads' && !viewStack.length) renderDownloads(); }); return; }
    if (tab === 'downloads' && !viewStack.length) setTimeout(renderDownloads, 0);
    toast('Ajustes guardados');
  });
}

function renderLibrary() {
  ++renderTk;
  view.innerHTML = `
    <div class="chips"><button class="chip active">Playlists</button></div>
    <div class="list" id="lib">
      <button class="row" data-a="new"><div class="art pl-art" style="background:#2a2a2a">${ICON.plAdd}</div><div class="info"><div class="t">Nueva playlist</div></div></button>
      <button class="row" data-a="import"><div class="art pl-art" style="background:#2a2a2a">${ICON.importIc}</div><div class="info"><div class="t">Importar playlist</div><div class="a">Desde Spotify, YouTube Music o una lista de temas</div></div></button>
      <button class="row" data-a="likes"><div class="art pl-art" style="background:linear-gradient(135deg,#7c3aed,#db2777)">${ICON.like}</div><div class="info"><div class="t">Temas que te gustan</div><div class="a">${S.likes.length} temas</div></div></button>
      <button class="row" data-a="dl"><div class="art pl-art" style="background:linear-gradient(135deg,#0e7490,#16a34a)">${ICON.dl}</div><div class="info"><div class="t">Descargados</div><div class="a">${[...DL.values()].filter(t => !t.alias).length} temas</div></div></button>
      <button class="row" data-a="hist"><div class="art pl-art" style="background:#2a2a2a">${ICON.history}</div><div class="info"><div class="t">Historial</div><div class="a">${S.history.length} temas</div></div></button>
      ${S.playlists.map(p => `<button class="row" data-pl="${p.id}">${plCover(p) ? img(plCover(p)) : plArt()}<div class="info"><div class="t">${esc(p.name)}</div><div class="a">Playlist • ${p.items.length} temas${p.source ? ' • ' + esc(p.source) : ''}</div></div></button>`).join('')}
    </div>`;
  $('#lib').onclick = e => {
    const r = e.target.closest('.row'); if (!r) return;
    const a = r.dataset.a;
    if (r.dataset.pl) return openSub(() => renderPlaylist(r.dataset.pl));
    if (a === 'new') return newPlaylistSheet();
    if (a === 'import') return importSheet();
    if (a === 'likes') return openSub(() => renderVirtual('Temas que te gustan', () => S.likes, 'likes'));
    if (a === 'hist') return openSub(() => renderVirtual('Historial', () => S.history, 'history'));
    if (a === 'dl') return showTab('downloads');
  };
}
function renderVirtual(title, getList, key) {
  ++renderTk;
  const list = getList();
  view.innerHTML = backbar(title) + (list.length ? `<div class="btn-row" style="margin:6px 0 10px"><button class="btn" id="vPlay">${ICON.play}Reproducir</button><button class="btn ghost" id="vDl">${ICON.dl}Descargar todo</button>${key === 'history' ? `<button class="btn ghost" id="vClr">Borrar</button>` : ''}</div><div class="list" id="vl">${list.map((t, i) => rowHTML(t, i)).join('')}</div>`
    : emptyHTML(key === 'likes' ? ICON.like : ICON.history, key === 'likes' ? 'Los temas que marques con <b>Me gusta</b> aparecen acá.' : 'Todavía no escuchaste nada.'));
  if (!list.length) return;
  bindTrackList($('#vl'), list, title);
  $('#vPlay').onclick = () => playList(list, 0, title);
  $('#vDl').onclick = () => { list.forEach(t => download(t, true)); toast('Descargando todo', { label: 'Ver', fn: () => showTab('downloads') }); };
  if ($('#vClr')) $('#vClr').onclick = () => { S.history = []; save('history'); goBack(); };
}
function renderPlaylist(id) {
  ++renderTk;
  const pl = S.playlists.find(p => p.id === id);
  if (!pl) { view.innerHTML = backbar('') + emptyHTML(ICON.playlist, 'Esta playlist ya no existe.'); return; }
  const pend = pl.items.filter(i => i.pending).length;
  const allDl = pl.items.length && pl.items.every(t => isDl(t.id));
  view.innerHTML = backbar('') + `
    <div class="hero">${plCover(pl) ? img(plCover(pl)) : plArt()}<h1>${esc(pl.name)}</h1>
      <div class="sub">Playlist • ${pl.items.length} temas${pl.source ? ' • importada de ' + esc(pl.source) : ''}</div>
      ${pend ? `<div class="sub">${pend} temas se buscan en el catálogo libre al reproducirlos o descargarlos</div>` : ''}
      <div class="btn-row">
        <button class="btn round ghost" id="pDl" aria-label="Descargar playlist">${allDl ? ICON.done : ICON.dl}</button>
        <button class="btn round play" id="pPlay" aria-label="Reproducir">${ICON.play}</button>
        <button class="btn round ghost" id="pShuf" aria-label="Aleatorio">${ICON.shuffle}</button>
        <button class="btn round ghost" id="pMore" aria-label="Más">${ICON.more}</button>
      </div></div>
    <div class="list" id="pl">${pl.items.map((t, i) => rowHTML(t, i, { sub: t => t.pending ? 'sin vincular' : '' })).join('') || emptyHTML(ICON.playlist, 'Playlist vacía.<br>Usá <b>⋮ → Guardar en playlist</b> en cualquier tema.')}</div>`;
  bindTrackList($('#pl'), pl.items, pl.name, { playlist: pl });
  $('#pPlay').onclick = () => { P.shuffle = false; playList(pl.items, 0, pl.name); };
  $('#pShuf').onclick = () => { P.shuffle = true; playList(pl.items, Math.floor(Math.random() * pl.items.length), pl.name); };
  $('#pDl').onclick = () => { const left = pl.items.filter(t => !isDl(t.id)); left.forEach(t => download(t, true)); toast(left.length ? `Descargando ${left.length} temas` : 'Ya está todo descargado', left.length ? { label: 'Ver', fn: () => showTab('downloads') } : null); };
  $('#pMore').onclick = () => openSheet(`
    <div class="sheet-title">${plCover(pl) ? img(plCover(pl)) : plArt()}<div style="min-width:0"><div class="t">${esc(pl.name)}</div><div class="sub">${pl.items.length} temas</div></div></div>
    <button class="menu-item" data-m="queue">${ICON.queue}Agregar a la cola</button>
    <button class="menu-item" data-m="rename">${ICON.edit}Cambiar nombre</button>
    <button class="menu-item danger" data-m="del">${ICON.trash}Eliminar playlist</button>`, m => {
    if (m === 'queue') { P.queue.push(...pl.items.map(slim)); if (P.index < 0) { P.index = 0; load(); } toast('Agregado a la cola'); }
    if (m === 'rename') return setTimeout(() => newPlaylistSheet(pl), 280);
    if (m === 'del') { S.playlists = S.playlists.filter(p => p.id !== pl.id); save('playlists'); toast('Playlist eliminada'); setTimeout(goBack, 280); }
  });
}
const TABS = { home: renderHome, explore: renderExplore, downloads: renderDownloads, library: renderLibrary };

/* ================= sheets / menús ================= */
let sheetHandler = null;
function openSheet(html, onPick) {
  $('#sheetBody').innerHTML = html; sheetHandler = onPick;
  $('#sheet').classList.add('open'); $('#backdrop').classList.add('open'); $('#sheet').scrollTop = 0;
  pushNav(() => closeSheet(true, true));
}
function closeSheet(silent, fromPop) {
  if (!$('#sheet').classList.contains('open')) return;
  $('#sheet').classList.remove('open'); $('#backdrop').classList.remove('open');
  if (!fromPop && !silent) goBack();
}
$('#backdrop').onclick = () => goBack();
$('#sheet').addEventListener('click', e => {
  const b = e.target.closest('[data-m]'); if (!b || !sheetHandler) return;
  const h = sheetHandler, m = b.dataset.m;
  const keep = h(m, b);
  if (keep !== true) goBack();
});
// arrastrar el sheet hacia abajo para cerrar
dragToClose($('#sheet'), () => goBack(), el => el.scrollTop <= 0);

function trackMenu(t, ctx = {}) {
  const liked = S.likes.some(l => l.id === t.id), dl = isDl(t.id);
  openSheet(`
    <div class="sheet-title">${img(t.cover)}<div style="min-width:0"><div class="t">${esc(t.title)}</div><div class="sub">${esc(t.artist)}</div></div></div>
    <button class="menu-item" data-m="next">${ICON.next}Reproducir a continuación</button>
    <button class="menu-item" data-m="queue">${ICON.queue}Agregar a la cola</button>
    <button class="menu-item" data-m="pl">${ICON.plAdd}Guardar en playlist</button>
    ${ctx.playlist ? `<button class="menu-item" data-m="rmpl">${ICON.close}Quitar de esta playlist</button>` : ''}
    <button class="menu-item" data-m="like">${liked ? ICON.like : ICON.likeOff}${liked ? 'Quitar de Me gusta' : 'Me gusta'}</button>
    ${dl ? `<button class="menu-item" data-m="phone">${ICON.phone}Guardar archivo en el celular</button><button class="menu-item danger" data-m="rmdl">${ICON.trash}Eliminar descarga</button>`
      : (t.url || t.pending ? `<button class="menu-item" data-m="dl">${ICON.dl}Descargar</button>` : '')}
    <button class="menu-item" data-m="share">${I('M18 16a3 3 0 0 0-2 .8L8.9 12.7a3 3 0 0 0 0-1.4L16 7.2A3 3 0 1 0 15 5l.1.7L8 9.8a3 3 0 1 0 0 4.4l7.1 4.1-.1.7a3 3 0 1 0 3-3z')}Compartir</button>`, m => {
    if (m === 'next') { if (P.index < 0) playList([t], 0); else { P.queue.splice(P.index + 1, 0, slim(t)); toast('Se reproduce a continuación'); } }
    if (m === 'queue') { if (P.index < 0) playList([t], 0); else { P.queue.push(slim(t)); toast('Agregado a la cola'); } }
    if (m === 'pl') { setTimeout(() => playlistPicker([t]), 280); }
    if (m === 'rmpl') { ctx.playlist.items = ctx.playlist.items.filter(i => i.id !== t.id); save('playlists'); toast('Quitado de la playlist'); setTimeout(() => renderPlaylist(ctx.playlist.id), 0); }
    if (m === 'like') toggleLike(t);
    if (m === 'dl') download(t);
    if (m === 'rmdl') removeDownload(t.id).then(() => { if (tab === 'downloads' && !viewStack.length) renderDownloads(); });
    if (m === 'phone') exportToPhone(t);
    if (m === 'share') share(t);
  });
}
function collectionMenu(name, tracks, cover) {
  openSheet(`
    <div class="sheet-title">${img(cover)}<div style="min-width:0"><div class="t">${esc(name)}</div><div class="sub">${tracks.length} temas</div></div></div>
    <button class="menu-item" data-m="shuf">${ICON.shuffle}Reproducir aleatoriamente</button>
    <button class="menu-item" data-m="queue">${ICON.queue}Agregar a la cola</button>
    <button class="menu-item" data-m="pl">${ICON.plAdd}Guardar en playlist</button>`, m => {
    if (m === 'shuf') { P.shuffle = true; playList(tracks, Math.floor(Math.random() * tracks.length), name); }
    if (m === 'queue') { if (P.index < 0) playList(tracks, 0, name); else { P.queue.push(...tracks.map(slim)); toast('Agregado a la cola'); } }
    if (m === 'pl') setTimeout(() => playlistPicker(tracks, name), 280);
  });
}
function playlistPicker(tracks, suggestedName = '') {
  openSheet(`<div class="sheet-title"><h3>Guardar en playlist</h3></div>
    <button class="menu-item" data-m="new">${ICON.plAdd}Nueva playlist</button>
    ${S.playlists.map(p => `<button class="menu-item" data-m="p:${p.id}">${ICON.playlist}<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.name)}</span><span class="sub">${p.items.length}</span></button>`).join('')}`, m => {
    if (m === 'new') return setTimeout(() => newPlaylistSheet(null, tracks, suggestedName), 280);
    const pl = S.playlists.find(p => 'p:' + p.id === m); if (pl) addToPlaylist(pl, tracks);
  });
}
function newPlaylistSheet(existing = null, tracks = [], suggested = '') {
  openSheet(`<div class="sheet-title"><h3>${existing ? 'Cambiar nombre' : 'Nueva playlist'}</h3></div>
    <input class="field" id="plName" maxlength="80" placeholder="Nombre de la playlist" value="${esc(existing?.name || suggested)}">
    <div class="btn-row"><button class="btn ghost" data-m="cancel">Cancelar</button><button class="btn" data-m="ok">${existing ? 'Guardar' : 'Crear'}</button></div>`, m => {
    if (m !== 'ok') return;
    const name = $('#plName').value.trim(); if (!name) { $('#plName').focus(); return true; }
    if (existing) { existing.name = name; save('playlists'); toast('Nombre actualizado'); setTimeout(() => renderPlaylist(existing.id), 0); }
    else { const pl = createPlaylist(name, tracks); toast(`Playlist “${pl.name}” creada`); if (tab === 'library' && !viewStack.length) setTimeout(renderLibrary, 0); }
  });
  setTimeout(() => $('#plName')?.focus(), 300);
}
function importSheet() {
  openSheet(`<div class="sheet-title"><h3>Importar playlist</h3></div>
    <p class="help">Pegá la lista de temas (uno por línea, <b>Artista - Tema</b>) o subí el archivo exportado:<br>
    • <b>Spotify:</b> exportá la playlist en CSV con <b>Exportify</b> (exportify.net).<br>
    • <b>YouTube Music:</b> Google Takeout → YouTube → “música” en CSV, o copiá los nombres de los temas.<br>
    Los temas se buscan en el catálogo libre (y en tus descargas). Los de sellos comerciales probablemente no estén.</p>
    <input class="field" id="impName" maxlength="80" placeholder="Nombre de la playlist" style="margin-bottom:10px">
    <textarea class="field" id="impText" placeholder="Artista - Tema&#10;Artista - Tema&#10;…"></textarea>
    <div class="btn-row" style="justify-content:space-between"><button class="btn ghost" data-m="file">${ICON.upload}Subir CSV</button><button class="btn" data-m="go">Importar</button></div>`, m => {
    if (m === 'file') { $('#importInput').click(); return true; }
    if (m === 'go') return doImport($('#impText').value, $('#impName').value, 'lista pegada');
  });
}
$('#importInput').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const text = await f.text();
  const src = /track uri|spotify/i.test(text.slice(0, 400)) ? 'Spotify' : /song title|album title|video id/i.test(text.slice(0, 400)) ? 'YouTube Music' : 'archivo';
  const nameInput = $('#impName');
  doImport(text, nameInput?.value || f.name.replace(/\.[^.]+$/, '').replace(/_/g, ' '), src, true);
});
function doImport(text, name, source, fromFile) {
  let entries;
  try { entries = parseImport(text || ''); }
  catch (e) {
    toast(e.message === 'takeout-ids' ? 'Ese CSV solo trae IDs de video. Usá el CSV de “música” de Takeout o pegá los nombres.' : 'No reconozco ese formato de archivo');
    return true;
  }
  if (!entries.length) { toast('No encontré temas para importar'); return true; }
  const pl = importItems(name || 'Playlist importada', entries, source);
  if (fromFile && $('#sheet').classList.contains('open')) goBack();
  toast(`Importados ${pl.items.length} temas`);
  setTimeout(() => { if (tab !== 'library') showTab('library'); openSub(() => renderPlaylist(pl.id)); }, 300);
}

function toggleLike(t) {
  const has = S.likes.some(l => l.id === t.id);
  S.likes = has ? S.likes.filter(l => l.id !== t.id) : [slim(t), ...S.likes];
  save('likes'); updatePlayer(); toast(has ? 'Quitado de Me gusta' : 'Agregado a Me gusta');
}
async function share(t) {
  const text = `${t.title} — ${t.artist}`;
  try {
    if (navigator.share) await navigator.share({ title: text, text, url: t.url || location.href });
    else { await navigator.clipboard.writeText(`${text} ${t.url || ''}`); toast('Link copiado'); }
  } catch {}
}

/* ================= reproductor completo ================= */
function openPlayer() {
  if ($('#player').classList.contains('open')) return;
  $('#player').classList.add('open'); $('#player').setAttribute('aria-hidden', 'false'); document.body.classList.add('lock');
  updatePlayer(); audio.dispatchEvent(new Event('timeupdate'));
  pushNav(() => closePlayer(true, true));
}
function closePlayer(silent, fromPop) {
  if (!$('#player').classList.contains('open')) return;
  $('#player').classList.remove('open'); $('#player').setAttribute('aria-hidden', 'true'); document.body.classList.remove('lock');
  if (!fromPop && !silent) goBack();
}
function queueSheet() {
  const q = P.queue;
  openSheet(`<div class="sheet-title"><h3>A continuación</h3><span class="sub" style="margin-left:auto">${q.length} temas</span></div>
    <div class="list" id="ql">${q.map((t, i) => rowHTML(t, i, { noDl: true })).join('')}</div>`, () => {});
  const el = $('#ql');
  el.addEventListener('click', e => {
    const row = e.target.closest('.row'); if (!row) return;
    const i = +row.dataset.i;
    if (e.target.closest('[data-act="more"]')) { P.queue.splice(i, 1); if (i < P.index) P.index--; else if (i === P.index) load(); row.remove(); el.querySelectorAll('.row').forEach((r, k) => r.dataset.i = k); return; }
    P.index = i; load(); markPlayingRows();
  });
  el.querySelectorAll('[data-act="more"]').forEach(b => { b.innerHTML = ICON.close; b.setAttribute('aria-label', 'Quitar de la cola'); });
  el.querySelector('.playing')?.scrollIntoView({ block: 'center' });
}

$('#mini').addEventListener('click', e => { if (!e.target.closest('button')) openPlayer(); });
$('#miniPlay').onclick = toggle;
$('#miniNext').onclick = () => next();
$('#closePlayer').onclick = () => goBack();
$('#playBtn').onclick = toggle;
$('#nextBtn').onclick = () => next();
$('#prevBtn').onclick = prev;
$('#shuffleBtn').onclick = () => { P.shuffle = !P.shuffle; if (P.shuffle) shuffleRest(); updatePlayer(); toast(P.shuffle ? 'Aleatorio activado' : 'Aleatorio desactivado'); };
$('#repeatBtn').onclick = () => { P.repeat = (P.repeat + 1) % 3; updatePlayer(); toast(['Repetir desactivado', 'Repetir todo', 'Repetir este tema'][P.repeat]); };
$('#likeBtn').onclick = () => cur() && toggleLike(cur());
$('#dlBtn').onclick = () => { const t = cur(); if (!t) return; if (isDl(t.id)) toast('Ya está en Descargados'); else if (DLQ.progress.has(t.id)) toast('Descargando…'); else download(t); };
$('#saveBtn').onclick = () => cur() && playlistPicker([cur()]);
$('#shareBtn').onclick = () => cur() && share(cur());
$('#pMenuBtn').onclick = () => cur() && trackMenu(cur());
$('#queueBtn').onclick = queueSheet;
$('#sleepBtn').onclick = () => openSheet(`<div class="sheet-title"><h3>Temporizador de apagado</h3></div>
  ${[5, 15, 30, 45, 60].map(m => `<button class="menu-item" data-m="${m}">${ICON.moon}${m} minutos${P.sleep === m ? '<span class="r">✓</span>' : ''}</button>`).join('')}
  <button class="menu-item" data-m="end">${ICON.moon}Al terminar el tema${P.sleep === 'end' ? '<span class="r">✓</span>' : ''}</button>
  ${P.sleep != null ? `<button class="menu-item danger" data-m="off">${ICON.close}Desactivar</button>` : ''}`, m => {
  setSleep(m === 'off' ? null : m === 'end' ? 'end' : +m);
  if (m !== 'off') toast('Temporizador activado');
});

/* gestos */
function dragToClose(el, onClose, canStart = () => true) {
  let y0 = null, dy = 0;
  el.addEventListener('touchstart', e => { if (e.target.closest('input,textarea,.actions,.qp,.shelf-row') || !canStart(el)) return; y0 = e.touches[0].clientY; dy = 0; }, { passive: true });
  el.addEventListener('touchmove', e => { if (y0 == null) return; dy = e.touches[0].clientY - y0; if (dy > 0) { el.style.transition = 'none'; el.style.transform = `translate3d(0,${dy}px,0)`; } }, { passive: true });
  el.addEventListener('touchend', () => { if (y0 == null) return; el.style.transition = ''; el.style.transform = ''; if (dy > 110) onClose(); y0 = null; });
}
dragToClose($('#player'), () => goBack());
// deslizar el mini reproductor hacia arriba para abrir, a los costados para cambiar de tema
(() => {
  let x0, y0;
  $('#mini').addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  $('#mini').addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (dy < -40 && Math.abs(dy) > Math.abs(dx)) openPlayer();
    else if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) dx < 0 ? next() : prev();
  });
})();

/* ================= instalar y actualizar ================= */
const APP = { version: '', reg: null, waiting: null, installEvt: null };
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const canInstall = () => !isStandalone() && (APP.installEvt || isIOS());

addEventListener('beforeinstallprompt', e => { e.preventDefault(); APP.installEvt = e; paintInstall(); });
addEventListener('appinstalled', () => { APP.installEvt = null; paintInstall(); toast('¡Sonora quedó instalada! Buscala entre tus apps'); });

function paintInstall() {
  $('#installBtn').classList.toggle('hidden', !canInstall());
  const card = $('#installCard');
  if (card) card.classList.toggle('hidden', !canInstall() || store.get('sonora.hideInstall', false));
}
async function installApp() {
  if (APP.installEvt) {
    APP.installEvt.prompt();
    const { outcome } = await APP.installEvt.userChoice.catch(() => ({}));
    if (outcome === 'accepted') APP.installEvt = null;
    paintInstall(); return;
  }
  openSheet(`<div class="sheet-title"><img class="art" src="icon-192.png" alt=""><div><h3>Instalar Sonora</h3><div class="sub">Queda como una app más en tu celular</div></div></div>
    ${isIOS() ? `<ol class="steps">
      <li>Abrí esta página en <b>Safari</b>.</li>
      <li>Tocá el botón <b>Compartir</b> <span class="kbd">⬆︎</span> (abajo en el iPhone, arriba en el iPad).</li>
      <li>Elegí <b>Agregar a inicio</b> y después <b>Agregar</b>.</li></ol>`
    : `<ol class="steps">
      <li>Abrí esta página en <b>Chrome</b>.</li>
      <li>Tocá el menú <span class="kbd">⋮</span> arriba a la derecha.</li>
      <li>Elegí <b>Instalar app</b> o <b>Agregar a la pantalla principal</b>.</li></ol>`}
    <div class="btn-row"><button class="btn" data-m="ok">Entendido</button></div>`, () => {});
}

function showUpdateBar() {
  $('#updateBar').classList.remove('hidden');
}
function watchWorker(w) {
  w.addEventListener('statechange', () => {
    if (w.state === 'installed' && navigator.serviceWorker.controller) { APP.waiting = w; showUpdateBar(); }
  });
}
async function checkUpdates(manual = false) {
  if (!APP.reg) { if (manual) toast('Las actualizaciones funcionan con la app publicada (https)'); return; }
  try { await APP.reg.update(); } catch { if (manual) toast('No se pudo buscar: revisá tu conexión'); return; }
  if (APP.reg.waiting && navigator.serviceWorker.controller) { APP.waiting = APP.reg.waiting; showUpdateBar(); if (manual) toast('¡Hay una versión nueva!'); }
  else if (manual) setTimeout(() => { if (!APP.waiting) toast(`Tenés la última versión${APP.version ? ' (' + APP.version + ')' : ''}`); }, 1500);
}
function applyUpdate() {
  if (cur()) store.set('sonora.resume', { q: P.queue.slice(0, 200), i: P.index, t: audio.currentTime, s: P.source });
  $('#updateBar').innerHTML = '<span>Actualizando…</span>';
  if (APP.waiting) APP.waiting.postMessage('skipWaiting'); else location.reload();
}
if ('serviceWorker' in navigator) {
  const hadController = !!navigator.serviceWorker.controller; let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && !reloaded) { reloaded = true; location.reload(); } });
  navigator.serviceWorker.addEventListener('message', e => { if (e.data?.type === 'version') APP.version = e.data.version; });
  addEventListener('load', async () => {
    try {
      APP.reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
      (APP.reg.active || APP.reg.installing || APP.reg.waiting)?.postMessage('version');
      if (APP.reg.waiting && hadController) { APP.waiting = APP.reg.waiting; showUpdateBar(); }
      if (APP.reg.installing) watchWorker(APP.reg.installing);
      APP.reg.addEventListener('updatefound', () => watchWorker(APP.reg.installing));
      setInterval(() => checkUpdates(), 30 * 60e3);
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkUpdates(); });
    } catch {}
  });
}
$('#updateBtn').onclick = applyUpdate;
$('#installBtn').onclick = installApp;

/* ================= global ================= */
document.querySelector('.bottomnav').onclick = e => { const b = e.target.closest('button'); if (b) showTab(b.dataset.tab); };
$('#settingsBtn').onclick = settingsSheet;
$('#searchBtn').onclick = () => { showTab('explore'); setTimeout(() => $('#q')?.focus(), 60); };
let scT; addEventListener('scroll', () => { if (scT) return; scT = requestAnimationFrame(() => { $('#topbar').classList.toggle('scrolled', scrollY > 4); scT = 0; }); }, { passive: true });
function netStatus() { $('#offlinePill').classList.toggle('hidden', navigator.onLine); }
addEventListener('online', () => { netStatus(); toast('Conexión restablecida'); });
addEventListener('offline', () => { netStatus(); toast('Sin conexión: solo suenan tus descargas'); });
document.addEventListener('keydown', e => {
  if (e.target.matches('input,textarea')) return;
  if (e.code === 'Space') { e.preventDefault(); toggle(); }
  if (e.code === 'ArrowRight' && e.shiftKey) next();
  if (e.code === 'ArrowLeft' && e.shiftKey) prev();
});
// guardar dónde quedaste para retomar
addEventListener('pagehide', () => { if (cur()) store.set('sonora.resume', { q: P.queue.slice(0, 200), i: P.index, t: audio.currentTime, s: P.source }); });


(async () => {
  netStatus();
  await Promise.all([loadDownloads(), loadCache()]);
  const r = store.get('sonora.resume', null);
  if (r?.q?.length) {
    P.queue = r.q; P.index = Math.min(r.i, r.q.length - 1); P.source = r.s || '';
    await load(false);
    audio.addEventListener('loadedmetadata', () => { if (r.t) audio.currentTime = r.t; }, { once: true });
    P.loading = false; updatePlayer();
  }
  renderHome();
})();
