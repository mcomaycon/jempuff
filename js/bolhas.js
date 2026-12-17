// ---------- lavagem de bolhas (ação limpar) ----------
// Sem escolha de jogo: tocar em Limpar começa direto. A dificuldade muda a velocidade.
const NIVEIS_BOLHAS = {
  facil:   { nome: 'Fácil',   total: 20, intervalo: 1000, velocidade: [40, 60],   raio: [26, 34], regra: '20 bolhas · sobem devagar' },
  normal:  { nome: 'Normal',  total: 30, intervalo: 700,  velocidade: [70, 100],  raio: [22, 30], regra: '30 bolhas · velocidade média' },
  dificil: { nome: 'Difícil', total: 45, intervalo: 450,  velocidade: [120, 170], raio: [18, 25], regra: '45 bolhas · sobem rápido' }
};
const ALTURA_TANQUE = 320; // px, igual ao CSS de .tanque
const LIMIARES_BOLHAS = { ouro: 0.9, prata: 0.7, bronze: 0.4 };
const TEXTOS_BOLHAS = {
  ouro: 'Ele ficou brilhando de limpo.',
  prata: 'Quase tudo limpo, ficou ótimo.',
  bronze: 'Limpou boa parte da sujeira.',
  falha: 'Ele tentou, e isso já conta.'
};

let bolhas = null; // partida atual

function abrirLimpar() {
  $('minigame-fundo').hidden = false;
  iniciarBolhas(estado.dificuldade || 'normal');
}

function iniciarBolhas(dif) {
  const chave = NIVEIS_BOLHAS[dif] ? dif : 'normal';
  const cfg = NIVEIS_BOLHAS[chave];
  if (bolhas) cancelAnimationFrame(bolhas.id);
  bolhas = { dif: chave, cfg, ativas: [], spawned: 0, estouradas: 0, escapadas: 0,
             tempoSpawn: cfg.intervalo, seq: 0, ultimo: null, id: 0, fim: false, faixa: null, acaoFinal: 'limpar' };
  minigameAtivo = 'bolhas';
  desenharBolhas();
  bolhas.id = requestAnimationFrame(loopBolhas);
}

function pararBolhas() {
  if (bolhas) cancelAnimationFrame(bolhas.id);
  bolhas = null;
}

function spawnBolha() {
  const b = bolhas;
  const r = b.cfg.raio[0] + Math.random() * (b.cfg.raio[1] - b.cfg.raio[0]);
  const v = b.cfg.velocidade[0] + Math.random() * (b.cfg.velocidade[1] - b.cfg.velocidade[0]);
  const x = 8 + Math.random() * 84;
  const id = ++b.seq;
  const el = document.createElement('div');
  el.className = 'bolha';
  el.dataset.id = id;
  el.style.left = x + '%';
  el.style.width = el.style.height = (2 * r) + 'px';
  el.style.marginLeft = -r + 'px';
  el.style.bottom = '0px';
  const tanque = $('minigame-corpo').querySelector('.tanque');
  if (tanque) tanque.appendChild(el);
  b.ativas.push({ id, r, v, y: 0, el });
  b.spawned++;
}

// Avança a simulação em dt segundos: cria, move e remove bolhas que escaparam.
function tickBolhas(dt) {
  const b = bolhas;
  if (!b || b.fim) return;
  b.tempoSpawn += dt * 1000;
  while (b.spawned < b.cfg.total && b.tempoSpawn >= b.cfg.intervalo) {
    b.tempoSpawn -= b.cfg.intervalo;
    spawnBolha();
  }
  b.ativas.forEach(o => { o.y += o.v * dt; o.el.style.bottom = o.y + 'px'; });
  const escapam = b.ativas.filter(o => o.y > ALTURA_TANQUE);
  escapam.forEach(o => o.el.remove());
  b.escapadas += escapam.length;
  if (escapam.length) tocar('escapa');
  b.ativas = b.ativas.filter(o => !escapam.includes(o));
  atualizarPlacarBolhas();
  if (b.spawned >= b.cfg.total && b.ativas.length === 0) encerrarBolhas();
}

function loopBolhas(t) {
  const b = bolhas;
  if (!b || b.fim) return;
  if (b.ultimo === null) b.ultimo = t;
  const dt = Math.min((t - b.ultimo) / 1000, 0.05);
  b.ultimo = t;
  tickBolhas(dt);
  if (bolhas === b && !b.fim) b.id = requestAnimationFrame(loopBolhas);
}

function estourarBolha(id) {
  const b = bolhas;
  if (!b || b.fim) return;
  const o = b.ativas.find(x => x.id === id);
  if (!o) return;
  b.ativas = b.ativas.filter(x => x !== o);
  b.estouradas++;
  tocarPop();
  o.el.classList.add('estourada');
  setTimeout(() => o.el.remove(), 250);
  atualizarPlacarBolhas();
  if (b.spawned >= b.cfg.total && b.ativas.length === 0) encerrarBolhas();
}

function faixaBolhas(b) {
  const r = b.estouradas / b.cfg.total;
  if (r >= LIMIARES_BOLHAS.ouro) return 'ouro';
  if (r >= LIMIARES_BOLHAS.prata) return 'prata';
  if (r >= LIMIARES_BOLHAS.bronze) return 'bronze';
  return 'falha';
}

function encerrarBolhas() {
  const b = bolhas;
  b.fim = true;
  b.faixa = faixaBolhas(b);
  tocarFaixa(b.faixa);
  cancelAnimationFrame(b.id);
  setTimeout(() => { if (bolhas === b) desenharBolhas(); }, 700);
}

function atualizarPlacarBolhas() {
  const p = $('minigame-corpo').querySelector('.placar');
  if (!p || !bolhas) return;
  p.innerHTML = `<span>Estouradas: ${bolhas.estouradas} / ${bolhas.cfg.total}</span><span>Escapadas: ${bolhas.escapadas}</span>`;
}

function desenharBolhas() {
  const b = bolhas;
  if (!b) return;
  const corpo = $('minigame-corpo');
  if (b.fim) {
    const f = FAIXAS[b.faixa];
    corpo.innerHTML = `<h2 id="minigame-titulo">${f.titulo}</h2>
      <p class="descricao">Faixa ${f.nome}: ${TEXTOS_BOLHAS[b.faixa]}</p>
      <button data-acao="continuar">Continuar</button>
      <button class="secundario" data-acao="tentar">Jogar de novo</button>`;
    return;
  }
  corpo.innerHTML = `
    <h2 id="minigame-titulo">Lavagem de bolhas · ${b.cfg.nome}</h2>
    <p class="descricao">${b.cfg.regra}. Estoure as bolhas antes que escapem.</p>
    <div class="placar"></div>
    <div class="tanque" aria-label="Tanque de bolhas"></div>
    <button class="secundario" data-acao="sair">Sair sem limpar</button>`;
  atualizarPlacarBolhas();
}
