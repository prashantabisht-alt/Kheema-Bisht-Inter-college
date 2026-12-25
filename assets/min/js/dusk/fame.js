/*! Kheema Bisht Inter College: Dusk, the halls of fame (fame.js)
 *
 * Used by pages/results.html and pages/results-2026.html. Load deferred, after
 * dusk/core.js:
 *   <script src="../assets/js/dusk/fame.js" defer><\/script>
 * Pairs with the "Light and motion" part of assets/css/theme-c-g4.css. Adds
 * light and touch only: no words, no links, no tab stops. The page is complete
 * without this file (the twenty windows, the niche and the ring are plain CSS).
 *
 * WHAT IT DOES
 *   numbers         every figure marked data-kb-roll rolls when it comes into
 *                   view, but only when it starts below the first screen, so
 *                   nothing on the first screen ever changes.
 *   halo            (results 2026) the ring round the lead portrait turns once
 *                   when the portrait comes into view.
 *   one celebration (results 2026) the first click or tap on the lead portrait
 *                   in a browser session releases one burst of gold leaf.
 *   sheen           NEW tags and the centum note: one pass after they are in view.
 *   buttons         the primary button of the closing band leans toward a mouse.
 */(function(r,d){"use strict";var o=r.KB;if(!o||!o.gate||r.__kbFame)return;r.__kbFame=1;var a=o.gate;function g(t,e){return(e||d).querySelector(t)}function b(t,e){return[].slice.call((e||d).querySelectorAll(t))}function E(){if(!a.motion)return;var t=r.innerHeight,e=[],u=0,h=a.touch?4:8,f;if(b("[data-kb-roll]").forEach(function(n){var i=n.getBoundingClientRect();(i.width||i.height)&&i.top>=t&&e.push(n)}),!e.length)return;function l(n){var i=(n.textContent.match(/\d/g)||[]).length,s=(parseFloat(n.getAttribute("data-fx-duration"))||1500)+(parseFloat(n.getAttribute("data-fx-stagger"))||160)*i+200;n.setAttribute("data-kb-odo",""),o.scan(n.parentNode),o.inView(n,function(){u++,setTimeout(function(){u--},s)},{ratio:.4})}if(!r.IntersectionObserver){e.forEach(l);return}f=new IntersectionObserver(function(n){n.forEach(function(i){if(i.isIntersecting){var s=i.boundingClientRect;f.unobserve(i.target),u<h&&(s.top>=r.innerHeight||s.bottom<=0||s.left>=r.innerWidth||s.right<=0)&&l(i.target)}})},{rootMargin:a.touch?"30%":"50% 30%"}),e.forEach(function(n){f.observe(n)})}function y(){var t=g(".kb-halo");!t||!a.motion||o.inView(t,function(e){e.classList.add("is-turning")},{ratio:.5})}function A(){var t=g(".rs26-lead"),e=t&&g(".rs26-lead-photo",t),u=t&&g(".kb-halo",t);if(!(!e||!u||!a.motion)){var h="lead-leaf",f=!1;try{f=!!r.sessionStorage.getItem("kb1:"+h)}catch{}f||(u.classList.add("can-burst"),e.addEventListener("click",function l(n){if(e.removeEventListener("click",l),u.classList.remove("can-burst"),!!o.once(h)){var i=n.clientX,s=n.clientY;o.load("petals").then(function(m){if(m){var c=d.createElement("i"),v,k;if(c.className="rs26-petals kb-deco",c.setAttribute("aria-hidden","true"),t.appendChild(c),k=m.init(c,{preset:"gold",count:16,trail:0,z:2}),!k){c.remove();return}v=c.getBoundingClientRect(),r.requestAnimationFrame(function(){r.requestAnimationFrame(function(){m.burst(c,i-v.left,s-v.top,16)})}),setTimeout(function(){m.destroy(c),c.remove()},6500)}},function(){})}}))}}function F(){a.motion&&b(".new-tag, .rs26-note").forEach(function(t){o.inView(t,function(e){e.classList.add("is-sheen")},{ratio:1})})}function L(){var t=r.KBFX&&r.KBFX.magnetic;!t||!a.fine||!a.motion||a.lite||b(".rs-cta .btn-primary, .rs26-closing .btn-primary").forEach(function(e){t.init(e,{pull:6,reach:70,sweep:"rgba(255,255,255,.22)"})})}E();function p(){y(),A(),F(),L()}o.ready?p():d.addEventListener("kb:ready",p)})(window,document);
