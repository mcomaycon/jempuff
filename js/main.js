// ---------- inicialização ----------
estado = carregar() || { ovo: true, ultimo: Date.now(), dificuldade: 'normal' };
if (!DIFICULDADES[estado.dificuldade]) estado.dificuldade = 'normal';
avancar();
render();
setInterval(() => { avancar(); render(); }, 1000);
setInterval(salvar, 10000);
document.addEventListener('visibilitychange', () => { if (document.hidden) { avancar(); salvar(); } });
window.addEventListener('pagehide', () => { avancar(); salvar(); });
