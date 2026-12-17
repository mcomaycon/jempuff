// ---------- minijogos: escolha, janela e eventos ----------
// Fluxo: tocar em Brincar abre a escolha do jogo. Só a vitória executa a ação de brincar.
let minigameAtivo = null; // 'memoria' | 'caca' | null

function abrirBrincar() {
  memoria = null;
  caca = null;
  minigameAtivo = null;
  $('minigame-fundo').hidden = false;
  desenharEscolhaMinigame();
}

function desenharEscolhaMinigame() {
  const dif = estado.dificuldade || 'normal';
  const mem = NIVEIS_MEMORIA[NIVEL_POR_DIFICULDADE[dif]];
  const cac = NIVEIS_CACA[dif];
  $('minigame-corpo').innerHTML = `
    <h2 id="minigame-titulo">Brincar com ele</h2>
    <p class="descricao">Escolha um jogo. Só a vitória executa a ação de brincar.</p>
    <div class="niveis">
      <button class="nivel" data-minigame="memoria"><strong>Memória · ${mem.nome}</strong><span>${mem.regra}</span></button>
      <button class="nivel" data-minigame="caca"><strong>Batalha naval · ${cac.nome}</strong><span>${cac.regra}</span></button>
    </div>
    <button class="secundario" data-acao="fechar">Agora não</button>`;
}

function fecharMinigame() {
  $('minigame-fundo').hidden = true;
  memoria = null;
  caca = null;
  minigameAtivo = null;
}

function tentarNovamente() {
  if (minigameAtivo === 'caca') iniciarCaca(caca.dif);
  else iniciarMemoria(memoria.nivel);
}

$('minigame-corpo').addEventListener('click', ev => {
  const alvo = ev.target;
  const carta = alvo.closest('[data-carta]');
  if (carta) { virarCarta(Number(carta.dataset.carta)); return; }
  const celula = alvo.closest('.celula');
  if (celula) { atirarCaca(Number(celula.dataset.y), Number(celula.dataset.x)); return; }
  const jogo = alvo.closest('[data-minigame]');
  if (jogo) {
    const dif = estado.dificuldade || 'normal';
    if (jogo.dataset.minigame === 'caca') iniciarCaca(dif);
    else iniciarMemoria(NIVEL_POR_DIFICULDADE[dif]);
    return;
  }
  const botao = alvo.closest('[data-acao]');
  if (!botao) return;
  switch (botao.dataset.acao) {
    case 'fechar': case 'sair': fecharMinigame(); break;
    case 'continuar': fecharMinigame(); acao('brincar'); break;
    case 'tentar': tentarNovamente(); break;
  }
});

document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && !$('minigame-fundo').hidden) fecharMinigame();
});
