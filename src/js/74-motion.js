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
/* الرئيسية: بطاقاتها تطلع بالترتيب أول ما تُفتح */
var HIN=false;function homeIn(){var on=document.body.classList.contains('home');if(!on){HIN=false;return}if(HIN||rmOn())return;HIN=true;
 var q=document.getElementById('q'),els=[q&&q.closest('form')].concat([].slice.call(document.querySelectorAll('#hbn, #hbn ~ section'))),H=innerHeight,i=0;
 els.forEach(function(e){if(!e||!e.offsetHeight)return;e.classList.remove('hin');void e.offsetWidth;e.style.animationDelay=(i++*70)+'ms';e.classList.add('hin');e.addEventListener('animationend',function f(){e.classList.remove('hin');e.style.animationDelay='';e.removeEventListener('animationend',f)})})}
(function(){var v=document.getElementById('view'),T=null,k=function(){clearTimeout(T);T=setTimeout(homeIn,0)};if(v)new MutationObserver(k).observe(v,{childList:true});new MutationObserver(k).observe(document.body,{attributes:true,attributeFilter:['class']});k()})();
/* القوائم (أقسام الأذكار، الأدعية، السور، نتائج البحث) تطلع صفوفها بالترتيب عند فتح الصفحة — مرة لكل فتح لا مع كل تحديث */
var LSP='';function listIn(){var p=location.pathname;if(p===LSP)return;LSP=p;if(rmOn()||document.body.classList.contains('home'))return;
 var els=[].slice.call(document.querySelectorAll('#view ul.list > li, #view .qg2 > li, #view article.card, #view .tiles > *'));if(els.length<3)return;
 els.forEach(function(e,i){e.classList.remove('hin');void e.offsetWidth;e.style.animationDelay=(Math.min(i,12)*45)+'ms';e.classList.add('hin');e.addEventListener('animationend',function f(){e.classList.remove('hin');e.style.animationDelay='';e.removeEventListener('animationend',f)})})}
(function(){var v=document.getElementById('view'),T=null;if(v)new MutationObserver(function(){clearTimeout(T);T=setTimeout(listIn,0)}).observe(v,{childList:true})})();
/* زر النسخ يتحول إلى ✓ «نُسخ» في مكانه بدل الرسالة السفلية (القارئ يسمع الإعلان كالعادة) */
var LB=null,LBt=0;document.addEventListener('click',function(e){LB=e.target.closest('button,a.btn');LBt=Date.now()},true);
var _toast=toast;toast=function(m){if(m==='تم النسخ'&&LB&&!LB.hasAttribute('data-qa')&&Date.now()-LBt<2500&&document.contains(LB)&&/نسخ/.test(LB.textContent)){cpMorph(LB);try{live(m)}catch(x){}return}return _toast.apply(this,arguments)};
function cpMorph(b){if(b.dataset.cpm)return;b.dataset.cpm=b.innerHTML;b.style.minWidth=b.getBoundingClientRect().width+'px';b.classList.add('cpok');
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" class="cpck"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>نُسخ';setTimeout(function(){if(b.dataset.cpm!=null){b.innerHTML=b.dataset.cpm;delete b.dataset.cpm;b.classList.remove('cpok');b.style.minWidth=''}},1400)}
/* تغيير اللون أو الوضع: انتقال متدرّج بدل القلب المفاجئ */
/* تُضاف قبل تغيّر اللون (في مرحلة الالتقاط) لأن نافذة المظهر تقرأ الألوان فورًا بعد التغيير فيفوت الانتقال */
(function(){var h=document.documentElement,T=null;document.addEventListener('click',function(e){if(rmOn()||!e.target.closest('.apsh button'))return;h.classList.add('thx');void getComputedStyle(document.body).color;clearTimeout(T);T=setTimeout(function(){h.classList.remove('thx')},1100)},true)})();
