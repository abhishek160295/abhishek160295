// Usage: node animate.js <card.html> <out.mp4>
// Turns a static card into a LinkedIn-ready MP4 (1080x1350, 24fps): blocks slide in one by one,
// highlights sweep in, the finished card holds for 4s. LinkedIn autoplays native video muted in the feed.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
(async()=>{
 const [src,out]=process.argv.slice(2).map(p=>path.resolve(p));
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'anim-'));
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
 await p.goto('file://'+src);await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready);
 const dur=await p.evaluate(()=>{
  const els=[...document.querySelectorAll('.mast,h1,.dek,.sub,.data,.th,.row,.c,.k,.note,.ft,foot')];
  const marks=[...document.querySelectorAll('mark')];
  marks.forEach(m=>{m.style.backgroundImage='linear-gradient(#F6E3A9,#F6E3A9)';m.style.backgroundColor='transparent';m.style.backgroundRepeat='no-repeat';m.style.backgroundPosition='0 0';});
  const ease=x=>1-Math.pow(1-Math.min(Math.max(x,0),1),3);const step=0.42,len=0.5;
  window.__t=t=>{els.forEach((e,i)=>{const k=ease((t-0.2-i*step)/len);e.style.opacity=k;e.style.transform=`translateY(${(1-k)*30}px)`;});
   marks.forEach(m=>{const host=m.closest('.row,.c,.k')||m;const i=els.indexOf(host);const k=ease((t-0.2-i*step-0.35)/0.45);m.style.backgroundSize=`${k*100}% 100%`;});};
  return 0.2+els.length*step+len+0.3;});
 const fps=24,n=Math.ceil(dur*fps);
 for(let i=0;i<n;i++){await p.evaluate(t=>window.__t(t),i/fps);await p.screenshot({path:path.join(tmp,`f${String(i).padStart(4,'0')}.png`)});}
 await b.close();
 execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',String(fps),'-i',path.join(tmp,'f%04d.png'),'-vf','tpad=stop_mode=clone:stop_duration=4','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-movflags','+faststart',out]);
 fs.rmSync(tmp,{recursive:true});console.log('video',out,(dur+4).toFixed(1)+'s');
})();
