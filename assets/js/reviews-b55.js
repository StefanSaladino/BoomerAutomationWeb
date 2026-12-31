/* B55 Client words: each review plays out in its own scene as it scrolls into view.
   Without this file, or with reduced motion, every scene shows its finished state. */
(()=>{"use strict";
const root=document.documentElement,mq=matchMedia('(prefers-reduced-motion: reduce)');
const still=()=>mq.matches||root.classList.contains('motion-reduced');
const clamp=v=>Math.max(0,Math.min(1,v));
const scenes=[...document.querySelectorAll('[data-review-scene]')].map(el=>{
  const words=[];
  el.querySelectorAll('[data-light-words]').forEach(p=>{
    const text=p.textContent;p.textContent='';
    text.split(/(\s+)/).forEach(t=>{if(/^\s*$/.test(t)){p.append(t);return}
      const w=document.createElement('span');w.className='rv-w';w.textContent=t;words.push(w);p.append(w)});
  });
  return{el,kind:el.dataset.reviewScene,words,glasses:[...el.querySelectorAll('.rv-glass')],on:false};
});
if(!scenes.length)return;
/* the word that fills each glass: Mon to Fri run through "every day of the week", the pairs through "twice on weekends!" */
const pourAt=[6,7,8,9,9,12,13,14,14];
const show=(s,p)=>{
  const lit=Math.round(p*s.words.length);
  s.words.forEach((w,i)=>w.classList.toggle('on',i<lit));
  s.glasses.forEach((g,i)=>g.classList.toggle('is-full',lit>=pourAt[i]));
  s.el.style.setProperty('--told',p.toFixed(4));
};
/* Portfolio: the picture comes into focus on its own way up, before the words light */
const focus=(s,vh)=>{const f=s.el.querySelector('.pf-scene');if(!f)return;
  const r=f.getBoundingClientRect(),p=vh===0?1:clamp((vh*.98-r.top)/(vh*.55));f.style.setProperty('--clear',p.toFixed(3))};
const progress=(s,vh)=>{
  const at=(q)=>s.el.querySelector(q).getBoundingClientRect();
  if(s.kind==='week'){const r=at('.rv-glasses');return clamp((vh*.96-r.top)/(Math.min(r.height,vh*.6)*.72+Math.min(vh*.16,r.height*.4)))}
  if(s.kind==='street'){const r=at('.rv-houses');return clamp((vh-r.top-r.height*.5)/(r.height*.46))}
  if(s.kind==='room'){const r=at('.pf-told');return clamp((vh*.97-r.top)/(r.height*.92))}
  const r=s.el.getBoundingClientRect();return clamp((vh*.95-r.top)/(vh*.4));
};
let due=false;
const frame=()=>{due=false;const vh=innerHeight,quiet=still();
  scenes.forEach(s=>{s.el.classList.toggle('rv-live',!quiet);
    if(quiet){show(s,1);focus(s,0);return}
    const r=s.el.getBoundingClientRect();if(r.bottom<-vh||r.top>vh*2)return;show(s,progress(s,vh));focus(s,vh)});
};
const ask=()=>{if(!due){due=true;requestAnimationFrame(frame)}};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);addEventListener('load',ask);mq.addEventListener('change',ask);
new MutationObserver(ask).observe(root,{attributes:true,attributeFilter:['class']});
frame();
})();
