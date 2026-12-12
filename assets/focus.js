/* A virtual keyboard can shrink the visual viewport without resizing the page.
   Reposition only an active field that falls outside the available space. */
(() => {
  const vv=window.visualViewport;
  let frame=0;
  function reveal(){
    frame=0;
    const field=document.activeElement;
    if(!field?.matches('input:not([type=checkbox],[type=radio],[type=file],[type=hidden]),textarea,select'))return;
    if(field.closest('dialog') || (vv && vv.scale>1.05))return;
    const available=vv?vv.height:innerHeight;
    if(available>560||innerWidth>960)return;
    const rect=field.getBoundingClientRect();
    if(!rect.height)return;
    const header=document.querySelector('.site-header');
    const top=(vv?vv.offsetTop:0);
    const first=Math.max(header?.getBoundingClientRect().bottom||0,top)+16;
    const last=top+available-28;
    const delta=rect.height>last-first ? rect.top-first :
       rect.bottom>last ? rect.bottom-last : rect.top<first ? rect.top-first : 0;
    if(Math.abs(delta)>1)window.scrollBy({top:delta,behavior:'instant'});
  }
  function queue(){if(!frame)frame=requestAnimationFrame(reveal)}
  document.addEventListener('focusin',queue);
  window.addEventListener('resize',queue,{passive:true});
  vv?.addEventListener('resize',queue,{passive:true});
})();
