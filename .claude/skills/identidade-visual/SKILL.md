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
| Cinza médio      | `#9198A0` | Detalhes, linhas, ícones inativos (NÃO para texto corrido) |
| Cinza azulado    | `#C7CDD3` | Superfícies, cartões, divisores |
| Névoa            | `#EDF0F0` | Fundo claro principal, texto sobre fundo escuro |

### Nudes — APENAS APOIO (pontuais, nunca dominantes)

| Nome (interno) | Hex       | Uso sugerido |
|----------------|-----------|--------------|
| Areia          | `#D9D0C1` | Realces suaves, faixas, fundos de destaque pequenos |
| Nude rosado    | `#BFA893` | Acentos: detalhe, botão, linha, número de destaque |

## Regras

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
- Só para detalhes pontuais, **quando pedido ou claramente necessário** (uma palavra de destaque, assinatura, frase curta). Nunca em texto extenso nem como fonte de corpo.
- Tem acentos e números. Arquivo: `relationship/RelationshipOfMelodrame.ttf`.

### 3. Biro Script — MANUSCRITO (a mais rara)
- Só quando o usuário pedir texto em formato manuscrito/escrito à mão. Textos curtos.
- São duas fontes complementares da mesma "mão":
  - `BiroScript-Reduced.ttf`: base. Tem **apenas letras A–Z/a–z**; sem acentos, sem números, sem pontuação.
  - `BiroScript-PlusSloppyUS.ttf`: complemento. Tem acentos (á ã ç é ô...), números e pontuação, com traço um pouco mais solto.
- **Regra:** a **Reduced é SEMPRE a principal**. A Plus Sloppy é só complemento e entra **exclusivamente na letra isolada que precisa de acento** (ex.: em "coração", só o "ç" e o "ã" vêm da Plus; "cora", "o" e o resto ficam em Reduced). Nunca trocar a palavra ou a frase inteira para a Plus.
  - Números e pontuação não existem na Reduced; se forem inevitáveis, usar a Plus apenas nesses caracteres (e, sempre que possível, evitá-los em texto manuscrito).
  - No CSS isso é automático com a pilha `font-family:"Biro Script Reduced","Biro Script Plus"` (classe `.manuscrito`): cada caractere usa a Reduced e só cai na Plus se não existir nela. Em outros formatos (PPTX, imagem, vídeo), fazer a troca caractere a caractere manualmente, mantendo o tamanho e a linha de base iguais para a letra trocada não "pular".

## Pendente de definir (perguntar ao usuário antes de assumir)

- Logo e regras de uso
- Estilo de imagens/fotografia
- Tom de voz e estilo geral (minimalista? sóbrio? etc.)
- Espaçamentos, cantos (retos/arredondados), grid
- Escala tipográfica (tamanhos) e pesos exatos de título/corpo

Quando o usuário definir cada item, registrar aqui neste arquivo.
