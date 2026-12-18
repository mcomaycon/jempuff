// ---------- inicialização ----------
estado = carregar() || { ovo: true, ultimo: Date.now(), dificuldade: 'normal' };
if (!DIFICULDADES[estado.dificuldade]) estado.dificuldade = 'normal';
if (!estado.colecao) estado.colecao = [];
if (!estado.stats) estado.stats = { refeicoes: 0, brincadeiras: 0, limpezas: 0 };
avancar();
render();
setInterval(() => { avancar(); render(); }, 1000);
setInterval(salvar, 10000);
document.addEventListener('visibilitychange', () => { if (document.hidden) { avancar(); salvar(); } });
window.addEventListener('pagehide', () => { avancar(); salvar(); });
