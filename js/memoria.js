// ---------- jogo da memória (ação brincar) ----------
const NIVEL_POR_DIFICULDADE = { facil: 'facil', normal: 'medio', dificil: 'dificil' };
const NIVEIS_MEMORIA = {
  facil:   { nome: 'Fácil',   pares: 5,  colunas: 5, limite: Infinity, regra: '10 cartas · sem limite de erros' },
  medio:   { nome: 'Médio',   pares: 15, colunas: 6, limite: 12,       regra: '30 cartas · 12 erros, com perdão a cada 3 pares' },
  dificil: { nome: 'Difícil', pares: 20, colunas: 5, limite: 10,       regra: '40 cartas · 10 erros, com perdão a cada 3 pares' }
};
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

let memoria = null; // partida atual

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
  const cartas = embaralhar(sorteio.flatMap(s => [s, s])).map(s => ({ ...s, virada: false, certa: false, dica: false }));
  memoria = { nivel, cfg, cartas, abertas: [], vistas: [], erros: 0, erroSeguido: 0, pares: 0,
              travado: false, fim: null, faixa: null, espiadaUsada: false };
  minigameAtivo = 'memoria';
  desenharMemoria();
}

// Ouro: até 1/3 dos pares em erros; prata: até 2/3; bronze: acima disso.
// Sem completar: bronze se passou de 2/3 dos pares, falha no restante.
function faixaMemoria(m) {
  const P = m.cfg.pares;
  if (m.pares < P) return m.pares >= P * 2 / 3 ? 'bronze' : 'falha';
  if (m.erros <= P / 3) return 'ouro';
  if (m.erros <= P * 2 / 3) return 'prata';
  return 'bronze';
}

function encerrarMemoria(resultado) {
  const m = memoria;
  m.fim = resultado;
  m.faixa = faixaMemoria(m);
  tocarFaixa(m.faixa);
  setTimeout(() => { if (memoria === m) desenharMemoria(); }, 600);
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

function setMensagemMemoria(texto) {
  const el = $('minigame-corpo').querySelector('.memoria-msg');
  if (el) el.textContent = texto;
}

function atualizarCarta(i) {
  const el = $('minigame-corpo').querySelector(`[data-carta="${i}"]`);
  const c = memoria && memoria.cartas[i];
  if (!el || !c) return;
  el.classList.toggle('virada', c.virada || c.certa);
  el.classList.toggle('certa', c.certa);
  el.classList.toggle('dica', !!c.dica);
}

// Pares já vistos (ambas as cartas reveladas) e ainda não encontrados.
function paresConhecidos(m) {
  const achados = [];
  m.vistas.forEach((a, idx) => m.vistas.slice(idx + 1).forEach(b => {
    if (m.cartas[a].chave === m.cartas[b].chave && !m.cartas[a].certa) achados.push([a, b]);
  }));
  return achados;
}

function atualizarBotoesMemoria() {
  const m = memoria;
  if (!m) return;
  const corpo = $('minigame-corpo');
  const espiar = corpo.querySelector('[data-acao="espiar"]');
  const dica = corpo.querySelector('[data-acao="dica"]');
  if (espiar) espiar.disabled = m.espiadaUsada || m.travado || !!m.fim;
  if (dica) dica.disabled = m.travado || !!m.fim || m.erroSeguido < 3 || paresConhecidos(m).length === 0;
}

function desenharMemoria() {
  const m = memoria;
  if (!m) return;
  const corpo = $('minigame-corpo');
  if (m.fim) {
    const f = FAIXAS[m.faixa];
    corpo.innerHTML = `<h2 id="minigame-titulo">${f.titulo}</h2>
      <p class="descricao">Faixa ${f.nome}: ${f.texto}</p>
      <button data-acao="continuar">Continuar</button>
      <button class="secundario" data-acao="tentar">Jogar de novo</button>`;
    return;
  }
  corpo.innerHTML = `
    <h2 id="minigame-titulo">Memória · ${m.cfg.nome}</h2>
    <p class="descricao">${m.cfg.regra}</p>
    <div class="placar"></div>
    <p class="memoria-msg" aria-live="polite">Encontre os pares.</p>
    <div class="grade" style="--cols:${m.cfg.colunas}">${m.cartas.map((c, i) =>
      `<button class="carta" data-carta="${i}" aria-label="Carta ${i + 1}"><span class="cara verso"></span><span class="cara frente">${simboloSVG(c)}</span></button>`).join('')}</div>
    <div class="memoria-acoes">
      <button class="secundario" data-acao="espiar">Espiar um par</button>
      <button class="secundario" data-acao="dica">Dica</button>
    </div>
    <button class="secundario" data-acao="sair">Sair sem brincar</button>`;
  atualizarPlacar();
  m.cartas.forEach((_, i) => atualizarCarta(i));
  atualizarBotoesMemoria();
}

function virarCarta(i) {
  const m = memoria;
  if (!m || m.travado || m.fim) return;
  const c = m.cartas[i];
  if (c.virada || c.certa) return;
  c.virada = true;
  m.abertas.push(i);
  tocar('virar');
  atualizarCarta(i);
  if (m.abertas.length < 2) return;

  m.travado = true;
  const abertas = m.abertas;
  m.abertas = [];
  const [a, b] = abertas.map(k => m.cartas[k]);
  abertas.forEach(k => { if (!m.vistas.includes(k)) m.vistas.push(k); });

  if (a.chave === b.chave) {
    a.certa = b.certa = true;
    m.pares++;
    m.erroSeguido = 0;
    m.vistas = m.vistas.filter(k => !abertas.includes(k));
    abertas.forEach(k => atualizarCarta(k));
    let msg = 'Par encontrado!';
    if (m.pares % 3 === 0 && m.erros > 0) { m.erros--; msg = 'Par encontrado! Um erro foi perdoado.'; }
    tocar(msg.includes('perdoado') ? 'perdao' : 'par');
    setMensagemMemoria(msg);
    atualizarPlacar();
    m.travado = false;
    atualizarBotoesMemoria();
    if (m.pares === m.cfg.pares) encerrarMemoria('venceu');
    return;
  }

  m.erros++;
  m.erroSeguido++;
  tocar('erro');
  setMensagemMemoria(a.forma === b.forma ? 'Quase! Mesma forma, outra cor.'
    : a.cor === b.cor ? 'Quase! Mesma cor, outra forma.' : 'Não era par. Tente de novo.');
  atualizarPlacar();
  atualizarBotoesMemoria();
  setTimeout(() => {
    if (memoria !== m) return;
    a.virada = b.virada = false;
    abertas.forEach(k => atualizarCarta(k));
    m.travado = false;
    atualizarBotoesMemoria();
    if (m.cfg.limite !== Infinity && m.erros >= m.cfg.limite) encerrarMemoria('perdeu');
  }, 1200);
}

// Espiada: mostra um par por um instante. Uma vez por partida, sem custo de erro.
function espiarMemoria() {
  const m = memoria;
  if (!m || m.espiadaUsada || m.travado || m.fim) return;
  const grupos = {};
  m.cartas.forEach((c, i) => { if (!c.certa && !c.virada) (grupos[c.chave] = grupos[c.chave] || []).push(i); });
  const disponiveis = Object.values(grupos).filter(g => g.length === 2);
  if (!disponiveis.length) return;
  const [x, y] = embaralhar(disponiveis)[0];
  m.espiadaUsada = true;
  m.travado = true;
  [x, y].forEach(k => {
    m.cartas[k].virada = true;
    atualizarCarta(k);
    if (!m.vistas.includes(k)) m.vistas.push(k);
  });
  tocar('espiada');
  setMensagemMemoria('Espiada: um par ficou à vista por um instante.');
  atualizarBotoesMemoria();
  setTimeout(() => {
    if (memoria !== m) return;
    [x, y].forEach(k => { if (!m.cartas[k].certa) m.cartas[k].virada = false; atualizarCarta(k); });
    m.travado = false;
    atualizarBotoesMemoria();
  }, 1000);
}

// Dica: após 3 erros seguidos, destaca um par que já apareceu.
function dicaMemoria() {
  const m = memoria;
  if (!m || m.travado || m.fim || m.erroSeguido < 3) return;
  const pares = paresConhecidos(m);
  if (!pares.length) return;
  const [a, b] = pares[0];
  m.erroSeguido = 0;
  m.travado = true;
  [a, b].forEach(k => { m.cartas[k].dica = true; atualizarCarta(k); });
  tocar('dica');
  setMensagemMemoria('Dica: esse par já apareceu antes.');
  atualizarBotoesMemoria();
  setTimeout(() => {
    if (memoria !== m) return;
    [a, b].forEach(k => { m.cartas[k].dica = false; atualizarCarta(k); });
    m.travado = false;
    atualizarBotoesMemoria();
  }, 1500);
}
