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

function criatura(idx, h) {
  const e = ESPECIES[idx], gid = 'g' + idx;
  const bochechas = (h === 'normal' || h === 'feliz')
    ? '<ellipse cx="62" cy="122" rx="9" ry="5" fill="#ff6b9a" opacity=".6"/><ellipse cx="138" cy="122" rx="9" ry="5" fill="#ff6b9a" opacity=".6"/>' : '';
  const suor = h === 'faminto' ? '<path d="M160 70q8 12 0 18q-8-6 0-18z" fill="#7dd3fc"/>' : '';
  return `<svg class="bicho ${h}" viewBox="0 0 200 200" role="img" aria-label="${e.nome}, ${HUMOR[h].rotulo}">
<defs>
<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${e.cores[0]}"/><stop offset="1" stop-color="${e.cores[1]}"/></linearGradient>
<pattern id="pontos-bicho" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="3" cy="4" r="1.3" fill="#fff" opacity=".35"/><circle cx="10" cy="11" r="1" fill="#fff" opacity=".25"/></pattern>
</defs>
<ellipse cx="100" cy="180" rx="48" ry="7" fill="rgba(0,0,0,.18)"/>
<g class="corpo">
${acessorio(e.acc, e.cores[1])}
<path d="${FORMAS[e.forma]}" fill="url(#${gid})"/>
<path d="${FORMAS[e.forma]}" fill="url(#pontos-bicho)"/>
<ellipse cx="78" cy="66" rx="18" ry="9" transform="rotate(-25 78 66)" fill="#fff" opacity=".35"/>
${bochechas}
<g class="piscar">${olhos(h)}</g>
${boca(h)}${suor}
</g>
</svg>`;
}
