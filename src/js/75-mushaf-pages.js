/* ===== v26 «صفحات المصحف»: Madinah mushaf pages — KFGQPC QCF4 fonts (Madinah 1441 edition), layout from quran-qcf4 (built by tools/mushaf_qcf4.py) ===== */
var QMM=true,MOFF=false,MBAD={},MD={},MP={},MFL={},MFC={};
/* first page of each of the 47 page fonts */
var MFS=[1,16,29,42,55,68,82,95,108,121,134,147,160,174,187,202,215,228,241,253,266,279,292,304,316,329,343,355,368,380,393,407,420,433,446,458,471,484,497,509,522,535,548,561,573,585,591];
function mfi(p){var i=0;while(i<46&&MFS[i+1]<=p)i++;return i+1}
function mff(i){if(!MFL[i])MFL[i]=mfont('QF'+i,'mushaf/q4/QCF4_Hafs_'+('0'+i).slice(-2)+'_W.woff2').catch(function(e){delete MFL[i];throw e});return MFL[i]}try{if(localStorage.getItem('athar-qm')==='t')QMM=false}catch(e){}
function mpad(p){return ('00'+p).slice(-3)}
function mfont(fam,url){if(!window.FontFace||!document.fonts)return Promise.reject('nf');var f=new FontFace(fam,'url('+url+')',{display:'block'});return f.load().then(function(x){document.fonts.add(x)})}
function mload(p){if(MD[p])return Promise.resolve(MD[p]);if(MP[p])return MP[p];
 MP[p]=Promise.all([fetch('mushaf/q4/l/'+mpad(p)+'.json').then(function(r){if(!r.ok)throw 'nf';return r.json()}),mff(mfi(p))])
 .then(function(a){var d=a[0];if(!d||d.p!==p||!d.r||!d.f)throw 'bad';var x=[];d.r.forEach(function(r){if(r[0]==='b'&&r[2]!==d.f)x.push(mff(r[2]))});return Promise.all(x).then(function(){MD[p]=d;delete MP[p];return d})})
 .catch(function(e){delete MP[p];throw e});return MP[p]}
function mwait(p){var ps=mspOn()?[mspO(p),mspO(p)+1]:[p];Promise.all(ps.map(function(q){return mload(q).catch(function(e){if(e!=='nf')MBAD[q]=1;throw e})})).then(function(){if(QPS&&QPS.p===p&&document.querySelector('.qpg.mus .mwait')){V.innerHTML=qpage(p);qfit();var m=HR().match(/^#\/quran\/(\d+)\/(\d+)$/);if(m)qsel(+m[1],+m[2],true)}},
 function(e){if(e==='nf')MOFF=true;if(QPS&&QPS.p===p&&document.querySelector('.qpg.mus .mwait')){V.innerHTML=qpage(p);qfit();if(ps.some(function(q){return MBAD[q]}))toast('تعذّر تحميل صفحة المصحف، فعُرض النص')}});
 return '<div class="mwait" role="status"><i aria-hidden="true"></i>جارٍ تحميل الصفحة…</div>'}
function mbody(p,sg){var d=MD[p],sr=sg.map(function(g){var V=QV(g[0]),t=[];for(var v=g[1];v<=g[2];v++)t.push(V[v-1]+' ('+ar(v)+')');return t.join(' ')}).join(' ');
 var h='<p class="sr" lang="ar">'+esc(sr)+'</p><div class="mbody'+(p<3?' m12':'')+'" data-mp="'+p+'" style="font-family:\'QF'+d.f+'\'" lang="ar" dir="rtl" translate="no">';
 d.r.forEach(function(r){if(r[0]==='h'){var n=r[1];h+='<div class="ml mh"><div class="msh"><h2 class="msn">سورة '+QN[n-1]+'<span class="sr"> — '+QC[n-1]+' آية</span></h2></div></div>';return}
  if(r[0]==='b'){h+='<div class="ml mb" aria-hidden="true" style="font-family:\'QF'+(r[2]||d.f)+'\'">'+esc(r[1]||'')+'</div>';return}
  h+='<div class="ml">'+r.map(function(t){var q=t[1]+'_'+t[2];if(t[3]===2)return '<span class="mw mq" aria-hidden="true">'+esc(t[0])+'</span>';var hc=hzCls(t[1],t[2]);return t[3]?'<button class="mw mvn'+hc+'" id="v'+q+'" data-q="'+q+'" aria-pressed="false" aria-label="خيارات الآية '+ar(t[2])+'">'+esc(t[0])+'</button>':'<span class="mw'+hc+'" data-q="'+q+'" aria-hidden="true">'+esc(t[0])+'</span>'}).join('')+'</div>'});
 return h+'</div>'}
/* v40 صفحتان متقابلتان: الآيباد والشاشة العريضة بالعرض (المصحف المفتوح؛ الفردية يمين والزوجية يسار) */
function mspOn(){var w=document.documentElement.clientWidth||innerWidth;return QMM&&!MOFF&&w>=960&&w>qvh()*1.25}
function mspO(p){return p%2?p:p-1}
function qstep(p,d){if(!mspOn())return p+d;var o=mspO(p);return d>0?o+2:o-2}
function mloadS(q){return mspOn()?Promise.all([mload(mspO(q)),mload(mspO(q)+1)]):mload(q)}
addEventListener('resize',function(){if(QPS&&!QD&&!QBUSY&&document.querySelector('#view .qpg.mus')&&!!document.querySelector('#view .qpg.msp')!==mspOn())qgo(QPS.p)});
function mfit1(g){var bs=[].slice.call(g.querySelectorAll('.mbody'));if(!bs.length)return;if(bs.length===1){mfitB(g,bs[0],+g.dataset.p,0);return}
 var cs=bs.map(function(b){return mfitB(g,b,+b.dataset.mp,1)});if(cs.some(function(c){return !c}))return;
 var fs=Math.min(cs[0].fs,cs[1].fs),rh=Math.max(fs*1.55,Math.min(cs[0].rh,cs[1].rh));
 bs.forEach(function(b,i){var c=cs[i];mapply(b,b.parentNode,{fs:fs,rh:c.p<3?fs*2.2:rh,bw:Math.ceil(c.mx*fs/20/(c.p<3?1:.985))+2,cs:c.cs},c.W,c.ls,1)})}
function mapply(b,el,c,W,ls,nw){/* الشاشة العريضة: السطر بعرض الخط لا بعرض الشاشة */if(nw&&c.bw<W-8)el.style.maxWidth=c.bw+'px';
 b.style.setProperty('--mfs',c.fs.toFixed(2)+'px');b.style.setProperty('--mrh',c.rh.toFixed(2)+'px');ls.forEach(function(l,i){l.classList.toggle('c',!!c.cs[i])})}
function mfitB(g,b,p,sp){var el=sp?b.parentNode:b;el.style.maxWidth='';var W=b.clientWidth;if(!W)return null;var ls=[].slice.call(b.querySelectorAll('.ml:not(.mh):not(.mb)')),key=p+'|'+W+'|'+qvh()+(sp?'|s':''),c=MFC[key];
 if(!c){b.style.setProperty('--mfs','20px');b.style.setProperty('--mrh','40px');ls.forEach(function(l){l.classList.remove('c')});
  var ws=ls.map(function(l){var s=0;[].forEach.call(l.children,function(x){s+=x.getBoundingClientRect().width});return s}),mx=Math.max.apply(null,ws.concat([1])),
  ft=g.querySelector('.qft'),cp=sp?b.parentNode.querySelector('.qcap'):null,fh=(ft?ft.getBoundingClientRect().height:60)+(cp?cp.getBoundingClientRect().height+8:0),rows=b.children.length,wp=parseFloat(getComputedStyle(document.querySelector('.wrap')).paddingBottom)||14,avail=qvh()-Math.max(0,b.getBoundingClientRect().top)-fh-wp-12,
  /* جوال بالعرض (شاشة قصيرة): خط مقروء بعرض الشاشة والصفحة تنزل بالتمرير، بدل تصغيرها حتى تدخل كلها */
  sh=!sp&&qvh()<560&&(document.documentElement.clientWidth||innerWidth)>qvh()*1.3,
  fs=Math.max(12,p<3?Math.min(20*W/(mx*1.2),sh?30:avail/15/1.55*1.08):Math.min(20*W/mx*.985,sh?30:avail/rows/1.55,46)),rh=p<3?fs*2.2:sh?fs*1.9:Math.max(fs*1.55,Math.min(avail/rows,fs*2.4));
  c=MFC[key]={fs:fs,rh:rh,mx:mx,p:p,W:W,bw:Math.ceil(mx*fs/20/(p<3?1:.985))+2,cs:ws.map(function(w){return p<3||w<mx*.8})}}
 c.ls=ls;if(!sp)mapply(b,b,c,W,ls,p>2);return c}
/* v29: ready-made neighbour pages for smooth swiping */
var MGH={};
function mclr(){for(var k in MGH){var o=MGH[k];if(o&&o.parentNode&&o.parentNode.classList.contains('mprep'))o.parentNode.remove()}MGH={}}
addEventListener('hashchange',function(){if(!/^#\/quran\/(page\/)?\d/.test(HR()))mclr()});
function mwrap(g){if(g.parentNode.classList&&g.parentNode.classList.contains('qtrack'))return;var tr=document.createElement('div');tr.className='qtrack';var cl=document.createElement('div');cl.className='qclip';g.parentNode.insertBefore(cl,g);cl.appendChild(tr);tr.appendChild(g)}
function mprep(q){if(!QPS||!QMM||MOFF||q<1||q>604||(q!==qstep(QPS.p,1)&&q!==qstep(QPS.p,-1)))return;var old=MGH[q];if(old&&old.isConnected)return;
 for(var k in MGH){if(+k!==qstep(QPS.p,1)&&+k!==qstep(QPS.p,-1)){var o=MGH[k];if(o&&o.parentNode)o.parentNode.remove();delete MGH[k]}}
 var g=document.querySelector('#view .qpg.mus');if(!g)return;mwrap(g);var r=g.getBoundingClientRect(),host=document.createElement('div');host.className='mprep';host.setAttribute('aria-hidden','true');host.setAttribute('inert','');
 host.style.cssText='position:fixed;left:-10000px;top:'+Math.max(0,r.top)+'px;width:'+r.width+'px;pointer-events:none;contain:layout paint';host.innerHTML=qghost(q);document.body.appendChild(host);var ng=host.querySelector('.qpg');if(ng){mfit1(ng);MGH[q]=ng}else host.remove()}

addEventListener('online',function(){MBAD={}});
document.addEventListener('click',function(e){var a=e.target.closest('a.skip');if(!a)return;e.preventDefault();var v=document.getElementById('view'),t=v&&!v.hidden?v:document.getElementById('app')||v;if(t){t.setAttribute('tabindex','-1');try{t.focus()}catch(x){}}});

/* v31 direct jumps in search */
var SNM=[['آية الكرسي',2,255],['خواتيم سورة البقرة',2,285],['آخر سورة البقرة',2,285],['آية الدين',2,282],['المعوذتين',113,1],['المعوذات',112,1],['آية النور',24,35]];
function srN(n){n=n.replace(/^ال/,'');for(var i=0;i<114;i++)if(nz(QN[i]).s.replace(/^ال/,'')===n)return i+1;if(n.length>=4)for(i=0;i<114;i++)if(lev(n,nz(QN[i]).s.replace(/^ال/,''),1)<=1)return i+1;return 0}
function ssc(q){var q0=q.trim().replace(/[٠-٩]/g,function(d){return d.charCodeAt(0)-1632}),n=nz(q0.replace(/^سورة\s+/,'')).s,o=[],m,si=0,ai=0;if(n.length<2)return '';
 if((m=n.match(/^(\d{1,3}) ?[:\/\- ] ?(\d{1,3})$/))){si=+m[1];ai=+m[2]}else if((m=n.match(/^(.+?) ?(?:(?:الايه|ايه|ايات|اية) ?)?(\d{1,3})$/))){si=srN(m[1].replace(/^سوره /,''));ai=+m[2]}
 if(si>=1&&si<=114&&ai>=1&&ai<=QC[si-1])o.push(cat('/quran/'+si+'/'+ai,'سورة '+QN[si-1]+' — الآية '+ar(ai),'صفحة '+ar(qpageOf(si,ai))));
 else if(!/\d/.test(n)&&(si=srN(n.replace(/^سوره /,'')))&&!o.length&&nz(QN[si-1]).s.replace(/^ال/,'')!==n.replace(/^ال/,''))o.push(cat('/quran/'+si+'/1','سورة '+QN[si-1],ar(QC[si-1])+' آية · صفحة '+ar(qpageOf(si,1))));
 SNM.forEach(function(x){var k=nz(x[0]).s;if(k===n||(n.length>=4&&k.indexOf(n)===0)||k.replace(/^(ايه|اخر|خواتيم) /,'')===n)o.push(cat('/quran/'+x[1]+'/'+x[2],x[0],'سورة '+QN[x[1]-1]+' · الآية '+ar(x[2])))});
 for(var i=0;i<114&&o.length<4;i++){var m=nz(QN[i]).s;if(m===n||(n.length>=3&&m.indexOf(n)===0))o.push(cat('/quran/'+(i+1)+'/1','سورة '+QN[i],ar(QC[i])+' آية · صفحة '+ar(qpageOf(i+1,1))))}
 return o.length?'<p class="hint">انتقال مباشر</p><ul class="list">'+o.slice(0,4).join('')+'</ul>':''}
/* the Quran text comes after the code in the page, so the home page shows before it finishes downloading; other pages wait for it */
(function(){var R0=route;route=function(){if(!document.getElementById('qs114')&&!/^(#\/?)?$/.test(HR())){document.addEventListener('DOMContentLoaded',function(){route()},{once:true});return}R0()}})();
addEventListener('hashchange',function(){route()});route();
})();

