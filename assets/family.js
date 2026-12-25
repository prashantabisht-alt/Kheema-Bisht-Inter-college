/* Bilingual family page controls. */
(() => {
  'use strict';
  const d=document, qs=(s,el=d)=>el.querySelector(s), all=(s,el=d)=>[...el.querySelectorAll(s)];
  const lang=()=>d.documentElement.lang==='hi'?'hi':'en';
  const tr=(en,hi)=>lang()==='hi'?hi:en;
  const languageUpdates=[];
  const voiceLinks=all('a[data-voice-box]');
  if(voiceLinks.length){
    const voiceURL=voiceLinks[0].href;
    languageUpdates.push(()=>{
      const href=voiceURL+(lang()==='hi'?'?lang=hi':'');
      voiceLinks.forEach(link=>{if(link.href!==href)link.href=href});
    });
  }
  function translate(){
    all('[data-family-hi]').forEach(el=>{
      if(!el.dataset.familyEn)el.dataset.familyEn=el.textContent;
      el.textContent=tr(el.dataset.familyEn,el.dataset.familyHi);
    });
    languageUpdates.forEach(update=>update());
  }
  const paper=qs('#documents');
  const wide=matchMedia('(min-width:1100px)');
  function showList(){
    if(!paper||location.hash!=='#documents')return;
    paper.hidden=false;
    paper.open=true;
    qs('summary',paper).focus({preventScroll:true});
    paper.scrollIntoView({block:'start',behavior:'instant'});
  }
  if(paper){
    addEventListener('hashchange',showList);
    const rail=qs('.adm-steps'),slot=paper.parentElement;
    const toggle=qs('a[href="#documents"]').cloneNode(true);
    toggle.className='family-link inline-link';toggle.hidden=true;
    slot.append(toggle);
    function placeList(){
      if(wide.matches){
        rail.after(paper);
        paper.hidden=!paper.open;
      }else{
        slot.append(paper);
        paper.hidden=false;
      }
      toggle.hidden=!wide.matches;
      requestAnimationFrame(()=>rail.__kbfxBus?.refresh?.());
    }
    placeList();
    paper.addEventListener('toggle',()=>{
      if(wide.matches&&!paper.open){
        if(paper.contains(d.activeElement))toggle.focus({preventScroll:true});
        paper.hidden=true;
      }
      requestAnimationFrame(()=>rail.__kbfxBus?.refresh?.());
    });
    wide.addEventListener('change',placeList);
    all('a[href="#documents"]').forEach(link=>link.addEventListener('click',e=>{
      if(location.hash==='#documents'){e.preventDefault();showList()}
    }));
    if(location.hash==='#documents') requestAnimationFrame(showList);
  }
  const showMap=qs('#show-location');
  if(showMap){
    const map=qs('iframe[data-map-url]');
    showMap.onclick=()=>{
      map.src=map.dataset.mapUrl;
      map.hidden=false;
      qs('.map-cover').hidden=true;
      map.focus({preventScroll:true});
    };
    languageUpdates.push(()=>{map.title=tr('School location map','स्कूल का नक्शा')});
  }
  const copy=qs('#copy-school-address');
  if(copy){
    const address=qs('#visit address'), result=qs('#address-result');
    copy.onclick=async()=>{
      try{
        await navigator.clipboard.writeText(address.textContent.trim());
        result.textContent=tr('Address copied.','पता कॉपी हो गया।');
      }catch{
        const range=d.createRange();range.selectNodeContents(address);const sel=getSelection();
        if(sel){sel.removeAllRanges();sel.addRange(range)}
        result.textContent=tr('Select the address and use Copy.','पता चुनें और कॉपी करें।');
      }
    };
    languageUpdates.push(()=>{result.textContent=''});
  }
  // Public telephone numbers use groups of five. Keep the original tel: links.
  all('.reach-number a[href^="tel:"], .fee-line--call a[href^="tel:"]').forEach(link=>{
    const v=link.textContent.trim();
    if(/^\d{10}$/.test(v))link.textContent=v.slice(0,5)+' '+v.slice(5);
  });

  // Keep the existing form handler and endpoint for valid submissions.
  const form=qs('#admission-form,#contact-form');
  if(form){
    const fields=all('.family-field :is(input,textarea,select)',form);

    function message(field){
      const value=field.value.trim();
      if(!value&&field.required){
        if(field.tagName==='SELECT') return tr('Select a class.','कक्षा चुनें।');
        if(field.type==='email')return tr('Enter an email address.','ईमेल पता लिखें।');
        if(field.type==='tel')return tr('Enter a phone number.','फ़ोन नंबर लिखें।');
        if(field.name==='message')return tr('Write a message.','संदेश लिखें।');
        return tr('Enter a name.','नाम लिखें।');
      }
      if(field.validity.typeMismatch)return tr('Check the email address.','ईमेल पता जाँचें।');
      if(value&&field.type==='tel'){
        const digits=value.replace(/[\s().-]/g,'');
        if(!/^(?:(?:\+?91|0)?\d{10}|\+[1-9]\d{6,14})$/.test(digits))return tr('Enter 10 digits or include the country code.','10 अंक लिखें या देश का कोड जोड़ें।');
      }
      return '';
    }
    function check(field){
      const problem=message(field);
      const hint=d.getElementById(field.id+'-hint');
      hint.hidden=!problem;hint.textContent=problem;
      field.setCustomValidity(problem);
      if(problem)field.setAttribute('aria-invalid','true');
      else field.removeAttribute('aria-invalid');
      return !problem;
    }
    form.noValidate=true;
    fields.forEach(field=>{
      field.addEventListener('blur',()=>check(field));
      field.addEventListener('input',()=>{

        if(field.getAttribute('aria-invalid')==='true'||field.validity.customError)check(field);
      });
    });
    form.addEventListener('submit',e=>{
      const invalid=fields.filter(field=>!check(field));
      if(invalid.length){
        e.preventDefault();
        e.stopImmediatePropagation();
        invalid[0].focus();
      }
    },true);
    languageUpdates.push(()=>{
      fields.forEach(field=>{if(field.validity.customError)check(field)});
    });
  }
  // Keep all search text and every result in this tab. No URL parameters.
  function normal(text){
    return text.normalize('NFD').replace(/\u093c/g,'').normalize('NFC').toLocaleLowerCase('en-IN').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
  }
  const merit=qs('.rs-table'),tools=qs('#merit-tools');
  if(merit&&tools){
    const rows=all('tbody tr',merit),exam=qs('#merit-class'),year=qs('#merit-year'),summary=qs('#match-count'),clear=qs('#clear-merit');
    const headings=all('thead th',merit);
    const sessions=[...new Set(rows.map(row=>row.cells[2].textContent.trim()))].sort().reverse();
    sessions.forEach(y=>year.add(new Option(y,y)));
    // Preserve the table semantics when CSS reflows rows for a narrow screen.
    merit.setAttribute('role','table');
    all('tbody,thead',merit).forEach(el=>el.setAttribute('role','rowgroup'));
    all('tr',merit).forEach(row=>row.setAttribute('role','row'));
    headings.forEach(cell=>cell.setAttribute('role','columnheader'));
    rows.forEach(row=>Array.from(row.cells).forEach((cell,i)=>{
       cell.setAttribute('role',i?'cell':'rowheader');
    }));
    const match=()=>{
      let n=0;
      rows.forEach(row=>{
        const ok=(!exam.value||exam.value===row.cells[1].dataset.i18n)&&
          (!year.value||year.value===row.cells[2].textContent.trim());
        row.hidden=!ok;if(ok)n++;
      });
      clear.disabled=!(exam.value||year.value);
      summary.textContent=n?tr('Showing '+n+' of '+rows.length+' entries',rows.length+' में से '+n+' प्रविष्टियां'):
        tr('No matching entries. Try another class or session.','कोई परिणाम नहीं मिला। दूसरी कक्षा या सत्र चुनें।');
      qs('.rs-ledger').hidden=!n;
    };
    function relabel(){
      rows.forEach(row=>Array.from(row.cells).forEach((cell,i)=>{
        cell.dataset.column=headings[i].textContent.trim();
      }));
      match();
    }
    [exam,year].forEach(input=>input.addEventListener('input',match));
    clear.onclick=()=>{exam.value='';year.value='';match();exam.focus({preventScroll:true})};
    languageUpdates.push(relabel);
    tools.hidden=false;
  }
  const question=qs('#question');
  if(question){
    const list=all('.faq-item'),status=qs('#faq-count'),clear=qs('#clear-search');
    // Words parents type, next to the words the answers use.
    const alike=[['फीस','शुल्क'],['बस','वैन','गाड़ी','परिवहन'],['एडमिशन','दाखिला','प्रवेश'],['ड्रेस','वर्दी','यूनिफॉर्म'],['टाइम','टाइमिंग','समय'],['फोन','नंबर','संपर्क'],
      ['fee','fees'],['bus','van','transport'],['dress','uniform'],['time','timing','timings'],['admission','admissions'],['phone','number','contact']].map(set=>set.map(normal));
    const found=(allText,word)=>allText.includes(word)||alike.some(set=>set.includes(word)&&set.some(other=>allText.includes(other)));
    const update=()=>{
      const text=normal(question.value), words=text.split(' ');
      let matches=0;
      for(const item of list){
        const allText=normal(item.textContent);
        item.hidden=!!text&&!words.every(q=>found(allText,q));
        if(!item.hidden)matches++;
      }
      status.textContent=!text?'':matches?tr('Showing '+matches+' of '+list.length+' questions',list.length+' में से '+matches+' प्रश्न'):
        tr('No matches. Try another word.','कोई परिणाम नहीं मिला। कोई दूसरा शब्द लिखें।');
      clear.parentElement.hidden=!question.value;
    };
    const reset=()=>{question.value='';update()};
    question.oninput=update;
    clear.onclick=()=>{reset();question.focus({preventScroll:true})};
    languageUpdates.push(()=>{
      question.placeholder=tr('Try fees, transport or timings','फ़ीस, बस या समय लिखें');
      reset();
    });
    addEventListener('hashchange',()=>{
      if(!location.hash.startsWith('#faq-'))return;
      reset();
      const item=d.getElementById(location.hash.slice(1));
      if(item?.matches('details.faq-item')){item.open=true;item.scrollIntoView({block:'start'})}
    });
    qs('.question-search').hidden=false;
  }

  // Let the fixed contact controls yield when a field, table or action is underneath.
  const fixed=all('.back-to-top,.whatsapp-float');
  if(fixed.length && 'IntersectionObserver' in window){
    const sensitive=all('.nursery-slider,main form,main .adm-steps,main .fee-way-action,main .family-actions,.paper-list,main .visit-links,.reach-wa,.rs-ledger,.merit-tools,.question-search,main .faq-list,main .letter-links,main #news-list,main #gallery-root,main .gal-videos .video-gallery-grid,main .gallery-load-more,main .table-wrap,main .button-row:not(.hero-actions)');
    let observer,updateID;
    const reset=()=>{
      observer?.disconnect();
      const bottomStrip=Math.max(0,innerHeight-152);
      const leftBand=Math.max(0,innerWidth-(innerWidth<960?85:176));
      const blocking=new Set();
      observer=new IntersectionObserver(entries=>{
        for(const entry of entries){
          if(entry.isIntersecting)blocking.add(entry.target);
          else blocking.delete(entry.target);
        }
        d.body.classList.toggle('family-near-action',blocking.size>0);
      },{rootMargin:'-'+bottomStrip+'px 0px 0px -'+leftBand+'px'});
      sensitive.forEach(el=>observer.observe(el));
    };
    reset();
    addEventListener('resize',()=>{cancelAnimationFrame(updateID);updateID=requestAnimationFrame(reset)},{passive:true});
  }

  new MutationObserver(translate).observe(d.documentElement,{attributes:true,attributeFilter:['lang']});
  translate();
})();
