// ---------- jogo da memória (ação brincar) ----------
const NIVEIS_MEMORIA = {
  facil:   { nome: 'Fácil',   pares: 5,  colunas: 5, limite: Infinity, regra: '10 cartas · sem limite de erros' },
  medio:   { nome: 'Médio',   pares: 15, colunas: 6, limite: 10,       regra: '30 cartas · limite de 10 erros' },
  dificil: { nome: 'Difícil', pares: 25, colunas: 5, limite: 5,        regra: '50 cartas · limite de 5 erros' }
};
const NIVEL_POR_DIFICULDADE = { facil: 'facil', normal: 'medio', dificil: 'dificil' };

const FORMAS_MEMORIA = {
  circulo:   '<circle cx="50" cy="50" r="32"/>',
  quadrado:  '<rect x="20" y="20" width="60" height="60" rx="14"/>',
  triangulo: '<polygon points="50,16 84,80 16,80"/>',
  losango:   '<polygon points="50,12 88,50 50,88 12,50"/>',
  estrela:   '<polygon points="50,10 61,38 91,40 68,59 76,88 50,72 24,88 32,59 9,40 39,38"/>'
};
const CORES_MEMORIA = ['#ff6b9a', '#7c5cff', '#1fb58f', '#f5a524', '#38bdf8'];
const TODOS_SIMBOLOS = Object.keys(FORMAS_MEMORIA).flatMap(forma =>
  CORES_MEMORIA.map(cor => ({ forma, cor, chave: forma + '-' + cor })));

let memoria = null;           // partida atual
let memoriaView = 'jogo';  // 'jogo' | 'fim'

function embaralhar(lista) {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}



function iniciarMemoria(nivel) {
  const cfg = NIVEIS_MEMORIA[nivel];
  const sorteio = embaralhar(TODOS_SIMBOLOS).slice(0, cfg.pares);
  const cartas = embaralhar(sorteio.flatMap(s => [s, s])).map(s => ({ ...s, virada: false, certa: false }));
  memoria = { nivel, cfg, cartas, abertas: [], erros: 0, pares: 0, travado: false, fim: null };
  minigameAtivo = 'memoria';
  memoriaView = 'jogo';
  desenharMemoria();
}

function encerrarMemoria(resultado) {
  memoria.fim = resultado;
  memoriaView = 'fim';
  setTimeout(desenharMemoria, 600);
}

function simboloSVG(c) {
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="${c.cor}">${FORMAS_MEMORIA[c.forma]}</g></svg>`;
}

function atualizarPlacar() {
  const p = $('minigame-corpo').querySelector('.placar');
  if (!p || !memoria) return;
  const erros = memoria.cfg.limite === Infinity ? `${memoria.erros}` : `${memoria.erros} / ${memoria.cfg.limite}`;
  p.innerHTML = `<span>Erros: ${erros}</span><span>Pares: ${memoria.pares} / ${memoria.cfg.pares}</span>`;
}

function atualizarCarta(i) {
  const el = $('minigame-corpo').querySelector(`[data-carta="${i}"]`);
  const c = memoria && memoria.cartas[i];
  if (!el || !c) return;
  el.classList.toggle('virada', c.virada || c.certa);
  el.classList.toggle('certa', c.certa);
}

function desenharMemoria() {
  const corpo = $('minigame-corpo');
  if (memoriaView === 'jogo') {
    const m = memoria;
    corpo.innerHTML = `
      <h2 id="memoria-titulo">Memória · ${m.cfg.nome}</h2>
      <p class="descricao">${m.cfg.regra}</p>
      <div class="placar"></div>
      <div class="grade" style="--cols:${m.cfg.colunas}">${m.cartas.map((c, i) =>
        `<button class="carta" data-carta="${i}" aria-label="Carta ${i + 1}"><span class="cara verso"></span><span class="cara frente">${simboloSVG(c)}</span></button>`).join('')}</div>
      <button class="secundario" data-acao="sair">Sair sem brincar</button>`;
    atualizarPlacar();
  } else {
    corpo.innerHTML = memoria.fim === 'venceu'
      ? `<h2 id="memoria-titulo">Brincaram juntos!</h2><p class="descricao">Ele se divertiu muito.</p><button data-acao="continuar">Continuar</button>`
      : `<h2 id="memoria-titulo">Fim de jogo</h2><p class="descricao">Erros demais. Ele não quis brincar dessa vez.</p><button data-acao="tentar">Tentar de novo</button><button class="secundario" data-acao="fechar">Voltar ao Puff</button>`;
  }
}

function virarCarta(i) {
  const m = memoria;
  if (!m || m.travado || m.fim) return;
  const c = m.cartas[i];
  if (c.virada || c.certa) return;
  c.virada = true;
  m.abertas.push(i);
  atualizarCarta(i);
  if (m.abertas.length < 2) return;

  m.travado = true;
  const abertas = m.abertas;
  m.abertas = [];
  const [a, b] = abertas.map(k => m.cartas[k]);

  if (a.chave === b.chave) {
    a.certa = b.certa = true;
    m.pares++;
    abertas.forEach(k => atualizarCarta(k));
    atualizarPlacar();
    m.travado = false;
    if (m.pares === m.cfg.pares) encerrarMemoria('venceu');
    return;
  }

  m.erros++;
  atualizarPlacar();
  setTimeout(() => {
    a.virada = b.virada = false;
    abertas.forEach(k => atualizarCarta(k));
    m.travado = false;
    if (m.cfg.limite !== Infinity && m.erros >= m.cfg.limite) encerrarMemoria('perdeu');
  }, 900);
}
