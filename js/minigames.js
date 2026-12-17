// ---------- minijogos: escolha, janela e eventos ----------
// Brincar abre a escolha (memória ou batalha naval). Limpar abre direto a lavagem de bolhas.
// Ao final, a faixa define a intensidade da ação correspondente.
let minigameAtivo = null; // 'memoria' | 'caca' | 'bolhas' | null

function abrirBrincar() {
  pararBolhas();
  pararPescaria();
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
    <p class="descricao">Escolha um jogo. Quanto melhor a faixa, mais ele aproveita.</p>
    <div class="niveis">
      <button class="nivel" data-minigame="memoria"><strong>Memória · ${mem.nome}</strong><span>${mem.regra}</span></button>
      <button class="nivel" data-minigame="caca"><strong>Batalha naval · ${cac.nome}</strong><span>${cac.regra}</span></button>
    </div>
    <button class="secundario" data-acao="fechar">Agora não</button>`;
}

function fecharMinigame() {
  pararBolhas();
  pararPescaria();
  $('minigame-fundo').hidden = true;
  memoria = null;
  caca = null;
  minigameAtivo = null;
}

function tentarNovamente() {
  if (minigameAtivo === 'caca') iniciarCaca(caca.dif);
  else if (minigameAtivo === 'bolhas') iniciarBolhas(bolhas.dif);
  else if (minigameAtivo === 'pescaria') iniciarPescaria(pescaria.dif);
  else iniciarMemoria(memoria.nivel);
}

$('minigame-corpo').addEventListener('click', ev => {
  const alvo = ev.target;
  const carta = alvo.closest('[data-carta]');
  if (carta) { virarCarta(Number(carta.dataset.carta)); return; }
  const celula = alvo.closest('.celula');
  if (celula) { atirarCaca(Number(celula.dataset.y), Number(celula.dataset.x)); return; }
  const bolha = alvo.closest('.bolha');
  if (bolha) { estourarBolha(Number(bolha.dataset.id)); return; }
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
    case 'continuar': {
      const atual = minigameAtivo === 'caca' ? caca : minigameAtivo === 'bolhas' ? bolhas : minigameAtivo === 'pescaria' ? pescaria : memoria;
      const acaoFinal = atual.acaoFinal || 'brincar';
      const intensidade = FAIXAS[atual.faixa].intensidade;
      fecharMinigame();
      acao(acaoFinal, intensidade);
      break;
    }
    case 'tentar': tentarNovamente(); break;
    case 'espiar': espiarMemoria(); break;
    case 'dica': dicaMemoria(); break;
  }
});

document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && !$('minigame-fundo').hidden) fecharMinigame();
});
