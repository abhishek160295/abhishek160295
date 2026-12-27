(function(){
var d=document,w=window,RM=w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches;
var $$=function(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s));};
function el(t,c,h){var e=d.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;}

/* --- promo + after-download popup (unchanged behaviour) --- */
var a=d.getElementById('after'),p=d.getElementById('pbar'),shown=false;
$$('.dlb').forEach(function(b){b.addEventListener('click',function(){if(a&&!shown){shown=true;setTimeout(function(){a.hidden=false;},1200);}});});
if(a){a.querySelector('.x').addEventListener('click',function(){a.hidden=true;});}

/* --- reading progress bar on guide pages --- */
var art=d.querySelector('article.res'),bar=null;
if(art){bar=el('div','rp');d.body.appendChild(bar);}
function onScroll(){
 if(p)p.classList.toggle('on',w.scrollY>700&&(!a||a.hidden));
 if(bar){var r=art.getBoundingClientRect(),t=Math.min(1,Math.max(0,-r.top/(r.height-w.innerHeight)));bar.style.transform='scaleX('+t+')';}
}
w.addEventListener('scroll',onScroll,{passive:true});onScroll();

/* --- reveal on scroll, staggered inside grids --- */
var io=('IntersectionObserver' in w)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);if(e.target._on)e.target._on();}});},{rootMargin:'0px 0px -8% 0px'}):null;
if(io&&!RM){var h=w.innerHeight;
 $$('.card,.blk,.promo,.nl,.step,.dl,.sec-head,.items>li,.pgb').forEach(function(x){if(x.getBoundingClientRect().top<h)return;
  var sib=x.parentNode?$$(':scope>'+x.tagName.toLowerCase(),x.parentNode):[];var i=sib.indexOf(x);
  if(i>0)x.style.transitionDelay=Math.min(i,6)*70+'ms';x.classList.add('rv');io.observe(x);});}

/* --- count-up stats --- */
$$('.strip b,.pg-stats b').forEach(function(b){var m=b.textContent.match(/^(\d+)(.*)$/);if(!m||RM)return;
 var n=+m[1],rest=m[2];b._on=function(){var t0=null;function step(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/900);b.textContent=Math.round(n*(1-Math.pow(1-k,3)))+rest;if(k<1)requestAnimationFrame(step);}b.textContent='0'+rest;requestAnimationFrame(step);};
 if(io)io.observe(b);});

/* --- hero code window: tabs + typing + result rows --- */
var w1=d.querySelector('.hero-x .w1'),w2=d.querySelector('.hero-x .w2');
if(w1&&w2){var pre=w1.querySelector('pre'),rows=$$('tr',w2).slice(1);
 var SN={'top_3.sql':pre.textContent,'top_3.py':"df['rk'] = (df.groupby('dept')\n    ['salary'].rank(\n      method='dense',\n      ascending=False))\n\ndf[df['rk'] <= 3]"};
 var hd=w1.querySelector('.win-h span');hd.innerHTML='';hd.className='tabs';
 Object.keys(SN).forEach(function(k,i){var b=el('button',i?'':'on',k);b.type='button';b.onclick=function(){$$('button',hd).forEach(function(x){x.classList.toggle('on',x===b);});play(SN[k]);};hd.appendChild(b);});
 var run=el('button','run','▶ Run');run.type='button';w1.querySelector('.win-h').appendChild(run);
 var timer;function play(code){clearTimeout(timer);rows.forEach(function(r){r.classList.remove('show');});w2.classList.remove('done');
  if(RM){pre.textContent=code;finish();return;}
  pre.textContent='';pre.classList.add('typing');var i=0;(function tick(){pre.textContent=code.slice(0,i);i+=2;if(i<=code.length+1)timer=setTimeout(tick,18);else{pre.classList.remove('typing');finish();}})();}
 function finish(){w2.classList.add('done');rows.forEach(function(r,i){setTimeout(function(){r.classList.add('show');},150+i*160);});}
 run.onclick=function(){play(SN[hd.querySelector('.on').textContent]);};
 d.querySelector('.hero-x').classList.add('live');play(SN['top_3.sql']);}

/* --- copy button on code blocks --- */
$$('pre.code').forEach(function(pr){var wrap=el('div','cw');pr.parentNode.insertBefore(wrap,pr);wrap.appendChild(pr);
 var b=el('button','cp','Copy');b.type='button';b.onclick=function(){var t=pr.innerText;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){b.textContent='Copied ✓';b.classList.add('ok');setTimeout(function(){b.textContent='Copy';b.classList.remove('ok');},1600);},function(){});};wrap.appendChild(b);});

/* --- tick-off checklist on roadmap/guide items, saved on this device --- */
if(art){var KEY='tdg_done'+location.pathname,st={};try{st=JSON.parse(localStorage.getItem(KEY))||{};}catch(e){}
 $$('.blk').forEach(function(blk,bi){var lis=$$(':scope>ol.items>li',blk);if(!lis.length)return;
  var h2=blk.querySelector('h2'),cnt=el('span','cnt');if(h2)h2.appendChild(cnt);
  function upd(){var n=lis.filter(function(l){return l.classList.contains('done');}).length;cnt.textContent=n+'/'+lis.length+' done';cnt.classList.toggle('all',n===lis.length);}
  lis.forEach(function(li,i){var id=bi+'-'+i,c=el('button','ck','<svg viewBox="0 0 16 16"><path d="M3 8.5l3 3 7-7"/></svg>');c.type='button';c.setAttribute('aria-label','Mark as done');
   if(st[id])li.classList.add('done');c.onclick=function(){li.classList.toggle('done');st[id]=li.classList.contains('done');try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}upd();};li.appendChild(c);});upd();});}

/* --- topic filter on card grids --- */
$$('.grid').forEach(function(g){var sc=g.closest('.sec');if(sc&&sc.querySelector('.sec-link'))return;var cards=$$(':scope>.card',g);if(cards.length<6)return;
 var topics=[];cards.forEach(function(c){var t=(c.querySelector('.card-foot span')||{}).textContent;c._t=t;if(t&&topics.indexOf(t)<0)topics.push(t);});if(topics.length<2)return;
 var f=el('div','flt');['All'].concat(topics).forEach(function(t,i){var b=el('button',i?'':'on',t);b.type='button';b.onclick=function(){$$('button',f).forEach(function(x){x.classList.toggle('on',x===b);});
  cards.forEach(function(c){var on=t==='All'||c._t===t;c.classList.toggle('hide',!on);if(on){c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop');}});};f.appendChild(b);});
 g.parentNode.insertBefore(f,g);});

/* --- ads: load AdSense after the page is usable (first scroll/tap, or 3.5s) --- */
var slots=d.querySelectorAll('ins.adsbygoogle');
if(slots.length){var done=false,ev=['scroll','touchstart','mousemove','keydown'];
 var go=function(){if(done)return;done=true;ev.forEach(function(x){w.removeEventListener(x,go);});
  var c=slots[0].getAttribute('data-ad-client');
  if(!d.querySelector('script[src*="adsbygoogle.js"]')){var s=el('script');s.async=true;s.crossOrigin='anonymous';s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+c;d.head.appendChild(s);}
  slots.forEach(function(){(w.adsbygoogle=w.adsbygoogle||[]).push({});});};
 ev.forEach(function(x){w.addEventListener(x,go,{passive:true,once:true});});setTimeout(go,3500);}
})();
