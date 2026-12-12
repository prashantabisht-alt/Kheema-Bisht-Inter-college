// A quiet, optional game. No time limit. No connection to the message or its code.
(() => {
 const routes=[
  {dots:[[192,23],[257,86],[187,148],[111,83],[150,182],[100,168],[62,203]],
   lines:[[0,1],[1,2],[2,3],[3,0],[0,2],[1,3],[2,4],[4,5],[5,6]]},
  {dots:[[180,71],[128,31],[71,48],[53,103],[108,153],[180,207],[252,153],[307,103],[289,48],[232,31]],
   lines:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,0]]},
  {dots:[[180,71],[120,39],[51,36],[51,166],[119,169],[180,201],[241,169],[309,166],[309,36],[240,39]],
   lines:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,0],[0,5]]}
 ];
 const dialog=$('flight'),air=$('air'),plane=$('glider'),hint=$('flightHint');
 let choice=0,lit=new Set(),last=null,pointer=null,points=[],path=null;
 const ns='http://www.w3.org/2000/svg';
 const replay=$('replay');
 let playback=0;
 function stop(){
   cancelAnimationFrame(playback);playback=0;
   replay.textContent=lang?'फिर उड़ाएं':'Fly my route';
 }
 replay.onclick=()=>{
   if(playback){stop();return}
   // Use the actual distances along each stroke for an even flight speed.
   const strokes=[...$('trail').children].map(el=>({el,len:el.getTotalLength()}));
   const total=strokes.reduce((sum,x)=>sum+x.len,0);
   if(!total)return;
   replay.textContent=lang?'रोकें':'Stop';
   const start=performance.now(),duration=Math.min(7500,Math.max(1400,total*5));
   function tick(now){
     const u=Math.min(1,Math.max(0,(now-start)/duration));
     let distance=u*total;
     for(const s of strokes){
       if(distance<=s.len||s===strokes[strokes.length-1]){
         const pt=s.el.getPointAtLength(distance);move(pt.x,pt.y);break;
       }
       distance-=s.len;
     }
     if(u<1)playback=requestAnimationFrame(tick);else stop();
   }
   playback=requestAnimationFrame(tick);
 };
 function locate(el,x,y){
   el.style.left=(100*x/360)+'%';el.style.top=(100*y/230)+'%';
 }
 function move(x,y){
   if(last) {
     const angle=Math.atan2(y-last[1],x-last[0])*180/Math.PI;
     plane.style.rotate=(angle+36)+'deg';
   } else plane.style.rotate='-6deg';
   locate(plane,x,y);last=[x,y];
 }
 function stroke(parent,d){
   const l=document.createElementNS(ns,'path');l.setAttribute('d',d);parent.append(l);return l;
 }
 function edges(){
   const route=routes[choice];
   $('guides').replaceChildren();$('trail').replaceChildren();
   route.lines.forEach(([a,b])=>{
     const on=lit.has(a)&&lit.has(b);
     stroke($(on?'trail':'guides'),'M'+route.dots[a]+'L'+route.dots[b]);
   });
 }
 function light(i){
   const route=routes[choice];
   if(!route||lit.has(i)) return;
   lit.add(i);
   const b=$('lights').children[i];
   b.setAttribute('aria-pressed','true');
   move(...route.dots[i]);
   edges();
   const done=lit.size===route.dots.length;
   hint.textContent=(done?t('discovered')[choice]:t('trace'))+'  '+lit.size+'/'+route.dots.length;
   if(done)air.classList.add('complete');
 }
 function restart(){
   stop();replay.hidden=choice!==3;replay.disabled=true;
   pointer=null;lit.clear();last=null;points=[];path=null;
   $('lights').replaceChildren();$('trail').replaceChildren();$('guides').replaceChildren();
   air.classList.remove('complete');
   const route=routes[choice];
   Array.from($('routes').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===choice)));
   air.classList.toggle('free',!route);
   move(29,204);
   if(!route){
     hint.textContent=t('freeHint');
     const pen=document.createElement('button');
     pen.className='pen';pen.type='button';pen.setAttribute('aria-label',lang?'तीर वाली कुंजियों से चित्र बनाएं':'Use arrow keys to draw');
     pen.onkeydown=e=>{
       const dir={ArrowUp:[0,-10],ArrowDown:[0,10],ArrowLeft:[-10,0],ArrowRight:[10,0]}[e.key];
       if(!dir)return;
       e.preventDefault();if(!path)point(...last);
       point(Math.min(350,Math.max(10,last[0]+dir[0])),Math.min(220,Math.max(10,last[1]+dir[1])));
     };
     $('lights').append(pen);return;
   }
   hint.textContent=t('trace')+'  0/'+route.dots.length;
   route.dots.forEach(([x,y],i)=>{
     const b=document.createElement('button');b.type='button';locate(b,x,y);
     b.setAttribute('aria-label',t('star')+' '+(i+1));b.setAttribute('aria-pressed','false');
     b.onclick=()=>light(i);$('lights').append(b);
   });
   edges();
 }
 // Keep strokes in the dialog only. Cap the work for a long drawing session.
 function point(x,y){
   if(playback)stop();
   if(!path){
     if($('trail').childElementCount>=30)$('trail').firstElementChild.remove();
     const begin=$('trail').childElementCount?last:[x,y];
     path=stroke($('trail'),'M'+begin+'L'+x+','+y+'l.2 .2'); points=[begin,[x,y]];
   }else{
     if(Math.hypot(x-last[0],y-last[1])<2)return;
     replay.disabled=false;points.push([x,y]);
     path.setAttribute('d','M'+points.join('L'));
     if(points.length>240)path=null;
   }
   move(x,y);
 }
 function touch(e){
   const r=air.getBoundingClientRect();
   const x=(e.clientX-r.left)*360/r.width,y=(e.clientY-r.top)*230/r.height;
   if(x<0||y<0||x>360||y>230)return;
   if(choice===3){point(x,y);return}
   const route=routes[choice];
   let nearest=-1,d=23;
   route.dots.forEach(([a,b],i)=>{
     const delta=Math.hypot((x-a)*r.width/360,(y-b)*r.height/230);
     if(delta<d){d=delta;nearest=i}
   });
   if(nearest!==-1)light(nearest);
 }
 air.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   pointer=e.pointerId;air.setPointerCapture(pointer);touch(e);
 };
 air.onpointermove=e=>{if(pointer===e.pointerId)touch(e)};
 air.onlostpointercapture=()=>{pointer=null};
 $('fly').onclick=()=>{
   $('routes').replaceChildren();
   t('shapes').forEach((name,i)=>{
     const b=document.createElement('button');b.type='button';b.textContent=name;
     b.onclick=()=>{choice=i;restart()};$('routes').append(b);
   });
   $('land').setAttribute('aria-label',t('close'));
   $('again').textContent='↺  '+t('restart');$('finish').textContent=t('toBox');
   restart();dialog.showModal();
 };
 $('again').onclick=restart;
 $('land').onclick=$('finish').onclick=()=>dialog.close();
 dialog.onclose=()=>{choice=0;restart()};
})();
