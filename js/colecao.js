// ---------- coleção de Puffs que já cresceram ----------
// Quem chegou a adulto e partiu entra aqui, com as estatísticas da vida.
function abrirColecao() {
  $('colecao-fundo').hidden = false;
  desenharColecao();
}

function fecharColecao() {
  $('colecao-fundo').hidden = true;
}

function desenharColecao() {
  const lista = (estado.colecao || []).slice().reverse();
  const membros = lista.map(p => `<div class="membro">
      <div class="membro-figura">${criatura(p.especie, 'feliz', p.fase, true)}</div>
      <strong>${ESPECIES[p.especie].nome}</strong>
      <span>Viveu ${formatarIdade(p.idade)} · ${p.stats.refeicoes} refeições · ${p.stats.brincadeiras} brincadeiras · ${p.stats.limpezas} limpezas</span>
    </div>`).join('');
  $('colecao-corpo').innerHTML = `
    <h2 id="colecao-titulo">Coleção de Puffs</h2>
    ${lista.length
      ? `<div class="colecao-grade">${membros}</div>`
      : '<p class="descricao">Ainda não há Puffs na coleção. Eles entram aqui depois de crescer e partir.</p>'}
    <button class="secundario" data-acao="fechar-colecao">Fechar</button>`;
}

$('colecao-corpo').addEventListener('click', ev => {
  if (ev.target.closest('[data-acao="fechar-colecao"]')) fecharColecao();
});

document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && !$('colecao-fundo').hidden) fecharColecao();
});
