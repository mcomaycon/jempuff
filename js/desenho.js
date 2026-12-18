const OVO_SVG = `<svg class="bicho ovo" viewBox="0 0 200 200" role="img" aria-label="Ovo">
<defs>
<linearGradient id="gov" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf5"/><stop offset="1" stop-color="#eedcb4"/></linearGradient>
<pattern id="pontos-ovo" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="4" cy="5" r="1.6" fill="#b8924f" opacity=".35"/><circle cx="12" cy="12" r="1.1" fill="#b8924f" opacity=".25"/></pattern>
<path id="casca" d="M100 26C140 26 162 98 162 130C162 162 134 178 100 178C66 178 38 162 38 130C38 98 60 26 100 26Z"/>
</defs>
<ellipse cx="100" cy="180" rx="44" ry="7" fill="rgba(0,0,0,.18)"/>
<use href="#casca" fill="url(#gov)"/>
<use href="#casca" fill="url(#pontos-ovo)"/>
<circle cx="78" cy="110" r="8" fill="#e2cd98"/><circle cx="124" cy="134" r="11" fill="#e2cd98"/><circle cx="116" cy="82" r="6" fill="#e2cd98"/>
<path class="trinca" pathLength="1" d="M96 92l9 10-7 9 8 10-4 11" stroke="#8a6d3b" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;


// ---------- desenho ----------
function olhos(h) {
  const t = '#1d1b2e';
  if (h === 'feliz') return `<path d="M68 102q10-13 20 0M112 102q10-13 20 0" stroke="${t}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  if (h === 'doente' || h === 'morto') return `<path d="M70 92l16 16M86 92l-16 16M114 92l16 16M130 92l-16 16" stroke="${t}" stroke-width="5" stroke-linecap="round"/>`;
  if (h === 'triste') return `<path d="M68 98L88 90M112 90L132 98" stroke="${t}" stroke-width="4" stroke-linecap="round"/><circle cx="78" cy="106" r="8" fill="${t}"/><circle cx="122" cy="106" r="8" fill="${t}"/>`;
  return `<circle cx="78" cy="100" r="9" fill="${t}"/><circle cx="122" cy="100" r="9" fill="${t}"/><circle cx="81" cy="97" r="3" fill="#fff"/><circle cx="125" cy="97" r="3" fill="#fff"/>`;
}

function boca(h) {
  const t = '#1d1b2e';
  const linha = d => `<path d="${d}" stroke="${t}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  switch (h) {
    case 'feliz': return linha('M84 124Q100 142 116 124');
    case 'faminto': return `<ellipse cx="100" cy="128" rx="7" ry="9" fill="${t}"/>`;
    case 'triste': return linha('M88 134Q100 122 112 134');
    case 'doente': return linha('M84 128q4-6 8 0t8 0t8 0t8 0');
    case 'morto': return linha('M88 130H112');
    default: return linha('M88 124Q100 133 112 124');
  }
}

function acessorio(tipo, cor) {
  if (tipo === 'folha') return '<path d="M100 40Q98 22 100 12" stroke="#3b7d2e" stroke-width="4" fill="none"/><path d="M100 30Q104 2 134 8Q130 34 100 36Z" fill="#5fd068"/>';
  if (tipo === 'antena') return `<line x1="100" y1="38" x2="100" y2="14" stroke="#2a2740" stroke-width="4"/><circle cx="100" cy="11" r="8" fill="${cor}"/>`;
  if (tipo === 'chifres') return `<path d="M70 78L58 28L98 58Z" fill="${cor}"/><path d="M130 78L142 28L102 58Z" fill="${cor}"/>`;
  if (tipo === 'orelhas') return `<circle cx="44" cy="80" r="16" fill="${cor}"/><circle cx="156" cy="80" r="16" fill="${cor}"/>`;
  return '';
}

// Visual de cada fase (prancha aprovada): proporção, olhos, acessórios e cor.
const FASES_VISUAIS = {
  filhote: { sx: 0.72, sy: 0.64, olho: 1.3, acc: false },
  jovem:   { sx: 0.88, sy: 0.86, olho: 1, acc: true },
  adulto:  { sx: 1, sy: 1, olho: 1, acc: true, brilho: true },
  idoso:   { sx: 1.04, sy: 0.98, olho: 1, acc: true, cinza: 0.3, oculos: true, rugas: true }
};

function mistura(hexA, hexB, t) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const a = p(hexA), b = p(hexB);
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

// fase: filhote | jovem | adulto | idoso. partida: despedida (mesma base, com halo e estrelas).
function criatura(idx, h, fase = 'adulto', partida = false) {
  const e = ESPECIES[idx];
  const f = FASES_VISUAIS[fase] || FASES_VISUAIS.adulto;
  const cinza = partida ? 0.5 : (f.cinza || 0);
  const cores = cinza ? e.cores.map(c => mistura(c, '#9a97a8', cinza)) : e.cores;
  const expressao = partida ? 'feliz' : h;
  const gid = `g${fase}${partida ? 'p' : ''}${idx}`;
  const bochechas = (partida || h === 'normal' || h === 'feliz')
    ? '<ellipse cx="62" cy="122" rx="9" ry="5" fill="#ff6b9a" opacity=".6"/><ellipse cx="138" cy="122" rx="9" ry="5" fill="#ff6b9a" opacity=".6"/>' : '';
  const suor = h === 'faminto' && !partida ? '<path d="M160 70q8 12 0 18q-8-6 0-18z" fill="#7dd3fc"/>' : '';
  const brilho = f.brilho && !partida ? '<path d="M158 30L161 39L170 42L161 45L158 54L155 45L146 42L155 39Z" fill="#ffd166"/>' : '';
  const halo = partida ? '<ellipse cx="100" cy="16" rx="34" ry="9" fill="none" stroke="#ffd166" stroke-width="4"/>' : '';
  const estrelas = partida ? '<path d="M30 36L33 45L42 48L33 51L30 60L27 51L18 48L27 45Z" fill="#ffd166" opacity=".85"/><path d="M172 70L174 76L180 78L174 80L172 86L170 80L164 78L170 76Z" fill="#ffd166" opacity=".85"/><path d="M26 130L28 136L34 138L28 140L26 146L24 140L18 138L24 136Z" fill="#ffd166" opacity=".7"/>' : '';
  const rugas = (partida || f.rugas) ? '<path d="M48 104q4 5 0 10M152 104q-4 5 0 10M100 150q-7 3 0 7" stroke="#2b1f2a" stroke-opacity=".35" stroke-width="2" fill="none" stroke-linecap="round"/>' : '';
  const oculos = (partida || f.oculos) ? '<g fill="none" stroke="#2b1f2a" stroke-width="3" opacity=".85"><circle cx="78" cy="100" r="15"/><circle cx="122" cy="100" r="15"/><path d="M93 100h14"/></g>' : '';
  return `<svg class="bicho ${partida ? 'partida' : h}" viewBox="0 0 200 200" role="img" aria-label="${e.nome}, ${partida ? 'despedida' : HUMOR[h].rotulo}"${partida ? ' style="opacity:.92"' : ''}>
<defs>
<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cores[0]}"/><stop offset="1" stop-color="${cores[1]}"/></linearGradient>
<pattern id="pontos-${gid}" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="3" cy="4" r="1.3" fill="#fff" opacity=".35"/><circle cx="10" cy="11" r="1" fill="#fff" opacity=".25"/></pattern>
</defs>
<ellipse cx="100" cy="180" rx="${(48 * f.sx).toFixed(1)}" ry="7" fill="rgba(0,0,0,.18)"/>
${halo}
<g class="corpo">
<g transform="translate(100 180) scale(${f.sx} ${f.sy}) translate(-100 -180)">
${f.acc ? acessorio(e.acc, e.cores[1]) : ''}
<path d="${FORMAS[e.forma]}" fill="url(#${gid})"/>
<path d="${FORMAS[e.forma]}" fill="url(#pontos-${gid})"/>
<ellipse cx="78" cy="66" rx="18" ry="9" transform="rotate(-25 78 66)" fill="#fff" opacity=".35"/>
${rugas}
${bochechas}
<g transform="translate(100 105) scale(${f.olho}) translate(-100 -105)"><g class="piscar">${olhos(expressao)}</g></g>
${oculos}
${boca(expressao)}
${suor}
</g>
${brilho}${estrelas}
</g>
</svg>`;
}
