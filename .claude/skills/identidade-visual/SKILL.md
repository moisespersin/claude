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
| Cinza médio      | `#9198A0` | Detalhes, ícones inativos (NÃO para texto corrido) |
| Cinza azulado    | `#C7CDD3` | Superfícies, cartões, fundos claros de apoio |
| Névoa            | `#EDF0F0` | Fundo claro principal, texto sobre fundo escuro |

### Nudes — APENAS APOIO PARA IMAGENS (pontuais, nunca dominantes)

| Nome (interno) | Hex       | Uso sugerido |
|----------------|-----------|--------------|
| Areia          | `#D9D0C1` | Apoio a imagens: fundos/tons de imagem, molduras, fundos de recorte |
| Nude rosado    | `#BFA893` | Apoio a imagens: tons de imagem, fundos de recorte, elementos gráficos ligados à foto |

## Regras

- **NUDES NUNCA EM TEXTO** (nem título, nem palavra de destaque, nem manuscrito, nem legenda, nem logo). Texto usa só cinzas, branco `#EDF0F0` e grafite. Nudes servem apenas como apoio para imagens (tom de fotos/ilustrações, fundos de imagem, molduras).
- Proporção alvo: **~85–90% cinzas / 10–15% nudes**. Os nudes nunca viram fundo principal de página/slide inteiro.
- Não usar preto puro (`#000`) nem branco puro (`#FFF`) em cores de design: usar `#1F2228` e `#EDF0F0`. (Única exceção: o esfumado local atrás do texto sobre foto, preto translúcido; ver seção de enquadramento.)
- Não introduzir outras cores (nada de azul, vermelho, verde etc.), nem gradientes coloridos. Gradientes só entre tons da própria paleta.
- Contraste: texto em `#9198A0`, `#D9D0C1` ou `#BFA893` sobre fundo claro NÃO é legível; usar `#1F2228`/`#454953` para texto em fundo claro e `#EDF0F0` (ou `#D9D0C1`) em fundo escuro.
- Fundos: alternar entre escuro (`#1F2228`/`#454953`) e claro (`#EDF0F0`/`#C7CDD3`), mantendo coerência dentro de uma mesma peça.

## Tipografia

Arquivos em `assets/fonts/` (CSS pronto: `assets/fonts/fonts.css`). Sempre embutir/usar essas fontes, nunca substituir por outras.

### 1. Manrope — fonte PRINCIPAL (quase tudo)
- Usar **somente Manrope** para títulos, corpo, legendas, UI. A hierarquia vem **apenas da variação de peso** (ExtraLight 200, Light 300, Regular 400, Medium 500, SemiBold 600, Bold 700, ExtraBold 800), não de trocar de fonte.
- **PESOS PRINCIPAIS (decisão do usuário): Regular (400) e Bold (700).** Título em Regular com a palavra-chave em Bold; corpo em Regular. **Alguns carrosséis podem ser inteiramente Bold** (título todo em 700; usar `--estilo bold` / classe `tudo-bold`). Não é preciso trocar o peso da fonte em toda peça. ExtraLight/ExtraBold só se o usuário pedir o contraste extremo.
- Arquivos: `manrope/*.ttf` (estáticos) e `manrope/Manrope-Variable.ttf` (variável, eixo wght). Licença OFL.

### 2. Relationship of Melodrame — fonte de DETALHE
- **NÃO entra em toda peça.** Só aparece em alguns casos, quando pedido ou claramente necessário (uma palavra ou frase curta). Quando aparece, ela é o **DESTAQUE** da peça: tamanho grande, protagonista, nunca tímida nem escondida. Referência de tamanho (pesos dessa imagem são antigos): `assets/referencia/escala-feed-stories.png`, peça do meio (~290 px, título Manrope reduzido para ~64 px). Quando NÃO entra, o título em Manrope (Regular + Bold, ou tudo Bold) é o destaque. Nunca em texto extenso nem como fonte de corpo.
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
- (Teste inicial, hoje superado pela decisão de pesos Regular/Bold) Título grande em Manrope; o contraste ExtraLight 200 + ExtraBold 800 do teste NÃO é mais o padrão. Hoje: Regular 400 + Bold 700 (ou tudo Bold), tracking levemente negativo (-0.02em) e entrelinha justa (~0.95).
- Corpo em Manrope Regular (400), entrelinha ~1.32, cor `#C7CDD3` sobre fundo escuro e `#454953` sobre claro.
- **SEM rótulo/nome acima do título principal** (decisão do usuário): nada de "CONSULTA", "[REVIEW]" etc. em caixa alta sobre o título. Só título + subtítulo (corpo), e o subtítulo apenas quando necessário. (Rótulos como ANTES/DEPOIS sobre fotos comparativas continuam permitidos: são identificação da imagem.)
- Detalhe em Relationship (só em alguns casos, ver seção 2): tamanho grande, como destaque, em **branco/cinza claro (nunca nude)**.
- **SEM linhas/filetes/divisórias** sob ou entre textos (o usuário não gosta: deixa o layout engessado). Separar blocos só com espaço em branco.
- Cartões retos, sem sombra, só em tons de cinza; sem nude em texto.
- Alternância de seções escuras (`#1F2228`, `#454953`) e claras (`#EDF0F0`).
- Margens generosas (8% da largura), muito respiro; texto num bloco único.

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
- **Palavra-chave em Relationship:** só em ALGUMAS peças (não em todas); quando entra, é uma palavra/frase curta grande em itálico serifado, como destaque (ex.: "lábios", "empodere", "calma"), contrastando com o Manrope pequeno ao redor.
- **Manuscrito (Biro):** comentário curto, pequeno, entre parênteses ou como "voz baixa" (ex.: "(isso é revolucionário)", "Prometa?").
- **Etiquetas/realce:** faixa de fundo sólido atrás do texto (branca ou grafite) para frases de destaque, e rótulos minúsculos em caixa alta espaçada ("ANTES", "DEPOIS", "NARIZ", "LÁBIOS", "MANDÍBULA").
- **Marca:** assinatura vertical branca pequena no canto inferior de fotos de antes/depois; `@moisespersin` (SEM acento, tudo minúsculo) minúsculo no topo/rodapé em peças de texto, em Manrope: **"@" Bold, "moises" Regular (400), "persin" Bold (700)**: `<b>@</b>moises<b>persin</b>`.
- **Ilustração:** desenhos a grafite/carvão em escala de cinza (nuvens, outdoor, farol, mãos de dentista), recortados sobre fundo cinza claro ou off-white. Posso criar no estilo, mostrando prévia e pedindo aprovação.
- **Peças claras:** fundo branco/off-white com muito respiro, texto num bloco único (ex.: agenda "Um dia normal sendo dentista no Brasil"). Sem linhas decorativas.
- **Exceções coloridas** (paródia Spotify "Retrospectiva 2026", cenários coloridos): fogem da identidade. **Nunca aplicar por conta própria: SEMPRE perguntar ao usuário antes** de usar qualquer cor fora da paleta ou estilo de tendência/meme.
- **Formatos (confirmados):** feed 4:5 (1080×1350) e stories/reels 9:16 (1080×1920).

## Tratamento de cor das fotos (DECIDIDO)

- **Regra do usuário (rodada de teste):** NÃO tirar cores originais bruscamente; o foco é cenário e ambientação, puxando para os cinzas da paleta sempre que der para adaptar. Preservar parte do croma original; domar mais só cores muito saturadas/fora da paleta (neon, verde/azul vivo). Tons quentes suaves (madeira, bege, luz de Natal) mudam pouco.
- **Ambiente/fundo/objetos/roupas:** puxar para **cinza neutro e frio** (dessaturar bastante e inclinar levemente para o azul-acinzentado da paleta, ex. sombras em direção a `#454953`/`#1F2228`, luzes em direção a `#EDF0F0`).
- **Pessoas e pele:** ajuste **mínimo**, só o suficiente para a pele ficar harmoniosa com o restante da imagem. Nunca deixar a pele cinza, azulada ou sem vida; preservar o tom natural.
- Cuidar das transições (máscara suave entre pele e ambiente) para não parecer recorte nem criar halos.
- Se uma foto tiver cores fortes difíceis de neutralizar sem estragar a pele (ex.: roupa laranja, cenário colorido), mostrar a prévia e perguntar.
- **[Histórico, substituído pelo método de região abaixo]** `ferramentas/tratamento_cor.py` (global, suave nas pessoas). Hoje só fornece funções auxiliares (guided filter, rostos, paleta) usadas por `recolor_semente.py`. Para tratar fotos, usar SEMPRE o método de região.
- **Feedback da rodada de teste (10 fotos):** lábios e pele NÃO podem perder a cor (principal do trabalho do usuário); pele só com ajuste mínimo/suave; madeira e paredes quentes predominantes DEVEM esfriar. Resultado aprovado: `assets/referencia/teste-10-fotos-rodada6.png`.
- **REGRA ABSOLUTA: nunca deixar halo, contorno difuso, bloco/retângulo ou mancha na imagem tratada.** Se não der para tratar sem artefato, não tratar (manter original) e avisar.
- **Método aprovado para recolorir fundo liso predominante** (parede, madeira, cortina): `ferramentas/recolor_semente.py`. Avaliar a imagem, escolher uma semente no fundo, recortar as pessoas com GrabCut (`pessoas=[caixas]`) e recolorir por faixa de cor (preserva luz/sombra, croma ~30%, tom cinza frio da paleta), com bordas coladas na imagem (guided filter). Exemplos em `assets/referencia/` (07 parede bege -> cinza; 01 madeira -> grafite-taupe). Nunca proteger com retângulos nem elipses (geram bloco/halo).
- **Amarelo/tom quente MUITO predominante (parede, madeira, cortina):** eu escolho a região onde atuar e o LIMITE dela (sementes + silhueta das pessoas), mostro o limite desenhado sobre a foto (`prever_limite`) e só aplico depois do usuário aprovar ou ajustar. Nunca deixar a cor se espalhar além do limite.
  - **Como traçar o limite (com zelo):** nunca desenhar o limite com elipses/polígonos "na mão" (sobra anel quente ou degrau). Usar `definir_regiao()`: marco faixas com CERTEZA dentro (longe das bordas) e áreas com CERTEZA fora (interior de espelho, piso, com folga da borda), pessoas por silhueta; a fronteira é decidida pela própria foto (cor + bordas) e encosta na borda real (moldura, rodapé, cabelo). Depois passar `regiao=` para `recolor()`: dentro do limite o tratamento é uniforme, fora nada muda.
  - **Cinzas da paleta mais marcantes (decidido):** usar `paleta=0.30` no `recolor` (antes 0.15). Nas fotos já tratadas pelo método antigo, reforço leve só nos pixels quase neutros (nunca pele, lábios ou cores vivas).
  - **Fotos de close/retrato com fundo desfocado ou misto (ex.: 02, 04, 09):** também mudar o fundo. Usar `definir_regiao(..., todo_fundo=True)` + `recolor(..., todas_cores=True, regiao=R, paleta=0.30)`; pele, lábios, cabelo e roupa ficam fora da região, marcados como "fora" com folga.
  - **TRATAMENTO DE IMAGEM APROVADO (rodada 6) — onde aplicar:** o tratamento completo (região + limite + cinzas marcantes, `paleta=0.30`) é para as **imagens PRINCIPAIS** da peça (capa, foto de destaque, foto hero). As demais imagens da peça (secundárias, miniaturas, apoio) recebem tratamento mais LEVE: esfriamento suave (`harmonizar`, croma reduzido), sem recorte de região. Em caso de dúvida sobre qual é a principal, perguntar.
  - **Conferência obrigatória antes de mostrar:** recortes a 100% nas bordas críticas (moldura, cabelo, rodapé, objetos) comparando original | limite | resultado. Se aparecer degrau, anel ou pedaço sem tratar, corrigir os marcadores e refazer. Referência: `assets/referencia/limite-v2.png`.
- **Harmonização:** usar `harmonizar=0.8` no `recolor` para que o resto da cena (fora das pessoas) receba um esfriamento leve e não haja "corte" entre zona recolorida e não recolorida (ex.: interior do espelho na foto 01).
- Fotos de close/retrato com fundo desfocado ou misto: o FUNDO também muda (ver `todo_fundo=True` acima, aprovado nas fotos 02, 04, 09); pele, lábios, cabelo e roupa nunca são descoloridos. Só deixar a foto 100% original se não houver como tratar sem artefato (regra absoluta), e avisar.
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

Harmonizador facial de Mossoró, Natal e Assú. Vale para legendas, textos sobre foto, roteiros, slides e qualquer copy.

- **Frase-mãe do perfil:** "Valorizo sua singularidade em obras de face [arte]." (literal, usar assim).

- **Pessoa e clima:** primeira pessoa, íntimo e bem-humorado, como quem conversa com alguém próximo.
- **Ritmo:** frases curtas, uma ideia por linha, geralmente começando em minúscula. Se uma frase curta resolve, não explicar.
- **Metáfora central:** o rosto como obra de face [arte]: tela, desenho, arquitetura, construção, pontos de luz e sombra, singularidade.
- **Posicionamento:** naturalidade sem exageros, planejamento, processo e o tempo de cada pessoa. Consulta é conversa, sem pressão nem julgamento.
- **Com pacientes:** nomear o medo (bico de pato, rosto inflado, derretimento) e tranquilizar com metáfora simples ANTES de qualquer convite.
- **Com profissionais:** colega opinativo. Fala do que já usou, dá notas, faz ressalva honesta e pede a opinião deles.
- **Humor:** leve e autodepreciativo (haha, rs, juro, mundinho da hof). Fé e gratidão aparecem de forma natural, sem sermão.
- **Colchetes são assinatura:** [review], [detalhes], re[conhecer].
- **Emoji:** **NUNCA em carrosséis** (nem nos cards nem na legenda do carrossel), em hipótese alguma. Em outros formatos (stories, respostas a comentários) a regra do guia vale (um por texto, 🩶 ou 🫰🏾), mas na dúvida perguntar. Quase nenhuma hashtag.
- **Final:** pergunta de conversa ou convite suave ("me contem", "me chama e vamos conversar"). NUNCA urgência, escassez ou promessa de perfeição.

## Cantos, grid e escala (DEFINIDO)

- **TEXTO CONCENTRADO EM UM SÓ LUGAR (regra do usuário):** título, subtítulo (quando houver) e assinatura (quando houver) formam UM bloco único, agrupado e alinhado à esquerda, ocupando uma região da peça. **A posição NÃO é sempre embaixo à esquerda:** pode ir ao topo, ao centro ou embaixo, à esquerda ou à direita, onde a foto pedir, e **deve variar de lâmina para lâmina** num carrossel para criar ritmo. NUNCA espalhar texto de um lado a outro do card (rótulo no topo, título no meio, assinatura no rodapé, linhas de uma margem à outra). Largura do bloco: no máximo ~70% do card; quebrar o título em linhas curtas. O resto da peça fica livre para foto/respiro, o que dá uma leitura mais fluida. Referência: `assets/referencia/escala-feed-stories.png`.
- **Cantos: sempre retos** (cards, caixas, botões, fotos). Sem sombra. Nada arredondado.
- **Grid/margens:** margens generosas e muito respiro, texto alinhado à esquerda, bastante espaço vazio. Margem lateral = 8% da largura (86 px em 1080).
- **Ilustração a grafite:** posso criar no estilo (SVG), mas sempre mostrando a prévia e pedindo aprovação antes de usar. Nada de ilustração colorida.
- **Formatos que ele usa:** feed 4:5 e stories/reels 9:16. Referência visual: `assets/referencia/escala-feed-stories.png`.

| Elemento | Feed 4:5 (1080×1350) | Story/Reel 9:16 (1080×1920) |
|---|---|---|
| Margens | 86 px em todos os lados | 86 px nos lados; **zona segura** topo 250 px e base 340 px (interface do app, não colocar texto) |
| Relationship (só em alguns casos; quando entra, é o destaque) | ~290 px (palavra de destaque); título Manrope junto cai para ~64 px | ~330 px; título junto ~72 px |
| Título (Regular 400 + palavra-chave Bold 700, ou tudo Bold; **lh 0.95**, tracking -0.02em) | 96 px | 110 px |
| Corpo (Regular 400, **lh 1.32**, `#C7CDD3` no escuro) | 34 px | 38 px |
| Assinatura: **`@` Bold** + `moises` Regular + **`persin` Bold** | 26 px, canto inferior esquerdo | 28 px, acima da zona segura de base |

Regra de ouro: uma ideia por peça, no máximo título + corpo curto + assinatura. Se o texto não cabe com respiro, dividir em outra lâmina do carrossel.

## MODELOS PRONTOS E ENQUADRAMENTO (usar SEMPRE como ponto de partida)

**Peças com foto: `ferramentas/montar_peca.py`** (enquadra, posiciona o texto e decide o esfumado sozinho). Exemplo:
`python3 ferramentas/montar_peca.py --foto foto_tratada.png --formato feed --titulo 'rosto não é<br><b>carimbo.</b><br>é <b>tela.</b>' --saida peca.png`
Opções: `--formato feed|story`, `--pos auto|topo|centro|baixo`, `--estilo regular-bold|bold`, `--rel 'calma.'` (Relationship como destaque, só em alguns casos), `--corpo`, `--lado auto|esq|dir`, `--foco x,y` (frações; para foto sem rosto detectado, como close de lábios), `--assinatura` (incluir @moisespersin; usar SÓ na capa e no fechamento). Sai o PNG no tamanho exato e um JSON com `avisos`: **ler os avisos e resolver antes de mostrar** (texto cobrindo rosto/corpo, foto clara demais, linha larga demais, foto de baixa resolução).

**Enquadramento profissional (regras do usuário, já implementadas):**
1. Recorte na proporção do formato, no maior tamanho possível, **sem cortar o topo da cabeça**; cabeça na região dos terços (um pouco acima do centro) e **afastada do lado do texto** para equilibrar a composição.
2. Mais de um rosto: enquadra pelo conjunto. Rosto não detectado (close de lábios, objetos): informar `--foco`.
3. **Texto nunca cobre rosto, olhos ou lábios, e evita corpo/roupa quando há área livre.** O bloco escolhe o lugar (esq/dir × topo/centro/baixo, respeitando a zona segura dos stories) com menos conflito, área calma e escura, sem preferência fixa de canto; `--pos` força a altura quando eu quiser variar. Se nenhum canto serve, a ferramenta avisa: trocar de foto, encurtar o texto (bloco menor) ou enquadrar de outro jeito.
4. Títulos em linhas curtas, quebradas com `<br>` (o bloco não passa de ~70% da largura).

**ASSINATURA `@moisespersin` (decisão do usuário): SÓ no PRIMEIRO e no ÚLTIMO card do carrossel.** As lâminas do meio NÃO levam o @. Em post/story de peça única, vale como primeiro e último (uma vez).

**TEXTO LIMPO (decisão do usuário):** fonte sempre limpa: sem sombra (`text-shadow`), sem contorno, sem brilho, sem halo colado nas letras. O esfumado é uma coisa SEPARADA do texto.

**ESFUMADO (decisão do usuário):** camada própria (`div.esfumado`) entre a foto e o texto, grande e bem suave (cerca de 2x o tamanho do bloco), nunca acompanhando o contorno das letras. NADA de degradê nas bordas da imagem (parece vitrine/comercial). O esfumado é **personalizado: preto, opacidade leve, só atrás do bloco de texto e só quando o contraste exigir** (calculado: texto claro precisa de 4,5:1 sobre o pior trecho da foto atrás dele). Teto 40%; se não bastar, não escurecer mais: mudar o canto, a foto ou usar texto grafite. Sem esfumado quando a foto já tem contraste. Ele aparece como uma área levemente mais escura na região do texto, não como sombra do texto. (Exceção registrada: este esfumado usa preto `rgba(0,0,0,x)`, a única presença de preto permitida, sempre translúcido; nunca preto sólido.) Rótulo sobre foto usa `#C7CDD3`, não o cinza médio. **Ajuste do usuário (dez/2026):** o esfumado é **elíptico, espaçado e imperceptível**: ninguém deve "ver" o esfumado, ele só faz a função de dar contraste. Fica **só atrás do título e do subtítulo** (não da assinatura, rótulos, notas ou textos extras). Nada de esfumado retangular colado no texto (o usuário odiou). Só entra quando falta contraste; no studio há a escolha **Esfumado: Não / Auto / Sim** na barra de edição e o botão **Ajustar** (intensidade, largura, altura, suavidade, mover e restaurar; elipse tracejada só durante o ajuste).

**Modelos sem foto** (`modelos/`, CSS em `base.css`, renderizar com `node ferramentas/renderizar.js modelos/X.html saida.png`):
| Modelo | Uso |
|---|---|
| `feed-conteudo-escuro.html` | lâmina de conteúdo, fundo `#1F2228`, bloco centralizado verticalmente |
| `feed-conteudo-claro.html` | lâmina de conteúdo, fundo `#EDF0F0` (alternar com a escura) |
| `feed-fechamento.html` | última lâmina: assinatura vertical (logo) + pergunta de conversa + `@moisespersin` (o @ só aqui e na capa) |
Folha de referência: `assets/referencia/modelos-folha.png`.

**Estrutura de carrossel (5 a 7 lâminas):** 1 capa (`montar_peca.py` com foto principal tratada, gancho curto) → 2–5 conteúdo (uma ideia por lâmina, alternando escuro/claro) → 1 fechamento (pergunta de conversa, sem urgência/escassez). Só a capa e, se houver, outra foto de destaque recebem o tratamento COMPLETO de cor; fotos de apoio, o leve.

**Regras de composição (conferir sempre):** sem rótulo acima do título · sem emoji em carrossel · `@moisespersin` só na capa e no fechamento · texto limpo, sem sombra · texto num bloco único à esquerda/direita, nunca espalhado · sem linhas/filetes · cantos retos, sem sombras · nudes nunca em texto · degradê colorido proibido.

**Conferência final antes de mostrar (checklist):** paleta só da skill · Manrope (+ Relationship só se pedida/necessária) · assinatura `<b>@</b>moises<b>persin</b>` · tom de voz do guia (minúsculas, curto, termina em convite; SEM emoji em carrosséis) · enquadramento: rosto inteiro e bem emoldurado, texto longe do rosto · esfumado só se necessário e leve · zona segura nos stories · avisos do JSON resolvidos · imagem com descrição + prompt EN/PT quando precisar gerar.

## Pendente de definir (perguntar ao usuário antes de assumir)

- Escala para slides 16:9 e página web/PDF A4 (ainda não definidos; o usuário usa mais feed e stories)

Quando o usuário definir cada item, registrar aqui neste arquivo.

## persin studio (página no Claude)

- Artifact privado "persin studio" (nome sem acento): https://claude.ai/artifact/Vdtc4sN6kb8YpnXgmcxjPF (slug e7e675ee-0796-443c-a485-1a86d5cc01fa). Código-fonte em `estudio/` (index.html, app.css, app.js).
- Funções: editor de carrosséis e stories (canvas, mesmas regras da identidade), conferência automática (emoji, @ só capa/fechamento, etc.), textos e legendas, banco de fotos (upload direto), chat lateral com o Claude (ferramentas criarCarrossel, definirLamina, adicionarLamina, removerLamina, salvarTexto), exportação PNG e zip.
- Tratamento de cor completo das fotos principais continua sendo feito no Claude Code. Para mudar o estúdio: editar `estudio/` e republicar o artifact.
- Visual da interface do studio (decisão do usuário): acolhedor, cantos arredondados, muitos botões interativos (segmentados, chips, ações rápidas). Vale só para a interface; as PEÇAS (carrosséis/stories) continuam com cantos retos, sem sombras.
- Interface do studio: SOMENTE variações de cinza (sem nude, sem marrom). Alertas em vermelho escuro discreto.
- Edição direta nas lâminas: clicar no texto/logo seleciona; arrastar move livremente (com encaixe nas margens e centro); alça redonda no canto muda o tamanho; setas movem, + e - redimensionam; "Automático" volta à posição calculada.
- Caixa de texto no studio: alinhamento horizontal (esquerda/centro/direita) e vertical (topo/meio/base) dentro da caixa; largura e altura da caixa ajustáveis (alça lateral e inferior, ou sliders); alça do canto escala tudo junto. "Automático" restaura.
- Caixas separadas no studio (regra permanente): título, destaque (Relationship), subtítulo, assinatura e logo são sempre elementos independentes e editáveis (mover, tamanho, largura/altura da caixa, alinhamento horizontal e vertical). Por padrão ficam empilhados num bloco único; ao mexer num elemento ele "solta" do bloco (botão "Juntar ao bloco" devolve). Barra de edição lateral com ícones e rótulos, mostrando qual elemento está selecionado.
- Layout do studio: lâminas à esquerda, lâmina ao centro, coluna direita dividida em comandos (em cima, abas Comandos / Texto da lâmina) e chat compacto (embaixo, ~230px). Clique seleciona, duplo clique edita o texto.
- Studio: todos os comandos devem caber visíveis na coluna direita sem rolar (modo compacto automático em telas baixas).
- Studio, conteúdo automático: aba "Roteiro" (primeira aba: um campo único de texto corrido → Claude gera lâminas, legenda e distribui fotos → usuário só edita). Fotos: botão de câmera em cada card, grupo "Foto" nos comandos (banco, subir, remover, enquadrar, zoom) e "Distribuir fotos" (Claude escolhe foto, enquadramento e lado do texto por card; sem Claude distribui na ordem).
- Interface do studio usa vários tons da paleta de cinza (g100 a g900), coluna direita com 470px.
- Abas do studio (fixas): Roteiro | Carrosséis | Stories | Reels | Legendas | Fotos. Stories só lâminas 9:16; Reels guarda roteiros em cenas (fala, texto na tela, sugestão de imagem), gerados da aba Roteiro escolhendo "Reels"; Legendas é focada na legenda de cada conteúdo (ligada ao carrossel/story, botão "Gerar legenda", contador de 2.200 caracteres); Fotos é o banco de imagens.
- Studio no celular (até 900px de largura): tudo empilhado (abas roláveis no topo, lâminas em faixa horizontal, lâmina na largura da tela, comandos abaixo em coluna única, chat no fim), alças maiores para o toque, botão "Editar texto", seletor de fotos como painel que sobe de baixo.
- Fotos (banco): grade limpa de cards (selo: Aguardando tratamento / Tratada / Ajustada). Clicar abre o editor: Original | Base | Mediano, "segure para ver o original", "Pedir uma alteração" (fica salvo para o Claude), ajustes manuais finos (luz, contraste, temperatura + mais ajustes), baixar, subir versão tratada, excluir. "Usar no card" leva a versão escolhida.
- Ditado por voz: todo campo de texto do studio tem microfone (pt-BR). Regra permanente para novos campos.
- Tratamento de foto no studio = ponte página <-> Claude Code (o navegador NÃO trata; a qualidade vem da ferramenta real): ao subir, a foto vira doc `estudio/fotos/itens/<id>` com `status:"fila"`. Quando o usuário disser "trate as fotos novas do persin studio": listar docs com db_query, baixar o original com read_asset, rodar `recolor_semente.py` (Mediano: `definir_regiao` com polígonos de dentro/fora traçados à mão + `recolor(regiao=, paleta=0.30, harmonizar=0.8)`; Base: `recolor(croma_fundo=0.55, harmonizar=0.5, paleta=0.0)` sem região), conferir bordas a 100% (original | limite | resultado; sem faixa quente, halo ou bloco), mostrar prévia ao usuário, subir com upload_asset (origin person) e gravar com db_write merge `status:"pronta"`, `versao:"mediano"`, `versoes:{base:{url,assetId},mediano:{url,assetId}}` (ifVersion). Nunca subir fotos de referência/pacientes. Pedidos em `pedidos` do doc: aplicar na foto específica.
- Foto no card (gestos): arrastar o fundo move em todas as direções; rolagem amplia; Shift/Alt + rolagem gira; no celular, pinça amplia e girar os dois dedos rotaciona (encaixa em múltiplos de 90°). Controles: Zoom, Girar (+ 90°), "Expandir bordas" com preenchimento Desfoque | Espelho | Grafite | Claro. Sem expandir, a foto sempre cobre o card; expandir permite foto menor ou girada.

- Texto: espaçamento entre linhas (70% a 200%, padrão título 95% e subtítulo 132%) e entre letras (-6 a +20 centésimos de em, padrão -2) ajustáveis por título/subtítulo/bloco, na barra de comandos e na aba Texto da lâmina; duplo clique na barra volta ao padrão.
- Texto: entrelinha padrão do título 90% (decisão do usuário; subtítulo 132%). Cor do texto escolhida por elemento (título, subtítulo, destaque, assinatura ou bloco todo) só entre as cores da paleta de cinzas (#EDF0F0, #C7CDD3, #9198A0, #454953, #1F2228); "A" volta à cor automática do fundo. Nunca nude em texto. O studio avisa quando o contraste com o fundo fica baixo.

## Formatos de carrossel (modelos do studio) — DECIDIDO
O studio tem um seletor de estilo (Padrão | Rotina | Antes e depois), por projeto, na barra do editor e na criação. Referências analisadas: carrossel de curadoria (perfumes), vídeo com tipografia cinética e carrossel pessoal editorial (o escolhido como base da Rotina).
- **Rotina e bastidores** (base: carrossel pessoal editorial): uma foto por momento (estudando, treinando, família), título curto Manrope Regular com palavra em Bold, subtítulo e texto de apoio em **TARJAS: uma caixa por linha** (nunca uma caixa única), cinza claro chapado (#EDF0F0) com texto grafite (invertido no fundo claro), cantos retos, ~10 px de respiro entre as linhas. **Sem Relationship neste formato** (decisão do usuário). `@moisespersin` só na capa e no fechamento. Colagem de 2 fotos empilhadas é permitida. Modelo: `modelos/feed-rotina.html`. No studio: `p.modelo="rotina"` (o subtítulo vira tarjas).
- **Antes e depois**: duas fotos em fatias retas, sem borda (lado a lado no feed 4:5, empilhadas no story), rótulos pequenos em tarja "ANTES"/"DEPOIS" (Manrope 600, caixa alta, espaçamento .2em), texto de apoio curto num bloco só. Modelo: `modelos/feed-antes-depois.html`. No studio: `p.modelo="antes-depois"`, `s.foto` (antes), `s.foto2` (depois), `s.divisao`, `s.rotulos`; gestos de foto valem para a metade tocada.
  - **Antes e depois "caso contado"** (formato original do Moisés, padrão do estilo Antes e depois no feed): a história de uma paciente em 8 lâminas, cada uma com uma composição. (1) **capa** foto cheia da paciente, `@moisespersin` pequeno acima do título, gancho Regular com palavras em Bold ("Ela **não queria** mexer no nariz"), complemento menor entre parênteses ("(de novo)") e a chamada numa **tarja grafite #1F2228** com texto claro ("e eu tive que falar ›"), bloco numa área calma, longe do rosto. (2) **fala**: foto cheia da conversa, frase pequena de abertura ("E eu no meu dia menos sincero:") e a fala numa **caixa grafite** (Nota) com **aspas grandes #9198A0** no canto. (3) **linha do tempo**: foto escura cheia + dois prints (post e story) em cartões retos, ano pequeno ao lado de cada um, título grande alinhado à direita embaixo ("Novembro **2025** foi a primeira vez."). (4) **antes e depois empilhado**: antes em cima, depois embaixo, sem borda, rótulo "ANTES" pequeno e espaçado (Manrope 500, caixa alta, tracking largo, sem tarja) no canto, frase curta centralizada no topo da metade de baixo e a **assinatura manuscrita** (logo) pequena. (4b) **tela dividida (obrigatória)**: antes à esquerda e depois à direita, metade a metade, sem borda nem linha entre as fotos, rótulos "ANTES" (canto superior esquerdo) e "DEPOIS" (canto superior direito) pequenos e espaçados, frase curta de 2 linhas centralizada embaixo ("Mesmo rosto, **mais equilíbrio.**"). **Regra do usuário: sempre que houver antes e depois, uma das lâminas é de tela dividida.** Com menos lâminas, a prioridade é: tela dividida, empilhado, fala, resultado, linha do tempo, detalhe (capa e fechamento sempre). (5) **resultado**: foto cheia + frase curta de 2 linhas alinhada à direita, ao lado do rosto. (6) **detalhe**: close empilhado com rótulos ANTES/DEPOIS espaçados, título curto na metade de baixo ("**Detalhes** do lábio") e assinatura manuscrita centralizada embaixo. (7) **fechamento autoral**: a foto dele de corpo inteiro, título pequeno empilhado ("Para quem **valoriza**") com a palavra em **Relationship** ("arte", #C7CDD3) e "em **faces.**", texto de apoio pequeno alinhado à direita com palavras em Bold e `@moisespersin`. Frases com inicial maiúscula (tom de história), sem grão, sem emoji, sem promessa de resultado, cantos retos (inclusive os prints). Relationship só no fechamento. **No studio:** estilo "Antes e depois" no feed abre essas 8 composições (seletor "Composição da lâmina"), sempre com a tela dividida, com botões para escolher cada foto (antes/depois, fundo/print 1/print 2), rótulos editáveis, aspas, tarja escura e logo já posicionados; a composição "Tela dividida" é a lado a lado (dá para trocar para empilhado). Setas de desfazer/refazer na barra do projeto (Ctrl+Z / Ctrl+Shift+Z). Nos Stories o Antes e depois continua no formato clássico.

- **Carrossel → stories e reels (decisão do usuário, dez/2026):** todo carrossel gera, no studio, (1) uma **sequência de stories** resumida (capa com o gancho, até 4 stories do miolo, uma ideia por story, e o fechamento com "o carrossel completo está no meu perfil"), sempre com a tela dividida quando o carrossel for de antes e depois; subtítulos de 1 frase curta, falas em tarja; (2) na aba **Reels**, um **roteiro** de 15 a 45 s (gancho em 3 s, uma cena por lâmina com fala, texto na tela e imagem, convite no fim) e uma **capa sugerida** 1080 × 1920 com o título da capa dentro do miolo 4:5 (o que o feed mostra), editável no editor. Os derivados **acompanham o carrossel**: quando o carrossel muda, eles se atualizam, mas o que foi editado à mão nos derivados fica. Botões "Refazer do carrossel" e "Parar de acompanhar". **Rótulos ANTES/DEPOIS sem tarja** em qualquer formato (feed e stories): só o texto, pequeno, caixa alta e espaçado (decisão do usuário). **Interface de stories simples** (só fundo, esfumado, bloco, texto e foto; o resto em "Mais opções"). **Sugestões de sequências de stories**: adaptações do carrossel em formatos próprios de story, nunca cópia do feed: enquete antes da revelação, bastidores da conversa, caixinha de perguntas, contagem para o post e uma ideia por dia; o adesivo do Instagram (enquete, caixinha, contagem, compartilhar) fica numa área marcada no editor, que não sai na imagem.
- **Reels**: a tarja (uma por linha) também vale no texto na tela.
- Estilos ainda não prontos: curadoria em lista (item por lâmina) e educativo com cartão de dado.
- Cores neon/amarelas da referência em vídeo ficam fora; destaque com cinza claro e peso Bold.
- **Processo (passo a passo, ensinando)** — antigo "Tutorial"; mescla a referência de infográfico (série numerada, diagrama, "o que trava / o que muda") com a de texto puro centrado (título Bold, apoio Regular, frase final em Bold). Estrutura: capa (promessa + "em N passos" + faixa de N quadrados numerados em cinzas) → um passo por lâmina → fechamento com "em qual passo você está hoje?" e convite para comentar o número. Cada passo é de um destes tipos: (a) texto puro, centralizado, com as perguntas ou frases-chave em **tarja por linha** (no lugar do sublinhado da referência) e uma frase final em Bold; (b) diagrama de linha fina (fluxo, linha do tempo, comparação) + frase-chave Bold + **Como fazer:** e **Erro comum:**. O número entra em Bold **dentro** do título ("**3.** o diagnóstico na conversa"), nunca como rótulo "PASSO 3" acima. Fundos alternando cinza escuro/claro, sem cores de destaque, sem emoji, cantos retos, sem sublinhado nem linhas, `@moisespersin` só na capa e no fechamento. Modelos: `modelos/feed-processo-*.html` (+ `processo.css`). **No studio: estilo "Processo" no seletor de estilos do carrossel** (`p.modelo="processo"`), ao lado de Padrão, Rotina, Antes e depois e Storytelling. Composições por lâmina: capa (quadrados numerados), passo em texto com tarjas, passo com diagrama (fluxo, linha do tempo, comparação) e fechamento. Campos próprios: Frase final, Número de passos, Diagrama (tipo, itens e legendas separados por "|"). Sem foto e sem Relationship. O conferidor avisa se aparecer "PASSO N" como rótulo.
- **Storytelling ("quem é", história pessoal) — formato de conteúdo** — adaptado de carrossel editorial de apresentação pessoal. 6 lâminas, uma ideia por lâmina, cada uma com composição diferente (o dinamismo vem disso): (1) **capa** foto cheia: `@moisespersin` pequeno no topo central, "quem é" em **Relationship** enorme centralizado (cor escolhida pelo fundo: grafite sobre área clara), nome grande "Moisés" Regular / "**Persin**" Bold embaixo à esquerda + "e como eu **cheguei até aqui**" pequeno; esfumado preto leve atrás do nome se a foto pedir. (2) **quem sou**: fundo chapado #454953, título todo Bold com palavras-chave em #C7CDD3, foto-cartão reta no centro, frase pequena à direita alinhada à direita, **nota** retangular #C7CDD3 (texto grafite, palavras-chave Bold) sobrepondo o canto do cartão e saindo dele, frase centralizada embaixo e **rodapé profissional** em caixa-alta pequena (nome · cirurgião-dentista · harmonização facial; sem CRO, decisão do usuário). (3) **de onde vim**: foto cheia clara, título Bold com linhas alternando #1F2228 / #454953 no topo e texto de apoio pequeno ao lado, sobre área calma. (4) **o que me move**: foto em faixa no topo (~50%) + "papel" #EDF0F0 embaixo com escalas misturadas: frase pequena, palavra Bold enorme e Relationship deslocada para a direita logo abaixo, depois o apoio. (5) **como trabalho**: foto cheia com cartão chapado (#1F2228 sobre foto clara, #EDF0F0 sobre foto escura) cobrindo o corpo, nunca o rosto; título Bold centralizado e itens curtos separados só por espaço (sem linhas). (6) **convite**: fundo #1F2228, "se / você / quer" Bold enorme escalonado (você recuado, cores alternando #C7CDD3/#EDF0F0), apoio pequeno à direita de "quer", pergunta de comentário à esquerda, foto-cartão à direita e `@moisespersin` embaixo. Em todas: **granulação leve** (camada `.grao`, mais fraca sobre foto), Manrope com tracking -0.04em e entrelinha 0.9 nos títulos, texto pequeno 33–38 px, nenhum texto sobre rosto, cantos retos, cores só da paleta (azul/vinho/verde/bege da referência viram cinzas; reflexos laranja/verde das fotos são neutralizados). Relationship liberada neste formato (1 ou 2 lâminas, nunca em todas). Modelos: `modelos/feed-story-1..6.html` + `storytelling.css` (as fotos ficam fora do repositório; nomes usados: capa.jpg, carro.jpg, sentado2.jpg, gym3.jpg, espelho2.jpg). Foto da capa com tratamento completo; as demais, leve. **No studio: estilo "Storytelling" no seletor de estilos do carrossel** (`p.modelo="storytelling"`, junto de Antes e depois e Processo; NÃO é uma aba separada): cada lâmina tem uma "Composição" (capa, cartão, clara, faixa, quadro, convite) que define fundo, área da foto, posições e cores de cada texto; todos os textos são soltos e editáveis (título, destaque, subtítulo, **Nota** e **Texto extra**), mais rodapé profissional e granulação. "Repor posições e cores" restaura a composição. O conferidor avisa se a composição está sem foto e se a Relationship aparece em mais de 2 lâminas.
- **Tarja atrás do texto (studio)** — opção por lâmina em "Texto da lâmina": sem tarja, no subtítulo, no título ou nos dois, com "Aplicar em todas as lâminas". Uma tarja por linha, cor invertida do fundo. No estilo Rotina o padrão é tarja no subtítulo; nos demais, sem tarja.

## Estúdio: edição direta no card (decisão)

- Todo texto do card pode ser editado direto no carrossel: duplo clique ou a abinha com lápis ao lado do texto selecionado.
- A abinha com o ícone de copiar duplica o texto (até 4 cópias por lâmina), que vira um texto livre para arrastar.
- Os rótulos ANTES e DEPOIS podem ser selecionados no card e excluídos com o X (com desfazer).
- Cada lâmina da faixa lateral tem uma abinha para duplicar a lâmina.

## Estúdio: aba Fotos (decisão)

- Foto nova entra sem tratamento. Quem escolhe o que vai para tratamento é o Moisés (marcar e "Mandar para tratamento").
- As fotos se organizam em pastas e podem ser arquivadas (ficam em "Arquivadas", fora do seletor de fotos dos cards).

## Retrospectiva (carrossel de tela dividida por ano)
- Botão "Retrospectiva" na aba Fotos (ou "Montar retrospectiva" com fotos marcadas): lê a data de cada foto nos metadados (EXIF; se não houver, a data do arquivo) e ordena do ano mais novo para o mais antigo.
- Cada card: tela dividida esquerda/direita com 2 fotos sempre, o ano em Bold por cima e o mês/ano pequeno sobre cada foto. 1º card é a capa (2026 primeiro), o último é o fechamento; `@moisespersin` só nesses dois.
- Fotos de gravação de tela com barras pretas: ajustar zoom/posição da foto no card. Fotos ficam só locais.

## Caixa de cor atrás do texto (DECIDIDO)
- Opção "Caixa de cor atrás do texto" no carrossel (`s.caixa`): retângulo sólido de cor da paleta (grafite, cinza escuro, cinza médio, cinza claro, quase branco), centralizado na horizontal, que acompanha o bloco de texto (sem esfumado atrás). Texto grafite sobre caixa clara, claro sobre caixa escura. Texto pequeno (escala ~0.5), no terço de baixo, altura variando entre lâminas.
- Na retrospectiva: os textos são do Moisés (um por card, com a data em dezembro de cada ano); rótulos de foto "DEZ aaaa". Fechamento com foto única tratada e frase final.
