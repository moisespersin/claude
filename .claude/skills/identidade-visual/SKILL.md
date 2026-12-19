---
name: identidade-visual
description: Identidade visual oficial do Moisés Persin (única, sem variações). Use SEMPRE que o usuário pedir para seguir a identidade visual, ou ao criar qualquer material visual (slides, PDFs, posts, stories, páginas web, documentos, vídeos, interfaces, artes).
---

# Identidade visual — Moisés Persin

Existe **uma única identidade visual**. Não criar variações nem paletas alternativas.
O usuário é muito exigente com estilo: não improvisar cores, não "dar um toque criativo" fora desta paleta. Em caso de dúvida, perguntar.

## Paleta

Referência visual: `assets/paleta.jpg`.

### Cinzas — PRIORIDADE E PREDOMINÂNCIA (sempre a maior parte da composição)

| Nome (interno)   | Hex       | Uso sugerido |
|------------------|-----------|--------------|
| Grafite profundo | `#1F2228` | Fundos escuros, texto principal em fundo claro, títulos |
| Grafite          | `#454953` | Texto secundário, blocos escuros, ícones |
| Cinza médio      | `#9198A0` | Detalhes, rótulos, ícones inativos (NÃO para texto corrido) |
| Cinza azulado    | `#C7CDD3` | Superfícies, cartões, divisores |
| Névoa            | `#EDF0F0` | Fundo claro principal, texto sobre fundo escuro |

### Nudes — APENAS APOIO PARA IMAGENS (pontuais, nunca dominantes)

| Nome (interno) | Hex       | Uso sugerido |
|----------------|-----------|--------------|
| Areia          | `#D9D0C1` | Apoio a imagens: fundos/tons de imagem, molduras, fundos de recorte |
| Nude rosado    | `#BFA893` | Apoio a imagens: tons de imagem, fundos de recorte, elementos gráficos ligados à foto |

## Regras

- **NUDES NUNCA EM TEXTO** (nem título, nem palavra de destaque, nem manuscrito, nem legenda, nem logo). Texto usa só cinzas, branco `#EDF0F0` e grafite. Nudes servem apenas como apoio para imagens (tom de fotos/ilustrações, fundos de imagem, molduras).
- Proporção alvo: **~85–90% cinzas / 10–15% nudes**. Os nudes nunca viram fundo principal de página/slide inteiro.
- Não usar preto puro (`#000`) nem branco puro (`#FFF`): usar `#1F2228` e `#EDF0F0`.
- Não introduzir outras cores (nada de azul, vermelho, verde etc.), nem gradientes coloridos. Gradientes só entre tons da própria paleta.
- Contraste: texto em `#9198A0`, `#D9D0C1` ou `#BFA893` sobre fundo claro NÃO é legível; usar `#1F2228`/`#454953` para texto em fundo claro e `#EDF0F0` (ou `#D9D0C1`) em fundo escuro.
- Fundos: alternar entre escuro (`#1F2228`/`#454953`) e claro (`#EDF0F0`/`#C7CDD3`), mantendo coerência dentro de uma mesma peça.

## Tipografia

Arquivos em `assets/fonts/` (CSS pronto: `assets/fonts/fonts.css`). Sempre embutir/usar essas fontes, nunca substituir por outras.

### 1. Manrope — fonte PRINCIPAL (quase tudo)
- Usar **somente Manrope** para títulos, corpo, legendas, UI. A hierarquia vem **apenas da variação de peso** (ExtraLight 200, Light 300, Regular 400, Medium 500, SemiBold 600, Bold 700, ExtraBold 800), não de trocar de fonte.
- Padrão sugerido: títulos em pesos extremos (Light/ExtraLight grande ou Bold/ExtraBold), corpo em Regular/Medium. Ajustar conforme o feedback do usuário.
- Arquivos: `manrope/*.ttf` (estáticos) e `manrope/Manrope-Variable.ttf` (variável, eixo wght). Licença OFL.

### 2. Relationship of Melodrame — fonte de DETALHE
- **NÃO entra em toda peça.** Só aparece em alguns casos, quando pedido ou claramente necessário (uma palavra ou frase curta). Quando aparece, ela é o **DESTAQUE** da peça: tamanho grande, protagonista, nunca tímida nem escondida. Referência: `assets/referencia/escala-feed-stories.png`, peça do meio (~290 px, título Manrope reduzido para ~64 px). Quando NÃO entra, o título em Manrope (ExtraLight + ExtraBold) é o destaque. Nunca em texto extenso nem como fonte de corpo.
- Tem acentos e números. Arquivo: `relationship/RelationshipOfMelodrame.ttf`.

### 3. Biro Script — MANUSCRITO (a mais rara)
- Só quando o usuário pedir texto em formato manuscrito/escrito à mão. Textos curtos.
- São duas fontes complementares da mesma "mão":
  - `BiroScript-Reduced.ttf`: base. Tem **apenas letras A–Z/a–z**; sem acentos, sem números, sem pontuação.
  - `BiroScript-PlusSloppyUS.ttf`: complemento. Tem acentos (á ã ç é ô...), números e pontuação, com traço um pouco mais solto.
- **Regra:** a **Reduced é SEMPRE a principal**. A Plus Sloppy é só complemento e entra **exclusivamente na letra isolada que precisa de acento** (ex.: em "coração", só o "ç" e o "ã" vêm da Plus; "cora", "o" e o resto ficam em Reduced). Nunca trocar a palavra ou a frase inteira para a Plus.
  - Números e pontuação não existem na Reduced; se forem inevitáveis, usar a Plus apenas nesses caracteres (e, sempre que possível, evitá-los em texto manuscrito).
  - No CSS isso é automático com a pilha `font-family:"Biro Script Reduced","Biro Script Plus"` (classe `.manuscrito`): cada caractere usa a Reduced e só cai na Plus se não existir nela. Em outros formatos (PPTX, imagem, vídeo), fazer a troca caractere a caractere manualmente, mantendo o tamanho e a linha de base iguais para a letra trocada não "pular".

## Referência aprovada

O usuário **aprovou** o teste em `assets/referencia/teste-aprovado.html` (imagem: `teste-aprovado.png`). Em caso de dúvida de estilo, reproduzir o que aparece ali. O que foi aprovado:
- Título grande em Manrope com **contraste de pesos extremos** (ExtraLight 200 + ExtraBold 800 na mesma peça), tracking levemente negativo e entrelinha bem justa (~0.92).
- Corpo em Manrope Regular (400), entrelinha ~1.32, cor `#C7CDD3` sobre fundo escuro e `#454953` sobre claro.
- Legendas/rótulos pequenos: Manrope SemiBold, caixa alta, espaçamento de letras amplo (~0.2em), cor `#9198A0`.
- Detalhe em Relationship (só em alguns casos, ver seção 2): tamanho grande, como destaque, em **branco/cinza claro (nunca nude)**.
- **SEM linhas/filetes/divisórias** sob ou entre textos (o usuário não gosta: deixa o layout engessado). Separar blocos só com espaço em branco.
- Cartões retos, sem sombra, só em tons de cinza; sem nude em texto.
- Alternância de seções escuras (`#1F2228`, `#454953`) e claras (`#EDF0F0`).
- Margens generosas (~110px em 1600px de largura), muito respiro.

## Logo (assinatura e ícone)

Arquivos PNG transparentes em `assets/logo/`. Marca = assinatura manuscrita "moisés persin" e o ícone "mp". **Usar sempre os arquivos originais, nunca redesenhar, redigitar com fonte, distorcer, girar, recolorir ou adicionar sombra/contorno.**

| Peça | Cinza `#9198A0` | Preto `#1F2228` | Branco |
|------|-----------------|-----------------|--------|
| Assinatura horizontal | `assinatura-horizontal-cinza.png` | `assinatura-horizontal-preto.png` | `assinatura-horizontal-branco.png` |
| Assinatura vertical (empilhada) | `assinatura-vertical-cinza.png` | `assinatura-vertical-preta.png` | `assinatura-vertical-branca.png` |
| Ícone "mp" | `icone-cinza.png` | `icone-preto.png` | `icone-branco.png` |

Escolha da versão:
- **Fundo claro** (`#EDF0F0`, `#C7CDD3`): preto, ou cinza para uso mais discreto.
- **Fundo escuro** (`#1F2228`, `#454953`): branco, ou cinza para uso mais discreto.
- **Fundo nude** (`#D9D0C1`, `#BFA893`): só preto.
- Cinza sobre `#C7CDD3` ou `#9198A0` tem pouco contraste: evitar. Sobre foto, usar branco ou preto conforme a área mais limpa.
- **Horizontal** é a padrão (rodapés, cabeçalhos, capas largas). **Vertical** para formatos mais quadrados/altos (stories, capas, fechamento). **Ícone** para espaços pequenos (avatar, favicon, selo, marca d'água, canto de peça).
- Respiro mínimo ao redor: pelo menos a altura da letra "o" da assinatura. Sem outros elementos dentro dessa área.
- Uma marca por peça, normalmente discreta (rodapé/canto) ou como fechamento; só ganha destaque grande em capas e encerramentos.
- Observação: nos arquivos de logo branco o traço é fino e só aparece sobre fundo escuro.

## Estilo editorial (observado no Instagram do usuário — referências em `assets/referencia/instagram-1..4.png`)

Observado nos prints do perfil. **Itens marcados (?) aguardam confirmação do usuário.**

- **Fotografia:** close-ups clínicos de perfil, lábios e nariz; antes/depois em colunas ou empilhados (2–3 imagens, fatias retas, sem borda); retratos do usuário em roupas cinza/preto/neutras; fundos cinza, off-white e consultório. Clima geral: neutro, levemente frio e dessaturado, pele natural (?).
- **Texto sobre foto:** Manrope, branco (ou grafite sobre foto clara), pesos Regular/Medium, tracking justo e entrelinha apertada, alinhado à esquerda ou direita em um canto; frases curtas, geralmente em minúsculas e terminadas com ponto.
- **Palavra-chave em Relationship:** uma palavra grande em itálico serifado por peça (ex.: "lábios", "empodere", "exalte", "história", "papel", "mágica"), contrastando com o Manrope pequeno ao redor.
- **Manuscrito (Biro):** comentário curto, pequeno, entre parênteses ou como "voz baixa" (ex.: "(isso é revolucionário)", "Prometa?").
- **Etiquetas/realce:** faixa de fundo sólido atrás do texto (branca ou grafite) para frases de destaque, e rótulos minúsculos em caixa alta espaçada ("ANTES", "DEPOIS", "NARIZ", "LÁBIOS", "MANDÍBULA").
- **Marca:** assinatura vertical branca pequena no canto inferior de fotos de antes/depois; `@moisespersin` (SEM acento, tudo minúsculo) minúsculo no topo/rodapé em peças de texto, em Manrope: "@" e "persin" em Bold e "moises" em Regular (`<b>@</b>moises<b>persin</b>`). Atenção: **"@" em negrito, "moises" Regular (400), "persin" Bold (700)**: `<b>@</b>moises<b>persin</b>`.
- **Ilustração:** desenhos a grafite/carvão em escala de cinza (nuvens, outdoor, farol, mãos de dentista), recortados sobre fundo cinza claro ou off-white, com texto pequeno e centralizado (?).
- **Peças claras:** fundo branco/off-white com muito respiro, texto pequeno e centralizado (ex.: agenda "Um dia normal sendo dentista no Brasil") (?). Sem linhas decorativas.
- **Exceções coloridas** (paródia Spotify "Retrospectiva 2026", cenários coloridos): fogem da identidade. **Nunca aplicar por conta própria: SEMPRE perguntar ao usuário antes** de usar qualquer cor fora da paleta ou estilo de tendência/meme.
- **Formato do feed:** retrato 4:5 (1080×1350) e vídeos 9:16 (1080×1920) (?).

## Tratamento de cor das fotos (DECIDIDO)

- **Regra do usuário (rodada de teste):** NÃO tirar cores originais bruscamente; o foco é cenário e ambientação, puxando para os cinzas da paleta sempre que der para adaptar. Preservar parte do croma original; domar mais só cores muito saturadas/fora da paleta (neon, verde/azul vivo). Tons quentes suaves (madeira, bege, luz de Natal) mudam pouco.
- **Ambiente/fundo/objetos/roupas:** puxar para **cinza neutro e frio** (dessaturar bastante e inclinar levemente para o azul-acinzentado da paleta, ex. sombras em direção a `#454953`/`#1F2228`, luzes em direção a `#EDF0F0`).
- **Pessoas e pele:** ajuste **mínimo**, só o suficiente para a pele ficar harmoniosa com o restante da imagem. Nunca deixar a pele cinza, azulada ou sem vida; preservar o tom natural.
- Cuidar das transições (máscara suave entre pele e ambiente) para não parecer recorte nem criar halos.
- Se uma foto tiver cores fortes difíceis de neutralizar sem estragar a pele (ex.: roupa laranja, cenário colorido), mostrar a prévia e perguntar.
- **Método aprovado:** suave nas pessoas, mais forte no ambiente/cenário. Script reutilizável em `ferramentas/tratamento_cor.py` (3º argumento = força no ambiente, 0–1). Exemplo: `assets/referencia/tratamento-cor-exemplo.png` (nota: o exemplo usa foto já tratada pelo usuário; em foto bruta o efeito será mais visível).
- **Feedback da rodada de teste (10 fotos):** lábios e pele NÃO podem perder a cor (principal do trabalho do usuário); pele só com ajuste mínimo/suave; madeira e paredes quentes predominantes DEVEM esfriar (parâmetros `quente_amb`, `restringir_rosto` do script); fotos 3, 5, 6, 8 e 10 da rodada 2 foram as preferidas (referência de intensidade).
- **REGRA ABSOLUTA: nunca deixar halo, contorno difuso, bloco/retângulo ou mancha na imagem tratada.** Se não der para tratar sem artefato, não tratar (manter original) e avisar.
- **Método aprovado para recolorir fundo liso predominante** (parede, madeira, cortina): `ferramentas/recolor_semente.py`. Avaliar a imagem, escolher uma semente no fundo, recortar as pessoas com GrabCut (`pessoas=[caixas]`) e recolorir por faixa de cor (preserva luz/sombra, croma ~30%, tom cinza frio da paleta), com bordas coladas na imagem (guided filter). Exemplos em `assets/referencia/` (07 parede bege -> cinza; 01 madeira -> grafite-taupe). Nunca proteger com retângulos nem elipses (geram bloco/halo).
- **Amarelo/tom quente MUITO predominante (parede, madeira, cortina):** eu escolho a região onde atuar e o LIMITE dela (sementes + silhueta das pessoas), mostro o limite desenhado sobre a foto (`prever_limite`) e só aplico depois do usuário aprovar ou ajustar. Nunca deixar a cor se espalhar além do limite.
  - **Como traçar o limite (com zelo):** nunca desenhar o limite com elipses/polígonos "na mão" (sobra anel quente ou degrau). Usar `definir_regiao()`: marco faixas com CERTEZA dentro (longe das bordas) e áreas com CERTEZA fora (interior de espelho, piso, com folga da borda), pessoas por silhueta; a fronteira é decidida pela própria foto (cor + bordas) e encosta na borda real (moldura, rodapé, cabelo). Depois passar `regiao=` para `recolor()`: dentro do limite o tratamento é uniforme, fora nada muda.
  - **Cinzas da paleta mais marcantes (decidido):** usar `paleta=0.30` no `recolor` (antes 0.15). Nas fotos já tratadas pelo método antigo, reforço leve só nos pixels quase neutros (nunca pele, lábios ou cores vivas).
  - **Fotos de close/retrato com fundo desfocado ou misto (ex.: 02, 04, 09):** também mudar o fundo. Usar `definir_regiao(..., todo_fundo=True)` + `recolor(..., todas_cores=True, regiao=R, paleta=0.30)`; pele, lábios, cabelo e roupa ficam fora da região, marcados como "fora" com folga.
  - **TRATAMENTO DE IMAGEM APROVADO (rodada 6) — onde aplicar:** o tratamento completo (região + limite + cinzas marcantes, `paleta=0.30`) é para as **imagens PRINCIPAIS** da peça (capa, foto de destaque, foto hero). As demais imagens da peça (secundárias, miniaturas, apoio) recebem tratamento mais LEVE: esfriamento suave (`harmonizar`, croma reduzido), sem recorte de região. Em caso de dúvida sobre qual é a principal, perguntar.
  - **Conferência obrigatória antes de mostrar:** recortes a 100% nas bordas críticas (moldura, cabelo, rodapé, objetos) comparando original | limite | resultado. Se aparecer degrau, anel ou pedaço sem tratar, corrigir os marcadores e refazer. Referência: `assets/referencia/limite-v2.png`.
- **Harmonização:** usar `harmonizar=0.8` no `recolor` para que o resto da cena (fora das pessoas) receba um esfriamento leve e não haja "corte" entre zona recolorida e não recolorida (ex.: interior do espelho na foto 01).
- Fotos sem fundo liso predominante (close-ups de pele/lábios, fundos desfocados ou mistos): manter a cor original, no máximo ajuste global muito leve; nunca descolorir pele/lábios/cabelo.
- Nudes (`#D9D0C1`, `#BFA893`) podem aparecer como tom de apoio de imagem (ex.: tom quente leve nas luzes), nunca em texto.

## Prompts de imagem (o usuário gera em outra plataforma)

**Regra:** sempre que a peça precisar de imagem, entregar: (1) **descrição** da imagem e onde ela entra na peça; (2) **prompt pronto** em inglês (principal) e em português; (3) **proporção** (4:5, 9:16...) e **negative prompt**; (4) 1–2 **variações** sugeridas. Mostrar prévia da peça com marcador no lugar da imagem.

**Bloco de estilo (anexar a todo prompt de imagem):**
- EN: `neutral cool gray color grading, desaturated environment, muted palette of graphite (#1F2228, #454953) and cool light grays (#C7CDD3, #EDF0F0), natural skin tones preserved, soft diffused light, minimal and editorial, clean negative space, high-end clinical aesthetic, subtle film grain, no text`
- PT: `gradação de cor cinza neutro e frio, ambiente dessaturado, paleta contida de grafite (#1F2228, #454953) e cinzas frios claros (#C7CDD3, #EDF0F0), tons de pele naturais preservados, luz suave e difusa, minimalista e editorial, bastante espaço negativo, estética clínica sofisticada, leve granulação, sem texto`
- **Negative prompt (EN):** `saturated colors, neon, orange or teal tint, oversaturated skin, plastic skin, heavy retouching, text, watermark, logo, cluttered background, harsh flash, cartoon`

**Modelos de prompt por tipo:**
1. **Close clínico de perfil/lábios/nariz:** `extreme close-up profile of [lips / nose / jawline], [mulher/homem], natural skin texture, soft side light, seamless light-gray backdrop, shallow depth of field, macro clinical beauty photography` + bloco de estilo. Proporção 4:5.
2. **Retrato do profissional (referência facial):** usar foto real do usuário como imagem de referência; `portrait in graphite/black clothing, modern minimal clinic background, soft window light` + bloco de estilo. 4:5 ou 9:16.
3. **Ilustração a grafite recortada:** `detailed graphite and charcoal pencil illustration of [objeto], hand-drawn crosshatching, monochrome gray on transparent or off-white (#EDF0F0) background, soft paper texture, isolated cut-out subject` (sem bloco de cor). 1:1 ou 4:5.
4. **Fundo/textura:** `abstract soft gradient of cool gray tones from #1F2228 to #9198A0, subtle grain, no objects, empty space for text`. 4:5 / 9:16.
- Apoio nude (opcional e só em imagem): `a hint of warm sand (#D9D0C1) in highlights` no prompt, nunca em texto.

## Tom de voz (DEFINIDO) — escrever como o Dr. Moisés (@moisespersin)

**Guia completo (fonte da verdade): `referencia-texto/tom-de-voz-moisespersin.md`.** Ler antes de escrever qualquer texto: traz vocabulário, fórmulas por formato (caso de paciente, educativo, técnico para profissionais, pessoal, reel, stories, respostas a comentários), emojis, como convidar sem vender e o que nunca fazer. O resumo abaixo é só atalho.

- **Frase-mãe do perfil:** "Valorizo sua singularidade em obras de face [arte]." (literal, usar assim).

Harmonizador facial de Mossoró, Natal e Assú. Vale para legendas, textos sobre foto, roteiros, slides e qualquer copy.

- **Pessoa e clima:** primeira pessoa, íntimo e bem-humorado, como quem conversa com alguém próximo.
- **Ritmo:** frases curtas, uma ideia por linha, geralmente começando em minúscula. Se uma frase curta resolve, não explicar.
- **Metáfora central:** o rosto como obra de face [arte]: tela, desenho, arquitetura, construção, pontos de luz e sombra, singularidade.
- **Posicionamento:** naturalidade sem exageros, planejamento, processo e o tempo de cada pessoa. Consulta é conversa, sem pressão nem julgamento.
- **Com pacientes:** nomear o medo (bico de pato, rosto inflado, derretimento) e tranquilizar com metáfora simples ANTES de qualquer convite.
- **Com profissionais:** colega opinativo. Fala do que já usou, dá notas, faz ressalva honesta e pede a opinião deles.
- **Humor:** leve e autodepreciativo (haha, rs, juro, mundinho da hof). Fé e gratidão aparecem de forma natural, sem sermão.
- **Colchetes são assinatura:** [review], [detalhes], re[conhecer].
- **Emoji:** um por texto, preferindo 🩶 e 🫰🏾. Quase nenhuma hashtag.
- **Final:** pergunta de conversa ou convite suave ("me contem", "me chama e vamos conversar"). NUNCA urgência, escassez ou promessa de perfeição.

## Cantos, grid e escala (DEFINIDO)

- **TEXTO CONCENTRADO EM UM SÓ LUGAR (regra do usuário):** rótulo, título, corpo e assinatura formam UM bloco único, agrupado e alinhado à esquerda, ocupando uma região da peça (ex.: terço inferior esquerdo, ou o centro-esquerdo). NUNCA espalhar texto de um lado a outro do card (rótulo no topo, título no meio, assinatura no rodapé, linhas de uma margem à outra). Largura do bloco: no máximo ~70% do card; quebrar o título em linhas curtas. O resto da peça fica livre para foto/respiro, o que dá uma leitura mais fluida. Referência: `assets/referencia/escala-feed-stories.png`.
- **Cantos: sempre retos** (cards, caixas, botões, fotos). Sem sombra. Nada arredondado.
- **Grid/margens:** margens generosas e muito respiro, texto alinhado à esquerda, bastante espaço vazio. Margem lateral = 8% da largura (86 px em 1080).
- **Ilustração a grafite:** posso criar no estilo (SVG), mas sempre mostrando a prévia e pedindo aprovação antes de usar. Nada de ilustração colorida.
- **Formatos que ele usa:** feed 4:5 e stories/reels 9:16. Referência visual: `assets/referencia/escala-feed-stories.png`.

| Elemento | Feed 4:5 (1080×1350) | Story/Reel 9:16 (1080×1920) |
|---|---|---|
| Margens | 86 px em todos os lados | 86 px nos lados; **zona segura** topo 250 px e base 340 px (interface do app, não colocar texto) |
| Rótulo (caps, SemiBold, tracking 0.2em, `#9198A0`) | 22 px | 24 px |
| Relationship (só em alguns casos; quando entra, é o destaque) | ~290 px (palavra de destaque); título Manrope junto cai para ~64 px | ~330 px; título junto ~72 px |
| Título (ExtraLight 200 + ExtraBold 800 na palavra-chave, **lh 0.92**, tracking -0.025em) | 96 px | 110 px |
| Corpo (Regular 400, **lh 1.32**, `#C7CDD3` no escuro) | 34 px | 38 px |
| Assinatura: **`@` Bold** + `moises` Regular + **`persin` Bold** | 26 px, canto inferior esquerdo | 28 px, acima da zona segura de base |

Regra de ouro: uma ideia por peça, no máximo título + corpo curto + assinatura. Se o texto não cabe com respiro, dividir em outra lâmina do carrossel.

## Pendente de definir (perguntar ao usuário antes de assumir)

- Escala para slides 16:9 e página web/PDF A4 (ainda não definidos; o usuário usa mais feed e stories)

Quando o usuário definir cada item, registrar aqui neste arquivo.
