// Usage: node render.js <dir>  -> renders every card*.html in dir to PNG at 1080x1350
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
(async()=>{const dir=path.resolve(process.argv[2]);const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:1});
for(const f of fs.readdirSync(dir).filter(f=>/^card.*\.html$/.test(f))){
 await p.goto('file://'+path.join(dir,f));await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready);
 const gap=await p.evaluate(()=>{const m=document.querySelector('main');return m?Math.round(1350-m.scrollHeight):0});
 await p.screenshot({path:path.join(dir,f.replace('.html','.png')),clip:{x:0,y:0,width:1080,height:1350}});
 console.log(f,'overflow/gap px:',gap);}
await b.close();})();
