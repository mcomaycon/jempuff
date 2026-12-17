// ---------- batalha naval (modo caça) ----------
// Um jogador atira no mar escondido até afundar toda a frota.
// As chaves são as mesmas dificuldades do JeMPuff (facil, normal, dificil).
const NIVEIS_CACA = {
  facil:   { nome: 'Fácil',   tamanho: 6,  frota: [3, 2, 2],             limite: Infinity, faixa: { ouro: 2, prata: 5 }, regra: 'Mar 6×6 · 3 navios · tiros na água ilimitados' },
  normal:  { nome: 'Normal',  tamanho: 8,  frota: [3, 3, 2, 2, 2],       limite: 12,       faixa: { ouro: 3, prata: 6 }, regra: 'Mar 8×8 · 5 navios · limite de 12 tiros na água' },
  dificil: { nome: 'Difícil', tamanho: 10, frota: [4, 3, 3, 2, 2, 2, 1], limite: 8,        faixa: { ouro: 2, prata: 4 }, regra: 'Mar 10×10 · 7 navios · limite de 8 tiros na água' }
};

let caca = null; // partida atual: { dif, cfg, tab, msg, fim }

// Posiciona a frota sem sobreposição e sem navios encostando (inclusive na diagonal).
function gerarTabuleiro(n, frota) {
  for (let tentativa = 0; tentativa < 1000; tentativa++) {
    const grade = Array.from({ length: n }, () => Array(n).fill(null));
    const navios = [];
    let ok = true;
    for (const comp of frota) {
      let colocado = false;
      for (let t = 0; t < 300 && !colocado; t++) {
        const vertical = Math.random() < 0.5;
        const y0 = Math.floor(Math.random() * (vertical ? n - comp + 1 : n));
        const x0 = Math.floor(Math.random() * (vertical ? n : n - comp + 1));
        const celulas = Array.from({ length: comp }, (_, k) => (vertical ? [y0 + k, x0] : [y0, x0 + k]));
        if (celulas.every(([y, x]) => livreComVizinhos(grade, n, y, x))) {
          const id = navios.length;
          celulas.forEach(([y, x]) => { grade[y][x] = id; });
          navios.push({ comp, celulas, afundado: false });
          colocado = true;
        }
      }
      if (!colocado) { ok = false; break; }
    }
    if (ok) {
      return { n, grade, navios, tiros: Array.from({ length: n }, () => Array(n).fill(null)), erros: 0 };
    }
  }
  throw new Error('Não foi possível posicionar a frota');
}

function livreComVizinhos(grade, n, y, x) {
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const yy = y + dy, xx = x + dx;
      if (yy >= 0 && yy < n && xx >= 0 && xx < n && grade[yy][xx] !== null) return false;
    }
  }
  return true;
}

// Regra pura: aplica um tiro no tabuleiro e devolve o que aconteceu.
function atirar(t, y, x) {
  if (t.tiros[y][x]) return { resultado: 'repetido' };
  const id = t.grade[y][x];
  if (id === null) {
    t.tiros[y][x] = 'agua';
    t.erros++;
    return { resultado: 'agua' };
  }
  t.tiros[y][x] = 'acerto';
  const navio = t.navios[id];
  if (navio.celulas.every(([a, b]) => t.tiros[a][b] === 'acerto')) {
    navio.afundado = true;
    return { resultado: 'afundou', tamanho: navio.comp };
  }
  return { resultado: 'acerto' };
}

function iniciarCaca(dif) {
  const chave = NIVEIS_CACA[dif] ? dif : 'normal';
  const cfg = NIVEIS_CACA[chave];
  caca = { dif: chave, cfg, tab: gerarTabuleiro(cfg.tamanho, cfg.frota), msg: 'Escolha uma posição do mar.', fim: null };
  minigameAtivo = 'caca';
  desenharCaca();
}

function atirarCaca(y, x) {
  const c = caca;
  if (!c || c.fim) return;
  const r = atirar(c.tab, y, x);
  if (r.resultado === 'repetido') { tocar('repetido'); return; }
  tocar({ agua: 'agua', acerto: 'acerto', afundou: 'afundou' }[r.resultado]);
  c.msg = { agua: 'Água.', acerto: 'Acertou!', afundou: `Afundou um navio de ${r.tamanho}!` }[r.resultado];
  const m = $('minigame-corpo').querySelector('.caca-msg');
  if (m) m.textContent = c.msg;
  atualizarCaca();
  if (c.tab.navios.every(n => n.afundado)) encerrarCaca('venceu');
  else if (c.cfg.limite !== Infinity && c.tab.erros >= c.cfg.limite) encerrarCaca('perdeu');
}

// Vitória: faixa pelos tiros na água. Derrota pelo limite: bronze se afundou metade da frota, falha no restante.
function faixaCaca(c) {
  const t = c.tab;
  if (c.fim === 'venceu') return t.erros <= c.cfg.faixa.ouro ? 'ouro' : t.erros <= c.cfg.faixa.prata ? 'prata' : 'bronze';
  const afundados = t.navios.filter(n => n.afundado).length;
  return afundados >= t.navios.length / 2 ? 'bronze' : 'falha';
}

function encerrarCaca(resultado) {
  caca.fim = resultado;
  caca.faixa = faixaCaca(caca);
  tocarFaixa(caca.faixa);
  atualizarCaca();
  setTimeout(desenharCaca, 900);
}

function desenharCaca() {
  const c = caca, t = c.tab;
  const celulas = [];
  for (let y = 0; y < t.n; y++) {
    for (let x = 0; x < t.n; x++) {
      celulas.push(`<button class="celula" data-y="${y}" data-x="${x}" aria-label="Linha ${y + 1}, coluna ${x + 1}"></button>`);
    }
  }
  const rodape = c.fim
    ? `<h2 class="fim-titulo">${FAIXAS[c.faixa].titulo}</h2><p class="descricao">Faixa ${FAIXAS[c.faixa].nome}: ${FAIXAS[c.faixa].texto}</p><button data-acao="continuar">Continuar</button> <button class="secundario" data-acao="tentar">Jogar de novo</button>`
    : '<button class="secundario" data-acao="sair">Sair sem brincar</button>';
  $('minigame-corpo').innerHTML = `
    <h2 id="minigame-titulo">Batalha naval · ${c.cfg.nome}</h2>
    <p class="descricao">${c.cfg.regra}</p>
    <div class="placar"></div>
    <div class="mar" style="--cols:${t.n}">${celulas.join('')}</div>
    <p class="caca-msg" aria-live="polite">${c.msg}</p>
    ${rodape}`;
  atualizarCaca();
}

// Atualiza só as classes (sem recriar os botões), para as animações não reiniciarem à toa.
function atualizarCaca() {
  const c = caca;
  if (!c) return;
  const corpo = $('minigame-corpo');
  const t = c.tab;
  const restantes = t.navios.filter(n => !n.afundado).length;
  const limite = c.cfg.limite === Infinity ? '' : ` / ${c.cfg.limite}`;
  const placar = corpo.querySelector('.placar');
  if (placar) placar.innerHTML = `<span>Água: ${t.erros}${limite}</span><span>Navios: ${restantes} / ${t.navios.length}</span>`;
  for (let y = 0; y < t.n; y++) {
    for (let x = 0; x < t.n; x++) {
      const el = corpo.querySelector(`[data-y="${y}"][data-x="${x}"]`);
      if (!el) continue;
      const id = t.grade[y][x];
      const navio = id === null ? null : t.navios[id];
      let cls = 'celula';
      if (t.tiros[y][x] === 'agua') cls += ' agua';
      else if (t.tiros[y][x] === 'acerto') cls += navio.afundado ? ' afundado' : ' acerto';
      else if (c.fim && navio) cls += ' revelado';
      if (el.className !== cls) el.className = cls;
    }
  }
}
