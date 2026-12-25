/*! Kheema Bisht Inter College: Dusk, home page (home.js)
 *
 * Load deferred, after dusk/core.js:
 *   <script src="assets/js/dusk/home.js" defer><\/script>
 * Pairs with assets/css/theme-c-home-fx.css. Adds touch and light only: no
 * words, no links, no tab stops. Everything the page shows is in the markup
 * and the engine attributes; if this file never loads, nothing is hidden.
 *
 * WHAT IT DOES
 *   numbers         the scores and fact chips marked data-kb-roll roll when they
 *                   come into view, but only when they start below the first
 *                   screen (see rolls below).
 *   nursery swipe   a sideways drag over 40 px on the nursery photos clicks the
 *                   existing arrows (an up or down drag still scrolls the page).
 *                   The testimonial carousel already swipes in main.js.
 *   buttons         the primary buttons of the hero, the hall of fame and the
 *                   helpdesk band lean toward a mouse pointer (KBFX.magnetic).
 *   NEW tags        one sheen pass, 1.2 s after a tag has come into view.
 *   ink nudge       makes the quick-information icons draw (see inkNudge below).
 */(function(r,d){"use strict";var c=r.KB;if(!c||!c.gate||r.__kbHome)return;r.__kbHome=1;var o=c.gate,b={passive:!0};function g(t,n){return(n||d).querySelector(t)}function s(t,n){return[].slice.call((n||d).querySelectorAll(t))}function A(){if(!o.motion)return;var t=r.innerHeight,n=[],a=0,l=o.touch?4:8,m;if(s("[data-kb-roll]").forEach(function(e){var i=e.getBoundingClientRect();(i.width||i.height)&&i.top>=t&&n.push(e)}),!n.length)return;function L(e){var i=(e.textContent.match(/\d/g)||[]).length,u=(parseFloat(e.getAttribute("data-fx-duration"))||1500)+(parseFloat(e.getAttribute("data-fx-stagger"))||160)*i+200;e.setAttribute("data-kb-odo",""),c.scan(e.parentNode),c.inView(e,function(){a++,setTimeout(function(){a--},u)},{ratio:.4})}if(!r.IntersectionObserver){n.forEach(L);return}m=new IntersectionObserver(function(e){e.forEach(function(i){if(i.isIntersecting){var u=i.boundingClientRect;m.unobserve(i.target),a<l&&(u.top>=r.innerHeight||u.bottom<=0||u.left>=r.innerWidth||u.right<=0)&&L(i.target)}})},{rootMargin:o.touch?"30%":"50% 30%"}),n.forEach(function(e){m.observe(e)})}var h=g(".nursery-slider"),v=g(".nursery-prev"),p=g(".nursery-next");if(h&&v&&p){var E=0,k=0,y=0,f=!1;h.addEventListener("touchstart",function(t){var n=t.touches[0];f=t.touches.length===1&&!t.target.closest("button"),f&&(E=n.clientX,k=n.clientY,y=t.timeStamp)},b),h.addEventListener("touchend",function(t){if(f){f=!1;var n=t.changedTouches[0],a=n.clientX-E,l=n.clientY-k;Math.abs(a)>40&&Math.abs(a)>1.7*Math.abs(l)&&t.timeStamp-y<800&&(a<0?p:v).click()}},b),h.addEventListener("touchcancel",function(){f=!1},b)}function S(){var t=r.KBFX&&r.KBFX.magnetic;!t||!o.fine||!o.motion||o.lite||s(".hero-actions .btn-primary, .fame-cta .btn-primary, .helpdesk-band .btn-primary").forEach(function(n){t.init(n,{pull:6,reach:70,sweep:"rgba(255,255,255,.22)"})})}function x(){o.motion&&s(".new-tag").forEach(function(t){c.inView(t,function(n){n.classList.add("is-sheen")},{ratio:1})})}function B(){!o.motion||!r.MutationObserver||s("[data-kb-ink].kb-arm").forEach(function(t){var n=new MutationObserver(function(){t.classList.contains("is-in")&&(n.disconnect(),s("[pathLength]",t).forEach(function(a){a.style.setProperty("--kb-n","1")}))});n.observe(t,{attributes:!0,attributeFilter:["class"]})})}A();function M(){S(),x(),B()}c.ready?M():d.addEventListener("kb:ready",M)})(window,document);
