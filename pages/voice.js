'use strict';
const $=id=>document.getElementById(id);
const copy={
fly:['Fly me','मुझे उड़ाएं'],
flightTitle:['Draw with stars','तारों से चित्र बनाएं'],
trace:['Tap the stars or slide your finger across them.','तारों को छुएं या उन पर उंगली फिराएं।'],
freeHint:['Tap or drag in the sky to draw your own flight path.','अपना रास्ता बनाने के लिए आसमान में उंगली चलाएं।'],
shapes:[['Kite','Heart','Book','Free flight'],['पतंग','दिल','किताब','खुली उड़ान']],
discovered:[['Your kite is flying!','A heart in the sky!','A book of stars!'],['आपकी पतंग उड़ रही है!','आसमान में एक दिल!','तारों की किताब!']],
restart:['Start again','फिर से शुरू करें'],
toBox:['Back to Voice Box','संदेश पेटी पर लौटें'],
star:['Star','तारा'],
home:['Back to school website','स्कूल की वेबसाइट पर वापस जाएं'],school:['Kheema Bisht Inter College','खीमा बिष्ट इंटर कॉलेज'],
headline:['Your voice\nmatters.','आपकी बात\nज़रूरी है।'],
sub:['Tell us what happened, share an idea or thank someone.','अपनी परेशानी बताएं, सुझाव दें या किसी को धन्यवाद दें।'],
title:['Contact the school','स्कूल से संपर्क करें'],
purpose:['Use the contact form to send a complaint, a suggestion or a thank-you message.','शिकायत, सुझाव या धन्यवाद भेजने के लिए संपर्क फ़ॉर्म का उपयोग करें।'],
identity:['The form requires your name and email address. Anonymous messages and private replies are unavailable.','फ़ॉर्म में अपना नाम और ईमेल पता देना ज़रूरी है। बिना नाम के संदेश भेजने और निजी जवाब पढ़ने की सुविधा उपलब्ध नहीं है।'],
contact:['Open the contact form','संपर्क फ़ॉर्म खोलें'],
urgent:['In immediate danger? Tell a trusted adult now. Do not wait for a reply.','अभी ख़तरा है? तुरंत किसी भरोसेमंद बड़े को बताएं। जवाब का इंतज़ार न करें।'],
close:['Close','बंद करें']
};
let lang=0;
const t=key=>copy[key][lang];
function setLanguage(value){
 lang=value;
 document.documentElement.lang=lang?'hi':'en';
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
 $('en').setAttribute('aria-pressed',String(!lang));
 $('hi').setAttribute('aria-pressed',String(!!lang));
}
try{lang=Number(localStorage.getItem('site-lang')==='hi')}catch{}
setLanguage(lang);
for(const key of ['hi','en'])$(key).onclick=()=>{
 setLanguage(Number(key==='hi'));
 try{localStorage.setItem('site-lang',key)}catch{}
};
