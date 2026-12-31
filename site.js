'use strict';

const root = document.documentElement;
const byId = (id) => document.getElementById(id);
const isPortuguese = () => root.lang === 'pt-BR';

// ------------------------------------------------------------------ language
const TITLES = { 'pt-BR': 'RAW – Conquiste o mundo', en: 'RAW – Conquer the World' };
const VIDEOS = { 'pt-BR': 'Tp6ihrubgrQ', en: 'FDnzbqS_h5c' };
const languageButtons = document.querySelectorAll('[data-idioma]');

function applyLanguage(language) {
  root.lang = language;
  document.title = TITLES[language];
  languageButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.idioma === language)));
  if (document.querySelector('.quadro iframe')) playVideo();
  showStats();
}

languageButtons.forEach((button) => button.addEventListener('click', () => {
  if (button.dataset.idioma === root.lang) return;
  try { localStorage.setItem('raw-idioma', button.dataset.idioma); } catch (error) { /* private browsing */ }
  applyLanguage(button.dataset.idioma);
}));

// ------------------------------------------------------------------ video
// YouTube only loads after the click: the page opens faster and visitors aren't tracked for nothing.
function playVideo() {
  const frame = document.createElement('iframe');
  frame.src = 'https://www.youtube-nocookie.com/embed/' + VIDEOS[root.lang] + '?autoplay=1&rel=0';
  frame.title = TITLES[root.lang];
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  document.querySelector('.quadro').replaceChildren(frame);
}
byId('tocar').addEventListener('click', playVideo);

// ------------------------------------------------------------------ online now
const STATS_URL = document.body.dataset.statsUrl;
const REFRESH_MS = 30000;
let stats = null;
let statsFailed = false;

function showStats() {
  if (!STATS_URL) return;
  if (stats) {
    const number = new Intl.NumberFormat(root.lang);
    byId('n-partidas').textContent = number.format(stats.matchesPlayed);
    byId('n-ativas').textContent = number.format(stats.activeRooms);
    byId('n-livres').textContent = number.format(stats.freeRooms);
    const [year, month, day] = stats.countingSince.split('-').map(Number);
    const since = new Date(year, month - 1, day).toLocaleDateString(root.lang, { day: 'numeric', month: 'long', year: 'numeric' });
    byId('desde').textContent = (isPortuguese() ? 'desde ' : 'since ') + since;
    byId('fichas').replaceChildren(...Array.from({ length: stats.maxRooms }, (_, index) => {
      const piece = document.createElement('i');
      if (index < stats.activeRooms) piece.className = 'ocupada';
      return piece;
    }));
  }
  let notice = '';
  if (statsFailed) {
    notice = isPortuguese()
      ? 'Não foi possível consultar o servidor agora. Tentando de novo…'
      : 'The server could not be reached just now. Trying again…';
  }
  if (byId('placar-aviso').textContent !== notice) byId('placar-aviso').textContent = notice;
}

async function refreshStats() {
  if (document.hidden) return;
  try {
    const response = await fetch(STATS_URL, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    stats = await response.json();
    statsFailed = false;
  } catch (error) {
    statsFailed = true;
  }
  showStats();
}

applyLanguage(root.lang);
if (STATS_URL) {
  byId('placar').hidden = false;
  refreshStats();
  setInterval(refreshStats, REFRESH_MS);
  document.addEventListener('visibilitychange', refreshStats);
}
