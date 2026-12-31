'use strict';

// Language switch shared by every page. Pages that build text in JavaScript listen for `idioma`.
const root = document.documentElement;
const byId = (id) => document.getElementById(id);
const isPortuguese = () => root.lang === 'pt-BR';
const languageButtons = document.querySelectorAll('[data-idioma]');

function applyLanguage(language) {
  root.lang = language;
  document.title = isPortuguese() ? document.body.dataset.tituloPt : document.body.dataset.tituloEn;
  languageButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.idioma === language)));
  document.dispatchEvent(new Event('idioma'));
}

languageButtons.forEach((button) => button.addEventListener('click', () => {
  if (button.dataset.idioma === root.lang) return;
  try { localStorage.setItem('raw-idioma', button.dataset.idioma); } catch (error) { /* private browsing */ }
  applyLanguage(button.dataset.idioma);
}));

// Which device this is, so each visitor sees first what serves them.
const isIphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
root.dataset.aparelho = isIphone ? 'iphone' : /Android/.test(navigator.userAgent) ? 'android' : 'computador';

applyLanguage(root.lang);
