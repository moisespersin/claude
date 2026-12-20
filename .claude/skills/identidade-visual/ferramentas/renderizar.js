// Renderiza uma peça (.peca) para PNG no tamanho exato. Uso: node renderizar.js entrada.html saida.png
const {chromium}=require('playwright');
(async()=>{
  const [,, entrada, saida]=process.argv;
  const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1200,height:2000},deviceScaleFactor:1});
  await p.goto('file://'+require('path').resolve(entrada)); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(400);
  await (await p.$('.peca')).screenshot({path:saida}); await b.close();
})();
