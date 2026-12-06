/* حركات اختارها المالك 2026-12-06: ختام الأذكار، وانزلاق خط القسم في الشريط السفلي، وظهور بطاقات الرئيسية الظاهرة */
function rmOn(){return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
/* ختام الأذكار: بعد آخر ذكر في قسم من الأذكار (لا الأدعية) */
function rdDone(){if(!RS||!/^\/adhkar\//.test(RS.base)||document.getElementById('dnov'))return false;
 var d=document.createElement('div');d.id='dnov';d.className='dnov'+(rmOn()?' still':'');d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','dnovh');
 d.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45"/><circle class="rg" cx="50" cy="50" r="45"/><path class="ck" d="M30 52l14 13 26-28"/></svg><h2 id="dnovh">تمّت '+esc(RS.title)+'</h2><button class="btn" data-dn="home">الرئيسية</button>';
 document.body.appendChild(d);var b=d.querySelector('button');setTimeout(function(){try{b.focus({preventScroll:true})}catch(e){}},rmOn()?0:1400);return true}
function dnClose(){var d=document.getElementById('dnov');if(d)d.remove()}
document.addEventListener('click',function(e){var b=e.target.closest('[data-dn]');if(b){dnClose();nav('#/')}});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&document.getElementById('dnov')){dnClose()}});
addEventListener('hashchange',dnClose);addEventListener('popstate',dnClose);
/* الشريط السفلي: الخط فوق القسم المفتوح ينزلق إليه بدل أن يقفز */
(function(){var nv=document.querySelector('nav[aria-label="التنقل الرئيسي"]');if(!nv)return;var bar=document.createElement('i');bar.className='nvbar';bar.setAttribute('aria-hidden','true');nv.appendChild(bar);nv.classList.add('nvj');var first=true;
 function put(){var a=nv.querySelector('button[aria-current="page"]');if(!a){bar.style.opacity='0';return}var r=a.getBoundingClientRect(),n=nv.getBoundingClientRect();if(first){bar.style.transition='none'}bar.style.opacity='1';bar.style.transform='translateX('+(r.left-n.left+r.width/2-15).toFixed(1)+'px)';if(first){bar.getBoundingClientRect();bar.style.transition='';first=false}}
 new MutationObserver(put).observe(nv,{attributes:true,subtree:true,attributeFilter:['aria-current']});addEventListener('resize',function(){first=true;put()});put()})();
/* الرئيسية: ما يظهر في الشاشة أول ما تُفتح يطلع بالترتيب؛ وما تحته يبقى ثابتًا */
var HIN=false;function homeIn(){var on=document.body.classList.contains('home');if(!on){HIN=false;return}if(HIN||rmOn())return;HIN=true;
 var q=document.getElementById('q'),els=[q&&q.closest('form')].concat([].slice.call(document.querySelectorAll('#hbn, #hbn ~ section'))),H=innerHeight,i=0;
 els.forEach(function(e){if(!e||!e.offsetHeight)return;var r=e.getBoundingClientRect();if(r.top>=H-40)return;e.classList.remove('hin');void e.offsetWidth;e.style.animationDelay=(i++*70)+'ms';e.classList.add('hin');e.addEventListener('animationend',function f(){e.classList.remove('hin');e.style.animationDelay='';e.removeEventListener('animationend',f)})})}
(function(){var v=document.getElementById('view'),T=null,k=function(){clearTimeout(T);T=setTimeout(homeIn,0)};if(v)new MutationObserver(k).observe(v,{childList:true});new MutationObserver(k).observe(document.body,{attributes:true,attributeFilter:['class']});k()})();
