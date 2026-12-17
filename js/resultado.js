// ---------- faixas de resultado dos minijogos ----------
// Nenhuma partida dá tudo ou nada: cada faixa vira um efeito proporcional em brincar (ver acao()).
const FAIXAS = {
  ouro:   { nome: 'Ouro',   intensidade: 1,   titulo: 'Brilhante!',        texto: 'Ele se divertiu muito.' },
  prata:  { nome: 'Prata',  intensidade: 0.6, titulo: 'Muito bem!',        texto: 'Ele curtiu bastante.' },
  bronze: { nome: 'Bronze', intensidade: 0.3, titulo: 'Brincaram juntos!', texto: 'Ele se divertiu um pouco.' },
  falha:  { nome: 'Falha',  intensidade: 0.1, titulo: 'Ele se esforçou',   texto: 'Ainda assim, gostou da companhia.' }
};
