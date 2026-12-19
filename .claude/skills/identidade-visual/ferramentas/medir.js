// Mede o bloco de texto (.bloco) dentro da peça. Uso: node medir.js entrada.html  -> JSON {w,h}
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:2000}});
await p.goto('file://'+require('path').resolve(process.argv[2]));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
const r=await p.$eval('.bloco',e=>{const b=e.getBoundingClientRect();const sw=Math.max(b.width,...[...e.children].map(c=>c.scrollWidth));return {w:sw,h:b.height,estouro:sw>b.width+2}});
console.log(JSON.stringify(r));await b.close()})();
