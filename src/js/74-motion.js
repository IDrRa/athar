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
(function(){var h=document.documentElement,T=null;document.addEventListener('click',function(e){if(rmOn()||!e.target.closest('.apsh button'))return;h.classList.add('thx');void getComputedStyle(document.body).color;clearTimeout(T);T=setTimeout(function(){h.classList.remove('thx')},800)},true)})();
/* قارئ الأذكار والأدعية: خط التقدّم تحت العنوان ينساب من موضعه السابق بدل أن يقفز */
var RDB={b:'',w:null};(function(){var v=document.getElementById('view');if(!v)return;new MutationObserver(function(){var i=v.querySelector('.rdbar > i');if(!i||!RS){RDB.w=null;return}var w=i.style.width;
 if(RDB.b===RS.base&&RDB.w!=null&&RDB.w!==w&&!rmOn()){i.style.transition='none';i.style.width=RDB.w;i.getBoundingClientRect();i.style.transition='width .45s cubic-bezier(.2,.8,.2,1)';i.style.width=w}RDB.b=RS.base;RDB.w=w}).observe(v,{childList:true})})();
/* صفحات الأقسام: العنوان الكبير يصغر وأنت تنزل، ثم يثبت أعلى الشاشة عنوانًا صغيرًا، ويكبر حين ترجع */
(function(){var bar=document.createElement('div');bar.className='minibar';bar.setAttribute('aria-hidden','true');document.body.appendChild(bar);var raf=0;
 function upd(){raf=0;var h=document.querySelector('#view > .sechead h2');if(!h){bar.classList.remove('on');return}var r=h.getBoundingClientRect(),y=Math.max(0,Math.min(1,(80-r.top)/70));
  if(!rmOn()){h.style.transformOrigin='right center';h.style.transform=y?'scale('+(1-y*.3).toFixed(3)+')':'';h.style.opacity=y?String(1-y*.6):''}
  if(r.bottom<6){if(bar.textContent!==h.textContent)bar.textContent=h.textContent;bar.classList.add('on')}else bar.classList.remove('on')}
 addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(upd)},{passive:true});addEventListener('hashchange',function(){setTimeout(upd,0)});addEventListener('popstate',function(){setTimeout(upd,0)});
 var v=document.getElementById('view');if(v)new MutationObserver(function(){setTimeout(upd,0)}).observe(v,{childList:true});upd()})();
/* النوافذ السفلية (المظهر، المعنى، البطاقة، السجدة): تُسحب لتحت فتُغلق — الإغلاق نفسه عبر Escape الذي تفهمه كل نافذة */
(function(){var s=null,bk=null,y0=0,x0=0,dy=0,on=false,t0=0;
 function scrolled(t){for(var el=t;el&&el!==document.body;el=el.parentElement){if(el.scrollTop>0&&el.scrollHeight>el.clientHeight+2)return true;if(el.classList&&el.classList.contains('apsh'))break}return false}
 document.addEventListener('touchstart',function(e){var t=e.target;s=t.closest&&t.closest('.apbk:not([hidden]) .apsh');on=false;dy=0;if(!s||e.touches.length!==1||scrolled(t)||t.closest('input,textarea,select,[type=range]')){s=null;return}bk=s.closest('.apbk');y0=e.touches[0].clientY;x0=e.touches[0].clientX;t0=Date.now()},{passive:true});
 document.addEventListener('touchmove',function(e){if(!s)return;var y=e.touches[0].clientY-y0,x=e.touches[0].clientX-x0;if(!on){if(y<8||Math.abs(x)>y){if(Math.abs(x)>10||y<-6)s=null;return}on=true;s.style.transition='none'}dy=Math.max(0,y);s.style.transform='translateY('+dy+'px)';if(bk)bk.style.backgroundColor='rgba(0,0,0,'+(0.4*Math.max(0,1-dy/400)).toFixed(3)+')';e.preventDefault()},{passive:false});
 document.addEventListener('touchend',function(){if(!s||!on){s=null;return}var sh=s,b=bk,v=dy/Math.max(1,Date.now()-t0);s=null;sh.style.transition='transform .22s ease';
  function reset(){sh.style.transition='';sh.style.transform='';if(b)b.style.backgroundColor=''}
  if(dy>110||(dy>40&&v>.6)){sh.style.transform='translateY(110%)';setTimeout(function(){document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));reset()},200)}else{sh.style.transform='';setTimeout(reset,230)}});})();
/* «إحصاءات قراءتك»: الأرقام تعدّ من الصفر إلى قيمتها عند فتح الصفحة */
function stCount(){if(rmOn())return;document.querySelectorAll('#view .st-g b').forEach(function(b){var n=+String(b.textContent).replace(/[٠-٩]/g,function(d){return d.charCodeAt(0)-1632});if(!(n>0)||b.dataset.cu)return;b.dataset.cu=1;var t0=performance.now(),D=Math.min(900,350+n*25);
 (function f(t){var k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);b.textContent=ar(Math.round(n*e));if(k<1)requestAnimationFrame(f)})(t0)})}
(function(){var v=document.getElementById('view');if(v)new MutationObserver(function(){setTimeout(stCount,0)}).observe(v,{childList:true})})();
/* قوائم الأدعية: ضغطة مطوّلة على صف تُظهر أول نصه في بطاقة صغيرة؛ الضغط على البطاقة يفتحه، والضغط خارجها يغلقها */
function pvItem(h){var m=h.match(/^\/dua\/(general|now)\/([a-z]+)\/(\d+)$/);if(!m)return null;var L=m[1]==='general'?dgL(m[2]):dnL(m[2]);return L&&L[+m[3]-1]||null}
(function(){var T=null,x0=0,y0=0,a0=null,pv=null,eat=false;
 function close(){if(pv){var p=pv;pv=null;p.classList.remove('on');setTimeout(function(){p.remove()},200)}}
 function show(a){var o=pvItem(a.getAttribute('href'));if(!o)return;close();var t=String(o.text||'').replace(/\s+/g,' ').trim(),c=t.length>190?t.slice(0,190).replace(/\s+\S*$/,'')+' …':t;
  var d=document.createElement('div');d.className='lpv';d.setAttribute('role','dialog');d.setAttribute('aria-label','معاينة');d.innerHTML='<p></p><small>اضغط لفتحه</small>';d.firstChild.textContent=c;d.dataset.href=a.getAttribute('href');document.body.appendChild(d);
  var r=a.getBoundingClientRect(),h=d.offsetHeight,top=r.top-h-10;if(top<12)top=Math.min(innerHeight-h-12,r.bottom+10);d.style.top=top+'px';pv=d;requestAnimationFrame(function(){d.classList.add('on')});eat=true}
 document.addEventListener('touchstart',function(e){if(!pv)eat=false;var a=e.target.closest&&e.target.closest('#view a[href^="/dua/general/"],#view a[href^="/dua/now/"]');if(pv&&!e.target.closest('.lpv')){close();eat=true;return}if(!a||e.touches.length!==1)return;a0=a;x0=e.touches[0].clientX;y0=e.touches[0].clientY;clearTimeout(T);T=setTimeout(function(){if(a0)show(a0)},450)},{passive:true});
 document.addEventListener('touchmove',function(e){if(!a0)return;if(Math.abs(e.touches[0].clientX-x0)>10||Math.abs(e.touches[0].clientY-y0)>10){clearTimeout(T);a0=null}},{passive:true});
 document.addEventListener('touchend',function(){clearTimeout(T);a0=null},{passive:true});
 document.addEventListener('click',function(e){var p=e.target.closest&&e.target.closest('.lpv');if(p){e.preventDefault();e.stopPropagation();var h=p.dataset.href;close();nav('#'+h);return}if(eat){eat=false;e.preventDefault();e.stopPropagation()}},true);
 document.addEventListener('contextmenu',function(e){if(e.target.closest&&e.target.closest('#view a[href^="/dua/general/"],#view a[href^="/dua/now/"]'))e.preventDefault()});
 addEventListener('scroll',close,{passive:true});addEventListener('hashchange',close);addEventListener('popstate',close)})();
