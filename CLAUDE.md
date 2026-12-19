# Preferências gerais

- Idioma: português do Brasil.
- Existe uma única identidade visual. Para qualquer material visual (slides, PDFs, posts, stories, páginas, vídeos, artes), use a skill `identidade-visual` (`.claude/skills/identidade-visual/SKILL.md`). Cinzas sempre predominam; nudes são só apoio.
- Decisões de estilo novas devem ser registradas na skill, para não precisarem ser repetidas.
- Sempre mostrar prévias visuais (imagem renderizada) ao usuário durante a criação de qualquer material, antes de dar algo como final. Enviar a prévia com SendUserFile (display render) e só então pedir ajustes.
- Sempre que um material precisar de imagem (foto, ilustração, fundo, textura), enviar junto: (1) descrição da imagem e onde ela entra na peça, (2) prompt sugerido pronto para copiar, em inglês e em português, com proporção e negative prompt, seguindo o bloco de estilo da skill `identidade-visual` ("Prompts de imagem"). O usuário gera as imagens em outra plataforma.

# Como produzir peças (resumo; detalhes na skill `identidade-visual`)

- Gatilho do usuário: "siga minha identidade visual" (ou qualquer pedido de material visual). Ler `.claude/skills/identidade-visual/SKILL.md` antes de criar.
- Peças com foto: `ferramentas/montar_peca.py` (enquadramento automático, texto longe do rosto, esfumado local leve). Peças sem foto: `modelos/`. Renderizar com `ferramentas/renderizar.js`.
- Fotos: tratamento de cor completo nas principais, leve nas demais (método de região, `ferramentas/recolor_semente.py`).
- Textos: seguir `referencia-texto/tom-de-voz-moisespersin.md`.
- Regras fixas de carrossel: `@moisespersin` só na capa e no fechamento; sem rótulo acima do título; NUNCA emoji; texto limpo (sem sombra); texto num bloco só, posição variando entre lâminas; pesos Regular/Bold (ou tudo Bold); sem linhas decorativas.
