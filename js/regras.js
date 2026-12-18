// ---------- regras do jogo ----------
let estado;

function novoBicho(dificuldade) {
  return {
    ovo: false, dificuldade, especie: Math.floor(Math.random() * ESPECIES.length), vivo: true,
    idade: 0, fome: 80, alegria: 80, limpeza: 80, saude: 100, ultimo: Date.now(),
    stats: { refeicoes: 0, brincadeiras: 0, limpezas: 0 }
  };
}

// Aplica o tempo decorrido desde a última atualização (ao vivo ou ao reabrir a página)
function avancar() {
  const agora = Date.now();
  const dt = Math.max(0, (agora - estado.ultimo) / 60000);
  estado.ultimo = agora;
  if (estado.ovo || !estado.vivo) return;
  const d = DIFICULDADES[estado.dificuldade] || DIFICULDADES.normal;
  const s = estado;
  s.idade += dt;
  s.fome = clamp(s.fome - dt * 0.2 * d.decaimento);
  s.alegria = clamp(s.alegria - dt * 0.16 * d.decaimento);
  s.limpeza = clamp(s.limpeza - dt * 0.12 * d.decaimento);
  const precisaCuidado = Math.min(s.fome, s.alegria, s.limpeza) < 20;
  s.saude = clamp(s.saude + (precisaCuidado ? -dt * 0.4 * d.dano : dt * 0.25 * d.recuperacao));
  if (s.saude <= 0) { s.saude = 0; s.vivo = false; registrarPartida(); }
}

function acao(tipo, intensidade = 1) {
  avancar();
  if (!estado.vivo) return;
  const s = estado;
  const e = (DIFICULDADES[s.dificuldade] || DIFICULDADES.normal).efeito;
  const contagem = { alimentar: 'refeicoes', brincar: 'brincadeiras', limpar: 'limpezas' }[tipo];
  if (contagem && s.stats) s.stats[contagem]++;
  if (tipo === 'alimentar') { s.fome = clamp(s.fome + 40 * e * intensidade); s.limpeza = clamp(s.limpeza - 5 * intensidade); }
  if (tipo === 'brincar')   { s.alegria = clamp(s.alegria + 40 * e * intensidade); s.fome = clamp(s.fome - 8 * intensidade); }
  if (tipo === 'limpar')    { s.limpeza = clamp(s.limpeza + 60 * e * intensidade); }
  salvar();
  render();
  reagir({ alimentar: "comer", brincar: "brincar", limpar: "limpar" }[tipo]);
  particulas(tipo);
}

// Fase pela idade (em minutos). Não é salva: é recalculada a cada render.
function faseDaIdade(idade) {
  if (idade < LIMITES_FASE.filhote) return 'filhote';
  if (idade < LIMITES_FASE.jovem) return 'jovem';
  if (idade < LIMITES_FASE.adulto) return 'adulto';
  return 'idoso';
}

// Ao partir, quem chegou a adulto entra na coleção com as estatísticas da vida.
function registrarPartida() {
  const s = estado;
  if (s.idade < LIMITES_FASE.jovem) return;
  s.colecao = s.colecao || [];
  s.colecao.push({ especie: s.especie, fase: faseDaIdade(s.idade), idade: Math.floor(s.idade), stats: { ...s.stats }, data: Date.now() });
}

function humor() {
  const s = estado;
  if (!s.vivo) return 'morto';
  if (s.saude < 40) return 'doente';
  if (s.fome < 30) return 'faminto';
  if (s.alegria < 30) return 'triste';
  if (s.alegria > 75 && s.fome > 60) return 'feliz';
  return 'normal';
}

function chocar() {
  const b = $('chocar');
  if (!b || b.disabled) return;
  b.disabled = true;
  b.textContent = 'Chocando...';
  tocar('rachar');
  document.querySelectorAll('.opcao').forEach(x => { x.disabled = true; });
  const svg = $('palco').querySelector('svg');
  if (svg) svg.classList.add('chocando');
  setTimeout(() => { const colecao = estado.colecao; estado = novoBicho(estado.dificuldade); estado.colecao = colecao; faseVista = null; salvar(); render(); reagir("nascer"); tocar("nascer"); }, 1400);
}

function recomecar() {
  estado = { ovo: true, ultimo: Date.now(), dificuldade: estado.dificuldade, colecao: estado.colecao || [] };
  faseVista = null;
  salvar();
  render();
}

let confirmTimer = null;
function reiniciar() {
  const b = $('reiniciar');
  if (!confirmTimer) {
    b.textContent = 'Toque de novo para confirmar';
    confirmTimer = setTimeout(() => { confirmTimer = null; b.textContent = 'Recomeçar'; }, 3000);
    return;
  }
  clearTimeout(confirmTimer);
  confirmTimer = null;
  recomecar();
}
