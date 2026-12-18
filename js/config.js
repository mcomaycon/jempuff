const CHAVE = 'JeMPuff.v1';
const $ = id => document.getElementById(id);
const clamp = (v, a = 0, b = 100) => Math.min(b, Math.max(a, v));

const ESPECIES = [
  { nome: 'Brisa', forma: 'gota',     cores: ['#7ff0c8', '#1f9e78'], acc: 'folha' },
  { nome: 'Pudim', forma: 'bolha',    cores: ['#ffd29a', '#e9793a'], acc: 'orelhas' },
  { nome: 'Ômega', forma: 'squircle', cores: ['#b9a6ff', '#5b4bd6'], acc: 'antena' },
  { nome: 'Nuvem', forma: 'nuvem',    cores: ['#d4efff', '#4a94dc'], acc: 'nenhum' },
  { nome: 'Tofu',  forma: 'alto',     cores: ['#fff4b8', '#e0b02e'], acc: 'chifres' },
  { nome: 'Coral', forma: 'bolha',    cores: ['#ffc2d1', '#e0517a'], acc: 'chifres' },
  { nome: 'Lume',  forma: 'alto',     cores: ['#9ff5f5', '#1a9fae'], acc: 'antena' },
  { nome: 'Musgo', forma: 'squircle', cores: ['#d4f5a6', '#5f9e32'], acc: 'folha' },
  { nome: 'Brasa', forma: 'gota',     cores: ['#ffbf8a', '#d9482b'], acc: 'chifres' },
  { nome: 'Mochi', forma: 'bolha',    cores: ['#ffffff', '#bfaef2'], acc: 'orelhas' }
];

const FORMAS = {
  bolha:    'M100 38C150 38 172 76 170 116C168 160 136 172 100 172C64 172 32 160 30 116C28 76 50 38 100 38Z',
  alto:     'M100 30C138 30 156 70 156 118C156 160 132 176 100 176C68 176 44 160 44 118C44 70 62 30 100 30Z',
  squircle: 'M100 36C158 36 166 46 166 110C166 166 156 174 100 174C44 174 34 166 34 110C34 46 42 36 100 36Z',
  gota:     'M100 26C128 62 170 92 170 130C170 158 138 176 100 176C62 176 30 158 30 130C30 92 72 62 100 26Z',
  nuvem:    'M52 150C28 150 26 118 50 114C44 84 74 70 92 86C104 62 144 66 150 96C176 96 180 128 160 140C170 156 150 170 132 162C122 176 66 176 52 150Z'
};

const HUMOR = {
  normal:  { rotulo: 'tranquilo', frase: 'Tranquilo e curioso.' },
  feliz:   { rotulo: 'feliz',     frase: 'Está radiante!' },
  faminto: { rotulo: 'com fome',  frase: 'Está com fome. Hora de comer.' },
  triste:  { rotulo: 'entediado', frase: 'Está entediado. Quer brincar?' },
  doente:  { rotulo: 'doente',    frase: 'Não está bem. Cuide dele já.' },
  morto:   { rotulo: 'partiu',    frase: 'Ele não resistiu.' }
};

const DIFICULDADES = {
  facil:   { nome: 'Fácil',   desc: 'Dá para passar até 8 horas sem cuidar dele.', decaimento: 0.6, efeito: 1.3, recuperacao: 1.5, dano: 0.5 },
  normal:  { nome: 'Normal',  desc: 'Uma visita a cada 4 horas mantém ele bem.',   decaimento: 1,   efeito: 1,   recuperacao: 1,   dano: 1 },
  dificil: { nome: 'Difícil', desc: 'Ele precisa de você a cada 2 horas.',         decaimento: 2.2, efeito: 0.8, recuperacao: 0.5, dano: 2.5 }
};

// Idade (minutos) em que cada fase termina: filhote até 2 h, jovem até 12 h, adulto até 2 dias; depois, idoso.
const LIMITES_FASE = { filhote: 120, jovem: 720, adulto: 2880 };
