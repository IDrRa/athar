/* أمثلة تُكتب وتُمسح في مربع البحث بالرئيسية (طلب المالك 2026-12-06):
   تعمل فقط والمربع فارغ وغير مُركَّز وظاهر، وتتوقف مع «تقليل الحركة» فيبقى النص الثابت */
(function(){var q=document.getElementById('q');if(!q)return;var P=q.getAttribute('placeholder'),W=['آية الكرسي','دعاء الكرب','أذكار النوم','سورة الكهف','الاستخارة','دعاء السفر'],
 rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)'),w=0,k=0,d=1,T=null;
 function ok(){return !(rm&&rm.matches)&&!document.hidden&&document.activeElement!==q&&!q.value&&q.offsetParent!==null}
 function stop(){clearTimeout(T);T=null;q.setAttribute('placeholder',P)}
 function step(){T=null;if(!ok()){stop();return}var s=W[w];k+=d;q.setAttribute('placeholder',s.slice(0,Math.max(0,k)));
  if(d>0&&k>=s.length){d=-1;T=setTimeout(step,1600);return}
  if(d<0&&k<=0){d=1;w=(w+1)%W.length;T=setTimeout(step,400);return}
  T=setTimeout(step,d>0?110:45)}
 function go(){if(T||!ok())return;k=0;d=1;T=setTimeout(step,1200)}
 q.addEventListener('focus',stop);q.addEventListener('input',stop);q.addEventListener('blur',function(){setTimeout(go,300)});
 document.addEventListener('visibilitychange',function(){document.hidden?stop():go()});
 addEventListener('hashchange',function(){setTimeout(function(){ok()?go():stop()},50)});addEventListener('popstate',function(){setTimeout(function(){ok()?go():stop()},50)});
 setTimeout(go,600)})();
