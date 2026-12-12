/* Mobile album picker. Keep the existing gallery, bilingual captions and viewer. */
(() => {
  const root=document.querySelector('#gallery-root');
  if(!root)return;
  const lang=()=>document.documentElement.lang==='hi';
  const ctrl=document.querySelector('#album-pick');
  if(!ctrl)return;
  const chooser=ctrl.querySelector('select');
  const prev=ctrl.querySelector('[data-album-prev]'), next=ctrl.querySelector('[data-album-next]');
  const tabs=()=>Array.from(root.querySelectorAll('.gallery-tab'));
  const photos=document.querySelector('#tab-photos');
  const bar=document.querySelector('.gal-switch-band');
  const modeTabs=Array.from(document.querySelectorAll('.gallery-mode-tab'));
  function arrows(e,buttons){
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    const index=buttons.indexOf(e.target);
    if(index<0||e.defaultPrevented)return;
    e.preventDefault();
    const idx=e.key==='Home'?0:e.key==='End'?buttons.length-1:
      (index+(e.key==='ArrowLeft'?-1:1)+buttons.length)%buttons.length;
    buttons[idx].focus({preventScroll:true});
    buttons[idx].click();
  }
  document.querySelector('#gallery-mode-tabs').addEventListener('keydown',e=>arrows(e,modeTabs));
  function start(){
    const row=root.querySelector('.gallery-tabs'), buttons=tabs();
    const wrap=root.querySelector('.gallery-grid-wrap');
    if(!row||!buttons.length||!wrap)return;
    ready.disconnect();
    row.before(ctrl);
    ctrl.hidden=false;
    wrap.id='photo-album';
    wrap.setAttribute('role','tabpanel');
    buttons.forEach((button,index)=>{
      button.id='photos-'+button.dataset.category;
      button.setAttribute('aria-controls',wrap.id);
      chooser.add(new Option('',button.dataset.category));
      button.addEventListener('click',()=>{
        reflect();
        const header=document.querySelector('.site-header');
        if(root.getBoundingClientRect().top<header.offsetHeight-6){
          // A short album may be much shorter than the previous scroll position.
          root.scrollIntoView({block:'start',behavior:'instant'});
        }
      });
    });
    root.classList.add('has-albums');
    function reflect(){
      const current=buttons.findIndex(b=>b.classList.contains('active'));
      if(current<0)return;
      chooser.selectedIndex=current;
      prev.disabled=current===0;
      next.disabled=current===buttons.length-1;
      wrap.setAttribute('aria-labelledby',buttons[current].id);
      buttons.forEach((b,i)=>b.tabIndex=i===current?0:-1);
    }
    function labels(){
      row.setAttribute('aria-label',lang()?'फ़ोटो एल्बम':'Photo albums');
      document.querySelector('#gallery-mode-tabs').setAttribute('aria-label',lang()?'फ़ोटो और वीडियो':'Photos and videos');
      prev.setAttribute('aria-label',lang()?'पिछला एल्बम':'Previous album');
      next.setAttribute('aria-label',lang()?'अगला एल्बम':'Next album');
      for(const [i,b] of buttons.entries()){
        const name=b.firstChild.textContent.trim();
        chooser.options[i].textContent=name+' ('+b.dataset.count+')';
      }
      for(const [selector,english,hindi] of [
        ['#lightbox','Photo viewer','फ़ोटो देखें'],['.lightbox-close','Close photo viewer','फ़ोटो बंद करें'],
        ['.lightbox-prev','Previous photo','पिछली फ़ोटो'],['.lightbox-next','Next photo','अगली फ़ोटो']
      ]){
        const el=document.querySelector(selector);
        if(el)el.setAttribute('aria-label',lang()?hindi:english);
      }
      reflect();
    }
    labels();
    new MutationObserver(labels).observe(row,{childList:true,subtree:true});
    row.addEventListener('keydown',e=>arrows(e,buttons));
    chooser.onchange=()=>buttons[chooser.selectedIndex].click();
    prev.onclick=()=>buttons[chooser.selectedIndex-1]?.click();
    next.onclick=()=>buttons[chooser.selectedIndex+1]?.click();
    // Use fragment links for specific albums. No change to lightbox Back behaviour.
    function openLink(){
      if(location.hash==='#videos'){
        if(!document.querySelector('#tab-videos').classList.contains('active'))document.querySelector('#tab-videos').click();
        bar.scrollIntoView({block:'start',behavior:'instant'});return;
      }
      const key=location.hash.slice(1);
      if(!key.startsWith('album-'))return;
      const pick=buttons.find(b=>b.dataset.category===key.slice(6));
      if(!pick)return;
      if(!photos.classList.contains('active'))photos.click();
      pick.click();
      bar.scrollIntoView({block:'start',behavior:'instant'});
    }
    addEventListener('hashchange',openLink);
    openLink();
  }
  const ready=new MutationObserver(start);
  ready.observe(root,{childList:true});start();
})();
