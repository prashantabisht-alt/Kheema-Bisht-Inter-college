// Give the existing horizontal notice strip a clear, keyboard-accessible control.
(() => {
 const bar=document.querySelector('.announcement-bar'),track=bar?.querySelector('.announcement-track');
 if(!track)return;
 const items=[...track.querySelectorAll('span:not(.c-rep)')];
 if(items.length<2)return;
 const control=document.createElement('button');
 control.type='button';control.className='next-note';
 control.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m9 5 7 7-7 7"/></svg>';
 const narrow=matchMedia('(max-width:1099px)');
 let active=0;
 const labels=()=>{
   const hi=document.documentElement.lang==='hi';
   const prev=active===items.length-1;
   const name=prev?(hi?'पिछली सूचना':'Previous notice'):(hi?'अगली सूचना':'Next notice');
   control.setAttribute('aria-label',name);control.title=name;
   control.classList.toggle('previous',prev);
 };
 const sync=()=>{
   if(!narrow.matches){active=0;return}
   const index=Math.max(0,Math.min(items.length-1,Math.round(track.scrollLeft/Math.max(1,track.clientWidth))));
   if(index!==active){active=index;labels()}
 };
 control.onclick=()=>{
   const next=active===items.length-1?0:active+1;
   track.scrollTo({left:next*track.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
 };
 track.addEventListener('scroll',sync,{passive:true});
 new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 bar.append(control);bar.classList.add('has-notices');labels();
})();

/* Leave the original campus framing intact at the default font size. Add sky
   above the photograph when translations or larger text use an extra line. */
(() => {
  const hero=document.querySelector('.home .hero');
  const top=hero?.querySelector('.school-intro');
  const grid=hero?.querySelector('.hero-grid');
  if(!top||!grid||!window.ResizeObserver)return;
  const resize=()=>{
    hero.style.setProperty('--kb-school-height',Math.ceil(top.offsetHeight)+'px');
    hero.style.setProperty('--kb-grid-height',Math.ceil(grid.offsetHeight)+'px');
  };
  const measure=new ResizeObserver(resize);
  measure.observe(top);measure.observe(grid);resize();
})();
