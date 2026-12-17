// ---------- PWA ----------
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
}
if (navigator.storage && navigator.storage.persist) { navigator.storage.persist().catch(() => {}); }

const emCasa = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
const ehIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
let promptInstalacao = null;

function atualizarInstalacao() {
  const area = $('instalacao');
  if (emCasa) { area.hidden = true; return; }
  if (promptInstalacao) {
    area.hidden = false;
    area.innerHTML = '<button id="btn-instalar">Instalar como app</button>';
    $('btn-instalar').onclick = async () => {
      const evento = promptInstalacao;
      evento.prompt();
      await evento.userChoice.catch(() => {});
      promptInstalacao = null;
      atualizarInstalacao();
    };
  } else if (ehIOS) {
    area.hidden = false;
    area.innerHTML = '<p>No iPhone: toque em Compartilhar e depois em Adicionar à Tela de Início.</p>';
  } else {
    area.hidden = true;
  }
}

window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptInstalacao = e; atualizarInstalacao(); });
window.addEventListener('appinstalled', () => { promptInstalacao = null; atualizarInstalacao(); });
atualizarInstalacao();
