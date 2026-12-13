(function(){
var a=document.getElementById('after'),p=document.getElementById('pbar'),shown=false;
document.querySelectorAll('.dlb').forEach(function(b){b.addEventListener('click',function(){if(a&&!shown){shown=true;setTimeout(function(){a.hidden=false;},1200);}});});
if(a){a.querySelector('.x').addEventListener('click',function(){a.hidden=true;});}
if(p){var t=function(){p.classList.toggle('on',window.scrollY>700&&(!a||a.hidden));};window.addEventListener('scroll',t,{passive:true});t();}
/* reveal: only animate blocks below the fold, so the first screen shows instantly */
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px'});
var h=window.innerHeight;
document.querySelectorAll('.card,.blk,.promo,.nl,.step,.dl,.sec-head').forEach(function(el){if(el.getBoundingClientRect().top<h)return;el.classList.add('rv');io.observe(el);});}
/* ads: load AdSense after the page is usable (first scroll/tap, or 3.5s) */
var slots=document.querySelectorAll('ins.adsbygoogle');
if(slots.length){var done=false,ev=['scroll','touchstart','mousemove','keydown'];
var go=function(){if(done)return;done=true;ev.forEach(function(x){window.removeEventListener(x,go);});
var c=slots[0].getAttribute('data-ad-client');
if(!document.querySelector('script[src*="adsbygoogle.js"]')){var s=document.createElement('script');s.async=true;s.crossOrigin='anonymous';s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+c;document.head.appendChild(s);}
slots.forEach(function(){(window.adsbygoogle=window.adsbygoogle||[]).push({});});};
ev.forEach(function(x){window.addEventListener(x,go,{passive:true,once:true});});
setTimeout(go,3500);}
})();
