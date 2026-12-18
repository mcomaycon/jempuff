// ---------- tema claro e escuro ----------
// Um interruptor: escuro ou claro. Segue o sistema até a pessoa escolher; a escolha fica salva.
const CHAVE_TEMA = 'JeMPuff.tema';

function temaAtual() {
  if (document.documentElement.dataset.theme) return document.documentElement.dataset.theme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function marcarTema(tema) {
  const b = $('btn-tema');
  if (b) b.setAttribute('aria-checked', String(tema === 'dark'));
}

function aplicarTema(tema) {
  document.documentElement.dataset.theme = tema;
  try { localStorage.setItem(CHAVE_TEMA, tema); } catch (e) {}
  marcarTema(tema);
}

// A troca nasce no interruptor e se espalha pela tela (View Transitions), se o navegador permitir
// e a pessoa não tiver pedido redução de movimento.
function alternarTema() {
  const novo = temaAtual() === 'dark' ? 'light' : 'dark';
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const b = $('btn-tema');
  if (!reduzir && document.startViewTransition && b) {
    const r = b.getBoundingClientRect();
    document.documentElement.style.setProperty('--x', (r.left + r.width / 2) + 'px');
    document.documentElement.style.setProperty('--y', (r.top + r.height / 2) + 'px');
    document.startViewTransition(() => aplicarTema(novo));
  } else {
    aplicarTema(novo);
  }
}

const btnTema = $('btn-tema');
if (btnTema) btnTema.addEventListener('click', alternarTema);
marcarTema(temaAtual());
