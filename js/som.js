// ---------- som: efeitos sintetizados e silenciar ----------
// Sem arquivos de áudio: todos os sons são gerados pela Web Audio API.
const CHAVE_SOM = 'JeMPuff.som';
let somLigado = true;
let audioCtx = null;
const ULTIMO_SOM = {};
// Intervalo mínimo (ms) entre repetições de um mesmo som, para não virar ruído.
const INTERVALO_MIN = { virar: 40, repetido: 200, cesto: 110, escapa: 150, fruta_perdida: 120 };

function carregarPreferenciaSom() {
  try { somLigado = localStorage.getItem(CHAVE_SOM) !== 'desligado'; } catch (e) { somLigado = true; }
}

function atualizarBotaoSom() {
  const b = $('btn-som');
  if (!b) return;
  b.textContent = somLigado ? 'Som: ligado' : 'Som: desligado';
  b.setAttribute('aria-pressed', String(!somLigado));
}

function alternarSom() {
  somLigado = !somLigado;
  try { localStorage.setItem(CHAVE_SOM, somLigado ? 'ligado' : 'desligado'); } catch (e) {}
  atualizarBotaoSom();
}

// O contexto só é criado num gesto da pessoa (toque), como os navegadores exigem.
function contextoAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

// ----- blocos de construção -----
function nota(c, t0, f0, f1, dur, tipo, vol) {
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = tipo;
  osc.frequency.setValueAtTime(f0, t0);
  if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.015, dur / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

// Ruído filtrado (respingo, estouro grave, sopro). Frequências do filtro em Hz.
function ruido(c, t0, dur, tipoFiltro, f0, f1, vol) {
  const sr = c.sampleRate || 44100;
  const buf = c.createBuffer(1, Math.floor(sr * dur), sr);
  const dados = buf.getChannelData(0);
  for (let i = 0; i < dados.length; i++) dados[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  const filtro = c.createBiquadFilter();
  const g = c.createGain();
  src.buffer = buf;
  filtro.type = tipoFiltro;
  filtro.frequency.setValueAtTime(f0, t0);
  filtro.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filtro).connect(g).connect(c.destination);
  src.start(t0);
  src.stop(t0 + dur + 0.02);
}

function arpejo(c, t0, freqs, passo, vol) {
  freqs.forEach((f, i) => nota(c, t0 + i * passo, f, f, passo * 1.6, 'sine', vol));
}

// ----- catálogo: cada som recebe o contexto e o instante de início -----
const SONS = {
  estouro: (c, t) => nota(c, t, 620 * (0.9 + Math.random() * 0.2), 186, 0.15, 'sine', 0.25),
  virar: (c, t) => nota(c, t, 520, 640, 0.06, 'sine', 0.08),
  par: (c, t) => { nota(c, t, 660, 660, 0.18, 'sine', 0.14); nota(c, t + 0.08, 880, 880, 0.22, 'sine', 0.14); },
  perdao: (c, t) => { nota(c, t, 784, 784, 0.2, 'triangle', 0.12); nota(c, t + 0.1, 988, 988, 0.25, 'triangle', 0.12); },
  erro: (c, t) => nota(c, t, 220, 160, 0.22, 'triangle', 0.12),
  espiada: (c, t) => { ruido(c, t, 0.4, 'bandpass', 800, 2000, 0.05); nota(c, t, 500, 900, 0.3, 'sine', 0.05); },
  dica: (c, t) => { nota(c, t, 1046, 1046, 0.25, 'sine', 0.12); nota(c, t + 0.08, 1318, 1318, 0.3, 'sine', 0.12); },
  agua: (c, t) => { ruido(c, t, 0.18, 'bandpass', 1200, 400, 0.1); nota(c, t, 300, 180, 0.15, 'sine', 0.08); },
  acerto: (c, t) => { ruido(c, t, 0.35, 'lowpass', 900, 200, 0.22); nota(c, t, 140, 60, 0.3, 'sine', 0.2); },
  afundou: (c, t) => { ruido(c, t, 0.8, 'lowpass', 700, 120, 0.3); nota(c, t, 400, 80, 0.6, 'sawtooth', 0.08); },
  repetido: (c, t) => nota(c, t, 300, 300, 0.04, 'square', 0.03),
  fruta: (c, t) => { nota(c, t, 700, 1100, 0.12, 'sine', 0.16); nota(c, t + 0.07, 1400, 1400, 0.08, 'sine', 0.1); },
  fruta_perdida: (c, t) => nota(c, t, 200, 100, 0.25, 'sine', 0.15),
  cesto: (c, t) => nota(c, t, 900, 900, 0.03, 'sine', 0.03),
  escapa: (c, t) => nota(c, t, 500, 300, 0.25, 'sine', 0.03),
  // eclosão: estalos de casca acompanhando a rachadura, cada um um pouco mais forte
  rachar: (c, t) => {
    [0.05, 0.3, 0.55, 0.8, 1.05].forEach((d, i) => {
      ruido(c, t + d, 0.05, 'highpass', 2500 + i * 300, 5000, 0.12 + i * 0.02);
      nota(c, t + d, 900 - i * 80, 500 - i * 60, 0.05, 'triangle', 0.05);
    });
  },
  // o bichinho aparece: arpejo ascendente com um brilho final
  nascer: (c, t) => {
    arpejo(c, t, [523, 659, 784, 1047, 1319], 0.07, 0.14);
    nota(c, t + 0.35, 1568, 1568, 0.5, 'sine', 0.06);
  },
  faixa_ouro: (c, t) => arpejo(c, t, [523, 659, 784, 1047], 0.12, 0.15),
  faixa_prata: (c, t) => arpejo(c, t, [523, 659, 784], 0.13, 0.14),
  faixa_bronze: (c, t) => arpejo(c, t, [523, 659], 0.15, 0.13),
  faixa_falha: (c, t) => arpejo(c, t, [392, 330, 262], 0.18, 0.1)
};

// Toca um som pelo nome, respeitando o silenciar e um intervalo mínimo entre repetições.
function tocar(nome) {
  if (!somLigado || !SONS[nome]) return;
  const agora = Date.now();
  const minimo = INTERVALO_MIN[nome] || 0;
  if (agora - (ULTIMO_SOM[nome] || -Infinity) < minimo) return;
  ULTIMO_SOM[nome] = agora;
  const c = contextoAudio();
  if (c) SONS[nome](c, c.currentTime + 0.01);
}

function tocarFaixa(faixa) { tocar('faixa_' + faixa); }
function tocarPop() { tocar('estouro'); }

carregarPreferenciaSom();
atualizarBotaoSom();
const btnSom = $('btn-som');
if (btnSom) btnSom.addEventListener('click', alternarSom);
