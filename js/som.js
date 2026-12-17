// ---------- som: efeitos sintetizados e silenciar ----------
// Sem arquivos de áudio: o estouro é gerado pela Web Audio API.
const CHAVE_SOM = 'JeMPuff.som';
let somLigado = true;
let audioCtx = null;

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

// Estouro de bolha: um "pop" curto, com queda rápida de frequência e leve variação de tom.
function tocarPop() {
  if (!somLigado) return;
  const ctx = contextoAudio();
  if (!ctx) return;
  const agora = ctx.currentTime;
  const f0 = 620 * (0.9 + Math.random() * 0.2);
  const osc = ctx.createOscillator();
  const ganho = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(f0, agora);
  osc.frequency.exponentialRampToValueAtTime(f0 * 0.3, agora + 0.12);
  ganho.gain.setValueAtTime(0.0001, agora);
  ganho.gain.exponentialRampToValueAtTime(0.25, agora + 0.01);
  ganho.gain.exponentialRampToValueAtTime(0.0001, agora + 0.15);
  osc.connect(ganho).connect(ctx.destination);
  osc.start(agora);
  osc.stop(agora + 0.16);
}

carregarPreferenciaSom();
atualizarBotaoSom();
const btnSom = $('btn-som');
if (btnSom) btnSom.addEventListener('click', alternarSom);
