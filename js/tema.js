// ---------- tema claro e escuro ----------
// Segue o sistema até a pessoa escolher; a escolha fica salva no navegador.
const CHAVE_TEMA = 'JeMPuff.tema';

function marcarTema(tema) {
  document.querySelectorAll('[data-tema]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tema === tema)));
}

function aplicarTema(tema) {
  document.documentElement.dataset.theme = tema;
  try { localStorage.setItem(CHAVE_TEMA, tema); } catch (e) {}
  marcarTema(tema);
}

function temaAtual() {
  if (document.documentElement.dataset.theme) return document.documentElement.dataset.theme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

document.querySelectorAll('[data-tema]').forEach(b => b.addEventListener('click', () => aplicarTema(b.dataset.tema)));
marcarTema(temaAtual());
