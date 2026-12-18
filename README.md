# 🥚 JeMPuff

> Pequenas criaturas, grandes sentimentos.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![PWA](https://img.shields.io/badge/PWA-5A0FC8?logo=pwa&logoColor=white)
![Status](<https://img.shields.io/badge/status-em%20desenvolvimento-brightgreen>)

**JeMPuff** é um jogo casual de bichinho virtual inspirado nos clássicos pets digitais. Choque um ovo misterioso, descubra seu novo companheiro e cuide dele ao longo do dia.

Um pequeno projeto da **JeM**, criado para resgatar a nostalgia dos bichinhos virtuais com uma experiência leve, divertida e acessível diretamente pelo navegador.

## 🎮 Jogue online

O jogo será disponibilizado gratuitamente pelo GitHub Pages.

<!-- Após publicar, substitua esta seção pelo link https://SEU_USUARIO.github.io/jempuff/ -->

## ✨ Funcionalidades

- Dez espécies de criaturas, com formas, cores e acessórios próprios.
- Nascimento aleatório a partir de um ovo misterioso.
- Três níveis de dificuldade.
- Dois minijogos em Brincar, Memória e Batalha naval, com níveis ligados à dificuldade.
- Lavagem de bolhas em Limpar, com velocidade conforme a dificuldade.
- Pescaria de frutas em Alimentar, com velocidade conforme a dificuldade.
- Sons em todas as ações dos minijogos (cartas, acertos, frutas, estouros e resultados) e na eclosão do ovo, com botão para silenciar no menu.
- Fases de crescimento: filhote, jovem, adulto e idoso, com a despedida ao partir.
- Coleção de Puffs que chegaram a adultos, com as estatísticas de cada vida.
- Resultados em faixas (ouro, prata, bronze e falha): nenhuma partida tira a ação de brincar.
- Memória com espiada, dica e perdão de erros a cada 3 pares.
- Tema claro e escuro com interruptor no topo da tela, com transição animada.
- Ações de alimentação, brincadeira e limpeza.
- Indicadores de fome, alegria, limpeza e saúde.
- Expressões e estados de humor dinâmicos.
- Contagem da idade e atualização das necessidades conforme o tempo decorrido, inclusive ao retornar ao jogo.
- Salvamento automático no navegador.
- Interface adaptada para dispositivos móveis.
- Instalação como PWA e funcionamento offline após o carregamento e armazenamento inicial dos recursos.

## 🐾 Conheça os Puffs

Cada ovo guarda uma surpresa! Atualmente, existem dez criaturas que podem nascer.

![Galeria das dez criaturas do JeMPuff: Brisa, Pudim, Ômega, Nuvem, Tofu, Coral, Lume, Musgo, Brasa e Mochi](docs/images/jempuff-criaturas.png)

*Prévia das criaturas renderizadas a partir dos desenhos originais do jogo, no estado feliz.*

## 🕹️ Como jogar

1. Antes de chocar o ovo, escolha o nível de dificuldade.
2. Choque o ovo e descubra seu Puff.
3. Alimente, brinque e mantenha seu companheiro limpo. Ao tocar em Brincar, escolha entre Memória e Batalha naval. Ao tocar em Limpar, estoure as bolhas antes que escapem. Ao tocar em Alimentar, apanhe as frutas com o cesto. Ao final, a faixa do resultado (ouro, prata, bronze ou falha) define quanto ele aproveita.
4. Acompanhe seus indicadores e volte regularmente para cuidar dele.

Se as necessidades forem negligenciadas, a saúde poderá diminuir até que a criatura não resista. Nesse caso, você poderá chocar um novo ovo.

### Níveis de dificuldade

| Modo        | Frequência de cuidado sugerida |
| ----------- | ------------------------------- |
| 🟢 Fácil   | A cada 8 horas                  |
| 🟡 Normal   | A cada 4 horas                  |
| 🔴 Difícil | A cada 2 horas                  |

Esses intervalos são orientativos. O estado da criatura também depende dos indicadores atuais e dos cuidados anteriores.

## 📱 Instalação no celular

JeMPuff é um Progressive Web App (PWA). Não é necessário instalar o jogo por uma loja de aplicativos.

- **Android:** abra o jogo em um navegador compatível e utilize a opção de instalação, quando disponível.
- **iOS:** abra no Safari, toque em Compartilhar e selecione Adicionar à Tela de Início.

O progresso é armazenado localmente com `localStorage`. Limpar os dados do site ou trocar de navegador ou dispositivo pode resultar na perda do progresso. Não há sincronização entre dispositivos.

## 🛠️ Tecnologias

- HTML5 — estrutura da aplicação.
- CSS3 — interface e animações.
- JavaScript Vanilla — regras do jogo e gerenciamento de estado.
- SVG — ilustrações das criaturas.
- Local Storage — persistência local.
- Service Worker e Web App Manifest — instalação e suporte offline.

Sem frameworks, dependências npm, backend ou banco de dados.

## 🚀 Executando localmente

Clone o repositório (substitua `SEU_USUARIO` pelo usuário ou organização do GitHub):

```bash
git clone https://github.com/SEU_USUARIO/jempuff.git
cd jempuff
```

Abra a pasta no VS Code e utilize um servidor HTTP local, como a extensão Live Server. Alternativamente, caso tenha Python instalado:

```bash
python -m http.server 8000
```

Acesse `http://localhost:8000`.

Não é necessário executar `npm install` ou realizar um build. Para testar o Service Worker, utilize localhost ou HTTPS, em vez de abrir o HTML diretamente pelo sistema de arquivos.

## 🔗 Prévia ao compartilhar

As tags `og:*` do `index.html` definem a prévia no WhatsApp e em outras redes. Se o site não estiver na raiz do domínio, ajuste `og:url`, `og:image` e `twitter:image` para o endereço completo. A imagem precisa ser absoluta (com `https://`).

## 📂 Estrutura do projeto

```text
JeMPuff/
├── css/
│   ├── base.css          # visual, texturas, animações e temas
│   └── minigames.css     # janela dos minijogos
├── docs/images/
│   └── jempuff-criaturas.png
├── icons/
│   ├── apple-touch-icon.png
│   ├── icon-192.png
│   └── icon-512.png
├── js/
│   ├── config.js         # espécies, humores, dificuldades
│   ├── persistencia.js   # salvamento no navegador
│   ├── regras.js         # regras do Puff (fome, alegria, saúde...)
│   ├── desenho.js        # desenho SVG das criaturas
│   ├── interface.js      # tela principal e reações
│   ├── som.js            # efeitos sonoros e silenciar
│   ├── resultado.js      # faixas de resultado dos minijogos
│   ├── memoria.js        # minijogo da memória
│   ├── caca.js           # minijogo batalha naval
│   ├── bolhas.js         # lavagem de bolhas (ação limpar)
│   ├── pescaria.js       # pescaria de frutas (ação alimentar)
│   ├── minigames.js      # escolha e janela dos minijogos
│   ├── tema.js           # tema claro e escuro
│   ├── colecao.js        # coleção de Puffs que já cresceram
│   ├── pwa.js            # instalação como app
│   └── main.js           # inicialização
├── .gitignore
├── index.html
├── manifest.webmanifest
├── sw.js                 # cache offline (troque VERSAO ao mudar arquivos)
└── README.md
```

## 🌐 Publicação no GitHub Pages

1. Envie os arquivos para o repositório `jempuff` no GitHub.
2. Acesse **Settings → Pages**.
3. Em **Build and deployment**, selecione **Deploy from a branch**.
4. Selecione a branch `main` (ou a branch utilizada pelo projeto) e a pasta `/ (root)`.
5. Salve e aguarde a publicação.

Ao publicar alterações nos recursos do jogo, atualize a constante `VERSAO` em `sw.js` para renovar o cache do aplicativo.

## 🌱 Futuras possibilidades

Ideias para explorar conforme o projeto evoluir:

- Novas espécies e variações de cores.
- Personalização do nome e dos acessórios.
- Estágios de crescimento e evolução.
- Conquistas e novas formas de brincar.
- Coleção de criaturas descobertas.

## 💚 Sobre a JeM

JeMPuff nasce da vontade de criar, experimentar e compartilhar pequenos projetos feitos com carinho. A identidade JeM, já presente em nossos projetos de impressão 3D, agora também ganha vida no mundo dos jogos digitais.

---

**JeMPuff — feito com carinho pela JeM.**
