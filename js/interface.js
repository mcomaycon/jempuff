// ---------- interface ----------
function reagir(tipo) {
  const svg = $('palco').querySelector('svg.bicho');
  if (!svg || !tipo) return;
  const classe = 'reage-' + tipo;
  svg.classList.remove(classe);
  void svg.getBoundingClientRect();
  svg.classList.add(classe);
  setTimeout(() => svg.classList.remove(classe), 900);
}

function particulas(tipo) {
  const palco = $('palco');
  for (let i = 0; i < 6; i++) {
    const p = document.createElement('span');
    p.className = 'particula ' + tipo;
    p.style.left = (38 + Math.random() * 24) + '%';
    p.style.top = (40 + Math.random() * 16) + '%';
    p.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px');
    p.style.setProperty('--dy', (tipo === 'alimentar' ? 40 + Math.random() * 30 : -(50 + Math.random() * 60)) + 'px');
    p.style.animationDelay = (i * 70) + 'ms';
    if (tipo === 'brincar') p.textContent = '✦';
    palco.appendChild(p);
    setTimeout(() => p.remove(), 1500);
  }
}

function desenharDificuldade() {
  const atual = estado.dificuldade || 'normal';
  document.querySelectorAll('.opcao').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.dif === atual)));
  const desc = $('dif-desc');
  if (desc) desc.textContent = DIFICULDADES[atual].desc;
}

function escolherDificuldade(chave) {
  estado.dificuldade = chave;
  salvar();
  desenharDificuldade();
}

let modoAtual = null, chaveAtual = null;

function formatarIdade(min) {
  if (min < 60) return `${Math.floor(min)} min`;
  if (min < 1440) return `${Math.floor(min / 60)} h`;
  return `${Math.floor(min / 1440)} d`;
}

function rodape() {
  const idade = estado.ovo ? '' : `Modo ${(DIFICULDADES[estado.dificuldade] || DIFICULDADES.normal).nome} · Idade: ${formatarIdade(estado.idade)} · `;
  return idade + (persiste ? 'Salvo neste navegador' : 'Sem armazenamento: o Puff some ao fechar a página');
}

function montar(modo) {
  modoAtual = modo;
  if (modo === 'partida') {
    $('stats').innerHTML = '';
    $('controles').innerHTML = `<button id="novo">Chocar um novo ovo</button><button id="ver-colecao" class="secundario">Ver coleção (${(estado.colecao || []).length})</button>`;
    $('novo').onclick = recomecar;
    $('ver-colecao').onclick = abrirColecao;
    return;
  }
  if (modo === 'ovo') {
    $('stats').innerHTML = '';
    $('controles').innerHTML = `<div class="dificuldades" role="group" aria-label="Dificuldade">${Object.keys(DIFICULDADES).map(k => `<button class="opcao" data-dif="${k}">${DIFICULDADES[k].nome}</button>`).join('')}</div><p class="descricao" id="dif-desc"></p><button id="chocar">Chocar ovo</button>`;
    $('chocar').onclick = chocar;
    document.querySelectorAll('.opcao').forEach(b => { b.onclick = () => escolherDificuldade(b.dataset.dif); });
    desenharDificuldade();
    return;
  }
  $('stats').innerHTML = [['fome', 'Fome'], ['alegria', 'Alegria'], ['limpeza', 'Limpeza'], ['saude', 'Saúde']]
    .map(([k, r]) => `<div class="stat"><span>${r}</span><div class="barra"><i id="b-${k}"></i></div><span id="v-${k}"></span></div>`)
    .join('');
  $('controles').innerHTML = `
    <div class="acoes">
      <button id="a-alimentar">Alimentar</button>
      <button id="a-brincar">Brincar</button>
      <button id="a-limpar">Limpar</button>
    </div>
    <button id="reiniciar" class="secundario">Recomeçar</button>
    <button id="novo" hidden>Chocar novo ovo</button>`;
  $('a-alimentar').onclick = () => abrirAlimentar();
  $('a-brincar').onclick = () => abrirBrincar();
  $('a-limpar').onclick = () => abrirLimpar();
  $('reiniciar').onclick = reiniciar;
  $('novo').onclick = recomecar;
}

function atualizarBicho(h) {
  const s = estado, e = ESPECIES[s.especie];
  $('nome').textContent = s.vivo ? e.nome : `${e.nome} (partiu)`;
  $('status').textContent = HUMOR[h].frase;
  for (const k of ['fome', 'alegria', 'limpeza', 'saude']) {
    const v = Math.round(s[k]);
    $('b-' + k).style.width = v + '%';
    $('b-' + k).style.background = v < 25 ? 'var(--alerta)' : '';
    $('v-' + k).textContent = v + '%';
  }
  ['a-alimentar', 'a-brincar', 'a-limpar'].forEach(id => { $(id).disabled = !s.vivo; });
  $('reiniciar').hidden = !s.vivo;
  $('novo').hidden = s.vivo;
}

// Puff visto por último: quando a fase muda, o crescimento é mostrado e tocado.
let faseVista = null;

function desenharPartida() {
  const s = estado;
  const cresceu = s.idade >= LIMITES_FASE.jovem;
  $('nome').textContent = cresceu ? 'Uma vida bem vivida' : 'Uma vida curta e cheia de carinho';
  $('status').textContent = `${cresceu ? 'Seu Puff viveu muitos dias cheios de carinho.' : 'Seu Puff viveu pouco, mas cheio de carinho.'} Obrigado por cuidar dele até o fim!`;
  $('stats').innerHTML = `<p class="resumo">${ESPECIES[s.especie].nome} viveu ${formatarIdade(s.idade)} · ${s.stats.refeicoes} refeições · ${s.stats.brincadeiras} brincadeiras · ${s.stats.limpezas} limpezas${cresceu ? '. Foi para a coleção.' : '.'}</p>`;
}

function render() {
  const modo = estado.ovo ? 'ovo' : (estado.vivo ? 'bicho' : 'partida');
  if (modo !== modoAtual) montar(modo);

  if (modo === 'ovo') {
    if (chaveAtual !== 'ovo') {
      chaveAtual = 'ovo';
      $('palco').innerHTML = OVO_SVG;
      $('nome').textContent = 'Um ovo misterioso';
      $('status').textContent = 'Você não sabe qual Puff vai sair.';
    }
  } else if (modo === 'partida') {
    if (chaveAtual !== 'partida') {
      chaveAtual = 'partida';
      $('palco').innerHTML = criatura(estado.especie, 'feliz', faseDaIdade(estado.idade), true);
      desenharPartida();
    }
  } else {
    const h = humor();
    const fase = faseDaIdade(estado.idade);
    const chave = `${estado.especie}-${h}-${fase}`;
    if (chave !== chaveAtual) {
      const cresceu = faseVista && faseVista.especie === estado.especie && faseVista.fase !== fase;
      chaveAtual = chave;
      $('palco').innerHTML = criatura(estado.especie, h, fase);
      if (cresceu) { reagir('crescer'); tocar('crescer'); }
    }
    faseVista = { especie: estado.especie, fase };
    atualizarBicho(h);
  }
  $('rodape').textContent = rodape();
}
