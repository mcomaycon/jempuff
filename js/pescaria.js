// ---------- pescaria de frutas (ação alimentar) ----------
// Sem escolha de jogo: tocar em Alimentar começa direto. A dificuldade muda a velocidade.
const NIVEIS_PESCARIA = {
  facil:   { nome: 'Fácil',   total: 20, intervalo: 1000, velocidade: [60, 90],   cesto: 30, regra: '20 frutas · caem devagar · cesto largo' },
  normal:  { nome: 'Normal',  total: 30, intervalo: 700,  velocidade: [110, 150], cesto: 24, regra: '30 frutas · queda média' },
  dificil: { nome: 'Difícil', total: 45, intervalo: 450,  velocidade: [180, 240], cesto: 18, regra: '45 frutas · caem rápido · cesto estreito' }
};
const ALTURA_PESCARIA = 340; // px, igual ao CSS de .pescaria
const ALTURA_CESTO = 44;     // px
const TAMANHO_FRUTA = 40;    // px
const LIMIARES_PESCARIA = { ouro: 0.9, prata: 0.7, bronze: 0.4 };
const TEXTOS_PESCARIA = {
  ouro: 'Cesto cheio de frutas!',
  prata: 'Quase tudo colhido, ele adorou.',
  bronze: 'Pegou um bom punhado de frutas.',
  falha: 'Ele tentou, e isso já conta.'
};
const FRUTAS_SVG = [
  '<svg viewBox="0 0 100 100"><path d="M50 90C20 95 10 60 14 45C18 28 35 22 50 30C65 22 82 28 86 45C90 60 80 95 50 90Z" fill="#e8553a"/><path d="M52 28Q58 8 74 10Q68 26 52 28Z" fill="#3b7d2e"/></svg>',
  '<svg viewBox="0 0 100 100"><circle cx="50" cy="52" r="38" fill="#f5a524"/><circle cx="40" cy="42" r="8" fill="#fff" opacity=".35"/></svg>',
  '<svg viewBox="0 0 100 100"><g fill="#8b5cf6"><circle cx="40" cy="40" r="12"/><circle cx="60" cy="40" r="12"/><circle cx="50" cy="56" r="12"/><circle cx="36" cy="66" r="12"/><circle cx="64" cy="66" r="12"/><circle cx="50" cy="78" r="11"/></g><path d="M50 30Q54 12 70 10" stroke="#3b7d2e" stroke-width="5" fill="none"/></svg>',
  '<svg viewBox="0 0 100 100"><path d="M50 92C25 78 14 52 22 36C34 22 66 22 78 36C86 52 75 78 50 92Z" fill="#ef4444"/><path d="M28 38L40 46L50 36L60 46L72 38" stroke="#3b7d2e" stroke-width="5" fill="none"/></svg>'
];

let pescaria = null; // partida atual

function abrirAlimentar() {
  $('minigame-fundo').hidden = false;
  iniciarPescaria(estado.dificuldade || 'normal');
}

function iniciarPescaria(dif) {
  const chave = NIVEIS_PESCARIA[dif] ? dif : 'normal';
  const cfg = NIVEIS_PESCARIA[chave];
  if (pescaria) cancelAnimationFrame(pescaria.id);
  pescaria = { dif: chave, cfg, ativas: [], spawned: 0, apanhadas: 0, perdidas: 0, cesto: 50,
               tempoSpawn: cfg.intervalo, seq: 0, ultimo: null, id: 0, fim: false, faixa: null,
               acaoFinal: 'alimentar', area: null, cestoEl: null };
  minigameAtivo = 'pescaria';
  desenharPescaria();
  pescaria.id = requestAnimationFrame(loopPescaria);
}

function pararPescaria() {
  if (pescaria) cancelAnimationFrame(pescaria.id);
  pescaria = null;
}

function spawnFruta() {
  const p = pescaria;
  const x = 8 + Math.random() * 84;
  const v = p.cfg.velocidade[0] + Math.random() * (p.cfg.velocidade[1] - p.cfg.velocidade[0]);
  const id = ++p.seq;
  const el = document.createElement('div');
  el.className = 'fruta';
  el.innerHTML = FRUTAS_SVG[Math.floor(Math.random() * FRUTAS_SVG.length)];
  el.style.left = x + '%';
  el.style.top = -TAMANHO_FRUTA + 'px';
  el.style.width = el.style.height = TAMANHO_FRUTA + 'px';
  el.style.marginLeft = -TAMANHO_FRUTA / 2 + 'px';
  if (p.area) p.area.appendChild(el);
  p.ativas.push({ id, x, v, y: -TAMANHO_FRUTA, tam: TAMANHO_FRUTA, el });
  p.spawned++;
}

// Move o cesto para a posição x (em % da largura), sem sair da área.
function moverCesto(x) {
  const p = pescaria;
  if (!p) return;
  const w = p.cfg.cesto;
  const anterior = p.cesto;
  p.cesto = Math.min(100 - w / 2, Math.max(w / 2, x));
  if (Math.abs(p.cesto - anterior) > 0.5) tocar('cesto');
  if (p.cestoEl) {
    p.cestoEl.style.left = (p.cesto - w / 2) + '%';
    p.cestoEl.style.width = w + '%';
  }
}

function posicionarPonteiro(ev) {
  const p = pescaria;
  if (!p || !p.area || p.fim) return;
  if (ev.pointerType === 'mouse' && ev.buttons === 0) return;
  const r = p.area.getBoundingClientRect();
  moverCesto(((ev.clientX - r.left) / r.width) * 100);
}

// Avança a simulação em dt segundos: cria, move, apanha e descarta frutas.
function tickPescaria(dt) {
  const p = pescaria;
  if (!p || p.fim) return;
  p.tempoSpawn += dt * 1000;
  while (p.spawned < p.cfg.total && p.tempoSpawn >= p.cfg.intervalo) {
    p.tempoSpawn -= p.cfg.intervalo;
    spawnFruta();
  }
  p.ativas.forEach(o => { o.y += o.v * dt; o.el.style.top = o.y + 'px'; });
  const topo = ALTURA_PESCARIA - ALTURA_CESTO - 10;
  const meia = p.cfg.cesto / 2;
  const apanhadas = p.ativas.filter(o => o.y + o.tam >= topo && o.x >= p.cesto - meia && o.x <= p.cesto + meia);
  apanhadas.forEach(o => { o.el.classList.add('pegou'); setTimeout(() => o.el.remove(), 300); });
  const perdidas = p.ativas.filter(o => !apanhadas.includes(o) && o.y > ALTURA_PESCARIA);
  perdidas.forEach(o => o.el.remove());
  if (apanhadas.length) tocar('fruta');
  if (perdidas.length) tocar('fruta_perdida');
  p.apanhadas += apanhadas.length;
  p.perdidas += perdidas.length;
  p.ativas = p.ativas.filter(o => !apanhadas.includes(o) && !perdidas.includes(o));
  atualizarPlacarPescaria();
  if (p.spawned >= p.cfg.total && p.ativas.length === 0) encerrarPescaria();
}

function loopPescaria(t) {
  const p = pescaria;
  if (!p || p.fim) return;
  if (p.ultimo === null) p.ultimo = t;
  const dt = Math.min((t - p.ultimo) / 1000, 0.05);
  p.ultimo = t;
  tickPescaria(dt);
  if (pescaria === p && !p.fim) p.id = requestAnimationFrame(loopPescaria);
}

function faixaPescaria(p) {
  const r = p.apanhadas / p.cfg.total;
  if (r >= LIMIARES_PESCARIA.ouro) return 'ouro';
  if (r >= LIMIARES_PESCARIA.prata) return 'prata';
  if (r >= LIMIARES_PESCARIA.bronze) return 'bronze';
  return 'falha';
}

function encerrarPescaria() {
  const p = pescaria;
  p.fim = true;
  p.faixa = faixaPescaria(p);
  tocarFaixa(p.faixa);
  cancelAnimationFrame(p.id);
  setTimeout(() => { if (pescaria === p) desenharPescaria(); }, 700);
}

function atualizarPlacarPescaria() {
  const el = $('minigame-corpo').querySelector('.placar');
  if (!el || !pescaria) return;
  el.innerHTML = `<span>Pegas: ${pescaria.apanhadas} / ${pescaria.cfg.total}</span><span>Perdidas: ${pescaria.perdidas}</span>`;
}

function desenharPescaria() {
  const p = pescaria;
  if (!p) return;
  const corpo = $('minigame-corpo');
  if (p.fim) {
    const f = FAIXAS[p.faixa];
    corpo.innerHTML = `<h2 id="minigame-titulo">${f.titulo}</h2>
      <p class="descricao">Faixa ${f.nome}: ${TEXTOS_PESCARIA[p.faixa]}</p>
      <button data-acao="continuar">Continuar</button>
      <button class="secundario" data-acao="tentar">Jogar de novo</button>`;
    return;
  }
  corpo.innerHTML = `
    <h2 id="minigame-titulo">Pescaria de frutas · ${p.cfg.nome}</h2>
    <p class="descricao">${p.cfg.regra}. Arraste o cesto ou use as setas.</p>
    <div class="placar"></div>
    <div class="pescaria" aria-label="Área de pesca"><div class="cesto"></div></div>
    <button class="secundario" data-acao="sair">Sair sem alimentar</button>`;
  p.area = corpo.querySelector('.pescaria');
  p.cestoEl = corpo.querySelector('.cesto');
  if (p.area) {
    p.area.addEventListener('pointerdown', posicionarPonteiro);
    p.area.addEventListener('pointermove', posicionarPonteiro);
  }
  moverCesto(p.cesto);
  atualizarPlacarPescaria();
}

document.addEventListener('keydown', ev => {
  if (minigameAtivo !== 'pescaria' || !pescaria || pescaria.fim) return;
  if (ev.key === 'ArrowLeft') { moverCesto(pescaria.cesto - 5); ev.preventDefault(); }
  if (ev.key === 'ArrowRight') { moverCesto(pescaria.cesto + 5); ev.preventDefault(); }
});
