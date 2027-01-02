// أثر — تذكير الأذكار بالإشعارات (Web Push بلا محتوى؛ عامل الخدمة في الجهاز يكتب نص التنبيه).
// المسارات: /api/push/key · /api/push/sub · /api/push/test · /api/push/run
// التخزين: KV المربوط باسم REPORTS. مفاتيح VAPID تُولَّد مرة واحدة وتُحفظ فيه (لا أسرار في المستودع).
// كل اشتراك مفتاح «s:<hash>» وبياناته في metadata (الرابط، المنطقة الزمنية، الأوقات، آخر إرسال) فلا يحتاج التشغيل الدوري إلى قراءات.

const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const enc = (s) => new TextEncoder().encode(s);
async function sha(t) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', enc(t)))].map(x => x.toString(16).padStart(2, '0')).join(''); }

const PUSH_HOSTS = [/^fcm\.googleapis\.com$/, /^updates\.push\.services\.mozilla\.com$/, /^web\.push\.apple\.com$/, /\.notify\.windows\.com$/, /^push\.services\.mozilla\.com$/];
const okEndpoint = (u) => { try { const x = new URL(u); return x.protocol === 'https:' && PUSH_HOSTS.some(r => r.test(x.hostname)) && u.length < 600; } catch { return false; } };
const okTime = (t) => t === null || (typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t));
const okMin = (x, a, b) => x === null || (Number.isInteger(x) && x >= a && x <= b);
const okTz = (z) => { try { new Intl.DateTimeFormat('en', { timeZone: z }); return typeof z === 'string' && z.length < 64; } catch { return false; } };

async function vapid(env) {
  let v = await env.REPORTS.get('push:vapid', 'json');
  if (!v) {
    const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    v = { pub: b64u(await crypto.subtle.exportKey('raw', k.publicKey)), jwk: await crypto.subtle.exportKey('jwk', k.privateKey) };
    const again = await env.REPORTS.get('push:vapid', 'json'); // another request may have just created it
    if (again) return again;
    await env.REPORTS.put('push:vapid', JSON.stringify(v));
  }
  return v;
}

async function send(env, v, endpoint) {
  const aud = new URL(endpoint).origin;
  const h = b64u(enc(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const p = b64u(enc(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'https://atharuk.com/' })));
  const key = await crypto.subtle.importKey('jwk', v.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc(h + '.' + p));
  // high urgency: the phone delivers a time-sensitive azan right away instead of batching it; TTL 30 min: an azan that could not be delivered (phone offline) is dropped instead of arriving late
  const r = await fetch(endpoint, { method: 'POST', headers: { Authorization: `vapid t=${h}.${p}.${b64u(sig)}, k=${v.pub}`, TTL: '1800', Urgency: 'high', 'Content-Length': '0' } });
  return r.status;
}

function localNow(tz, now) {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  const g = (t) => f.find(x => x.type === t).value;
  return { day: `${g('year')}-${g('month')}-${g('day')}`, min: (+g('hour')) * 60 + (+g('minute')) };
}
const toMin = (t) => (+t.slice(0, 2)) * 60 + (+t.slice(3));


// ---- prayer times (Umm al-Qura; same code as the site's مواقيت الصلاة) ----
function ptSun(jd){const D=jd-2451545,r=Math.PI/180,g=(357.529+0.98560028*D)*r,q=280.459+0.98564736*D,L=(q+1.915*Math.sin(g)+0.020*Math.sin(2*g))*r,e=(23.439-0.00000036*D)*r,
 RA=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L))/r/15,dec=Math.asin(Math.sin(e)*Math.sin(L));let eqt=q/15-((RA%24)+24)%24;eqt=((eqt+12)%24+24)%24-12;return {dec,eqt}}
function ptAt(jd0,lat,lng,ang,dir,approx){const r=Math.PI/180,s=ptSun(jd0+approx/24),noon=12-lng/15-s.eqt,c=(-Math.sin(ang*r)-Math.sin(lat*r)*Math.sin(s.dec))/(Math.cos(lat*r)*Math.cos(s.dec));if(c<-1||c>1)return NaN;return noon+dir*Math.acos(c)/r/15}
function ptAsrAng(jd0,lat,approx){const r=Math.PI/180,s=ptSun(jd0+approx/24);return -Math.atan(1/(1+Math.tan(Math.abs(lat*r-s.dec))))/r}
function ptDay(y,m,d,lat,lng,ramadan){const jd0=Date.UTC(y,m-1,d)/864e5+2440587.5,t={};
 for(let i=0;i<3;i++){const s=ptSun(jd0+(t.dhuhr||12)/24);t.dhuhr=12-lng/15-s.eqt;t.fajr=ptAt(jd0,lat,lng,18.5,-1,t.fajr||5);t.sunrise=ptAt(jd0,lat,lng,0.833,-1,t.sunrise||6);
  t.asr=ptAt(jd0,lat,lng,ptAsrAng(jd0,lat,t.asr||15),1,t.asr||15);t.maghrib=ptAt(jd0,lat,lng,0.833,1,t.maghrib||18)}
 t.isha=t.maghrib+(ramadan?2:1.5);const base=Date.UTC(y,m-1,d),o={};for(const k of ['fajr','dhuhr','asr','maghrib','isha'])o[k]=isFinite(t[k])?Math.round((base+t[k]*36e5)/6e4)*6e4:null;return o}
function ramadan(now,tz){try{return parseInt(new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{timeZone:tz,month:'numeric'}).format(now),10)===9}catch{return false}}
const PR={f:'fajr',d:'dhuhr',a:'asr',m:'maghrib',i:'isha'};

// ---- sunnah reminders (same rules as the site): الكهف on Friday; Monday/Thursday fasting and the white days on the evening before
function hijri(d,tz){try{const p=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{timeZone:tz,month:'numeric',day:'numeric'}).formatToParts(d),o={};for(const x of p)o[x.type]=+x.value;return o.month&&o.day?{m:o.month,d:o.day}:null}catch{return null}}
const snFast=(h)=>!!h&&h.m!==9&&!(h.m===10&&h.d===1)&&!(h.m===12&&h.d>=10&&h.d<=13);
const snBeed=(h)=>!!h&&h.d===13&&h.m!==9&&h.m!==12;
function sunnahTimes(md,day,now){const wd=new Date(day+'T12:00:00Z').getUTCDay(),out=[];if(md.kt&&wd===5)out.push(md.kt);
 if(md.ft||md.bt){const th=hijri(new Date(now.getTime()+864e5),md.tz);if(md.ft&&(wd===0||wd===3)&&snFast(th))out.push(md.ft);if(md.bt&&snBeed(th))out.push(md.bt)}return out}

// سجل فحص الصحة (push:last وpush:lastsend) يُكتب مرة كل ساعة على الأكثر: حد KV المجاني ١٠٠٠ كتابة في اليوم، وهو للمعلومة فقط ولا يعتمد عليه الإرسال.
// عمر السجل يُقرأ من KV نفسه (القراءات ١٠٠ ألف في اليوم)، لا من ذاكرة الحافة: المنبّه يتنقل بين مراكز Cloudflare فلا تثبت فيها.
async function note(env, key, val) {
  const old = await env.REPORTS.get(key, 'json').catch(() => null);
  if (old && Date.now() - (old.w || 0) < 3540000) return false;
  await env.REPORTS.put(key, JSON.stringify({ ...val, w: Date.now() })).catch(() => {});
  return true;
}
// عدد المشتركين كل يوم (بتوقيت الرياض) لصفحة المالك: كتابة واحدة في اليوم، ويُحفظ آخر ٤٠٠ يوم
async function daily(env, count) {
  const h = (await env.REPORTS.get('push:hist', 'json').catch(() => null)) || {}, day = new Date(Date.now() + 108e5).toISOString().slice(0, 10);
  if (h[day] != null) return;
  h[day] = count;
  const o = {}; for (const k of Object.keys(h).sort().slice(-400)) o[k] = h[k];
  await env.REPORTS.put('push:hist', JSON.stringify(o)).catch(() => {});
}

async function body(request) { try { return await request.json(); } catch { return null; } }
function sameOrigin(request) { const o = request.headers.get('origin'); return !o || new URL(o).host === new URL(request.url).host; }

export async function onRequest({ request, env, params, waitUntil }) {
  if (!env.REPORTS) return json({ ok: false, error: 'not-configured' }, 503);
  const a = params.action;

  if (a === 'key') return json({ ok: true, key: (await vapid(env)).pub });

  if (a === 'diag') { // health check without personal data: when the scheduler last ran and what the push services answered
    const l = await env.REPORTS.get('push:last', 'json'), s2 = await env.REPORTS.get('push:lastsend', 'json');
    return json({ ok: true, now: Date.now(), keySet: !!env.PUSH_KEY, lastBuild: l && { ago_s: Math.round((Date.now() - l.at) / 1000), built: l.built, of: l.of }, lastSend: s2 && { ago_s: Math.round((Date.now() - s2.at) / 1000), part: s2.part, due: s2.due, status: s2.status, late_ms: s2.late } });
  }

  if (a === 'sub' && request.method === 'POST') {
    if (!sameOrigin(request)) return json({ ok: false }, 403);
    const b = await body(request);
    if (!b || !okEndpoint(b.endpoint)) return json({ ok: false, error: 'endpoint' }, 400);
    const id = 's:' + (await sha(b.endpoint)).slice(0, 32);
    if (b.action === 'del') { await env.REPORTS.delete(id); return json({ ok: true }); }
    const m = b.m ?? null, e = b.e ?? null, kt = b.kt ?? null, ft = b.ft ?? null, bt = b.bt ?? null, pr = typeof b.pr === 'string' ? [...new Set(b.pr.replace(/[^fdami]/g, ''))].join('') : '';
    // ap: أذكار بعد الصلاة (دقائق بعد الأذان) · jt: آخر ساعة من الجمعة · ri / rs: رمضان، دقائق قبل المغرب (الإفطار) وقبل الفجر (السحور)
    const ap = b.ap ?? null, ri = b.ri ?? null, rs = b.rs ?? null, jt = b.jt === true;
    if (!okTime(m) || !okTime(e) || !okTime(kt) || !okTime(ft) || !okTime(bt) || !okMin(ap, 5, 60) || !okMin(ri, 0, 60) || !okMin(rs, 10, 120) || !okTz(b.tz)) return json({ ok: false, error: 'bad' }, 400);
    let la = null, lo = null;
    if (pr || ap !== null || ri !== null || rs !== null || jt) { la = Math.round(+b.lat * 10) / 10; lo = Math.round(+b.lng * 10) / 10; if (!(la >= -66 && la <= 66 && lo >= -180 && lo <= 180)) return json({ ok: false, error: 'loc' }, 400); }
    if (!m && !e && !pr && !kt && !ft && !bt && ap === null && ri === null && rs === null && !jt) { await env.REPORTS.delete(id); return json({ ok: true }); }
    const md = { u: b.endpoint, tz: b.tz, m, e, pr, la, lo };
    if (kt) md.kt = kt; if (ft) md.ft = ft; if (bt) md.bt = bt; // only when chosen, to keep each subscriber's metadata small
    if (ap !== null) md.ap = ap; if (ri !== null) md.ri = ri; if (rs !== null) md.rs = rs; if (jt) md.jt = 1;
    await env.REPORTS.put(id, '1', { metadata: md });
    return json({ ok: true });
  }

  if (a === 'test' && request.method === 'POST') {
    if (!sameOrigin(request)) return json({ ok: false }, 403);
    const b = await body(request);
    if (!b || !okEndpoint(b.endpoint)) return json({ ok: false }, 400);
    const rk = 'pt:' + (await sha(b.endpoint)).slice(0, 24);
    const n = parseInt((await env.REPORTS.get(rk)) || '0', 10);
    if (n >= 5) return json({ ok: false, error: 'rate' }, 429);
    await env.REPORTS.put(rk, String(n + 1), { expirationTtl: 3600 });
    const st = await send(env, await vapid(env), b.endpoint);
    return json({ ok: st >= 200 && st < 300, status: st });
  }

  if (a === 'run') {
    // Called every 5 minutes by the scheduler Worker (athar-cron). Each reminder is due only in the 5 minutes after
    // its time, so a run never needs to write anything per subscriber. When the PUSH_KEY secret is set, only the
    // scheduler (which sends it in the x-push-key header) may run this.
    if (env.PUSH_KEY && request.headers.get('x-push-key') !== env.PUSH_KEY) return json({ ok: false }, 403);
    const url = new URL(request.url), n = Math.min(Math.max(parseInt(url.searchParams.get('n') || '1', 10) || 1, 1), 240), i = Math.min(Math.max(parseInt(url.searchParams.get('i') || '0', 10) || 0, 0), n - 1);
    // ts: the original run's time, carried through relay hops so every hop sees the same due list.
    const ts = parseInt(url.searchParams.get('ts') || '0', 10), off = Math.max(parseInt(url.searchParams.get('off') || '0', 10) || 0, 0), hop = Math.max(parseInt(url.searchParams.get('hop') || '0', 10) || 0, 0);
    // w: minutes between scheduler runs (1 = every minute). A reminder is due only in the run right after its time.
    const w = Math.min(Math.max(parseInt(url.searchParams.get('w') || '5', 10) || 5, 1), 5), W = w * 60000;
    // الأذان في ثانيته: المنبّه يصل بعد بداية الدقيقة بثوانٍ (نحو ١٤)، فكان التنبيه يتأخر بقدرها. لذلك كل تشغيل ينظر إلى الدقيقة القادمة
    // (LEAD)، وينتظر حتى وقت الأذان نفسه ثم يرسل، ولا يرسل قبله أبدًا. ويترك علامة، فإن لم يجدها التشغيل التالي أرسل هو كما كان سابقًا.
    // lead: وقت الأذان، لدفعات التمرير بعد الانتظار.
    const lead = parseInt(url.searchParams.get('lead') || '0', 10) || 0;
    const mark = (at) => `ps:${n}:${i}:${at / 60000}`, markReq = (at) => new Request(`${url.origin}/__push_sent/${mark(at)}`);
    const v = await vapid(env), now = new Date(ts && Math.abs(Date.now() - ts) < 240000 ? ts : Date.now()), due = [];
    const part = (name) => parseInt(name.slice(2, 10), 16) % n;
    // With one partition (n=1) the run lists the subscribers itself. With more, the scheduler also sends a
    // ?build=1 call that lists every subscriber once (one list call per run) and leaves each partition its own
    // slice in the edge cache, plus a full copy in KV when it changed; partitions read their slice from the
    // previous build, so no run parses the whole list and the run costs one list call however many partitions.
    const cache = caches.default, ck = (j) => new Request(`${url.origin}/__push_idx/${n}/${j}`);
    let subs = [];
    if (n === 1 || url.searchParams.get('build') === '1') {
      let all = [], cursor;
      do { const l = await env.REPORTS.list({ prefix: 's:', cursor, limit: 1000 }); for (const k of l.keys) if (k.metadata && k.metadata.u) all.push([k.name, k.metadata]); cursor = l.list_complete ? null : l.cursor; } while (cursor);
      if (n === 1) subs = all;
      else {
        const parts = Array.from({ length: n }, () => []);
        for (const x of all) parts[part(x[0])].push(x);
        await Promise.all(parts.map((p, j) => cache.put(ck(j), new Response(JSON.stringify(p), { headers: { 'cache-control': 'max-age=900' } })).catch(() => {})));
        const full = JSON.stringify(all), h = (await sha(full)).slice(0, 16);
        if ((await env.REPORTS.get('push:idxh')) !== h) { await env.REPORTS.put('push:idx', full); await env.REPORTS.put('push:idxh', h); }
        if (await note(env, 'push:last', { at: Date.now(), built: all.length, of: n })) await daily(env, all.length);
        return json({ ok: true, built: all.length, of: n });
      }
    } else {
      const c = await cache.match(ck(i)).catch(() => null);
      subs = c ? await c.json() : ((await env.REPORTS.get('push:idx', 'json')) || []);
    }
    const early = []; let leadAt = 0;
    for (const [name, md] of subs) {
      if (part(name) !== i || !okTz(md.tz)) continue;
      const t = localNow(md.tz, now);
      let hit = null, hitAt = 0, prev = false, P = null;
      if (md.la != null && (md.pr || md.ap != null || md.ri != null || md.rs != null || md.jt)) {
        const [y, mo, d] = t.day.split('-').map(Number); P = ptDay(y, mo, d, md.la, md.lo, ramadan(now, md.tz));
      }
      if (P && md.pr && w === 1) for (const c of md.pr) {
        const at = P[PR[c]], g = at ? now - at : NaN;
        if (lead ? at === lead : !ts && g >= -80000 && g < -20000) { early.push({ k: name, md }); leadAt = at; break; }
      }
      if (lead) continue;
      if (P && md.pr) {
        for (const c of md.pr) { const at = P[PR[c]]; if (!at) continue; const g = now - at; if (g >= -20000 && g < W - 20000) { hit = 'prayer'; hitAt = at; } else if (g >= W - 20000 && g < 2 * W - 20000) prev = true; }
      }
      // أذكار بعد الصلاة: بعد كل أذان بالدقائق المختارة؛ وإن أخذ أذانٌ الدورةَ نفسها خرجت في التالية
      const due1 = (at, busy) => { const g = now - at; return (g >= -20000 && g < W - 20000) || (busy && g >= W - 20000 && g < 2 * W - 20000); };
      if (!hit && P && md.ap != null) for (const k of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) if (P[k] && due1(P[k] + md.ap * 60000, prev)) { hit = 'after'; break; }
      // adhkar: due in the 5 minutes after their time; if a prayer took that run, they go out on the next one
      if (!hit) for (const slot of ['m', 'e']) { if (md[slot]) { const d = t.min - toMin(md[slot]); if ((d >= 0 && d < w) || (prev && d >= w && d < 2 * w)) { hit = slot; break; } } }
      // sunnah reminders come last: if a prayer or adhkar took the previous run, they go out on this one
      if (!hit && (md.kt || md.ft || md.bt)) {
        const busy = prev || ['m', 'e'].some(s => md[s] && t.min - toMin(md[s]) >= w && t.min - toMin(md[s]) < 2 * w);
        for (const s of sunnahTimes(md, t.day, now)) { const d = t.min - toMin(s); if ((d >= 0 && d < w) || (busy && d >= w && d < 2 * w)) { hit = 'sunnah'; break; } }
      }
      // آخر ساعة من الجمعة (ساعة قبل المغرب) · رمضان: قبل الإفطار وقبل السحور — بأوقات صلاة المشترك
      if (!hit && P && (md.jt || md.ri != null || md.rs != null)) {
        const busy = prev || ['m', 'e'].some(s => md[s] && t.min - toMin(md[s]) >= w && t.min - toMin(md[s]) < 2 * w), T = [];
        if (md.jt && new Date(t.day + 'T12:00:00Z').getUTCDay() === 5 && P.maghrib) T.push(P.maghrib - 3600000);
        if ((md.ri != null || md.rs != null) && ramadan(now, md.tz)) { if (md.ri != null && P.maghrib) T.push(P.maghrib - md.ri * 60000); if (md.rs != null && P.fajr) T.push(P.fajr - md.rs * 60000); }
        if (T.some(x => due1(x, busy))) hit = 'sunnah';
      }
      if (hit) due.push({ k: name, md, prayer: hit === 'prayer', at: hitAt });
    }
    // أذان أرسله التشغيل السابق في وقته لا يُعاد. القرار للنداء الأول وحده، ويصل دفعات التمرير في skip حتى ترى كلها القائمة نفسها
    const skip = (url.searchParams.get('skip') || '').split(',').map(Number).filter(Boolean);
    if (w === 1 && !ts) for (const at of new Set(due.filter(x => x.prayer).map(x => x.at))) if ((await caches.default.match(markReq(at)).catch(() => null)) || (await env.REPORTS.get(mark(at)))) skip.push(at);
    for (let j = due.length - 1; j >= 0; j--) if (due[j].prayer && skip.includes(due[j].at)) due.splice(j, 1);
    const byName = (x, y) => (x.k < y.k ? -1 : 1);
    due.sort((x, y) => (y.prayer ? 1 : 0) - (x.prayer ? 1 : 0) || byName(x, y)); early.sort(byName);
    // The free plan allows ~50 outgoing requests per invocation: send up to 45 here, and if more are due, hand the
    // rest to a fresh invocation by bouncing through the scheduler Worker (a Function can't call itself directly).
    const B = 45; let gone = 0;
    const pass = async (from, q) => {
      if (!env.PUSH_KEY || hop >= 30) return false;
      const next = new URL(url); next.searchParams.delete('build'); next.searchParams.set('off', String(from)); next.searchParams.set('hop', String(hop + 1));
      for (const k in q) next.searchParams.set(k, String(q[k]));
      const relay = (env.PUSH_RELAY || 'https://athar-cron.rashedalzu3bi415.workers.dev') + '/?to=' + encodeURIComponent(next.toString());
      return fetch(relay, { method: 'POST', headers: { 'x-push-key': env.PUSH_KEY } }).then(r => r.ok).catch(() => false);
    };
    const setMark = (at) => Promise.all([env.REPORTS.put(mark(at), '1', { expirationTtl: 600 }), caches.default.put(markReq(at), new Response('1', { headers: { 'cache-control': 'max-age=600' } }))].map(x => Promise.resolve(x).catch(() => {})));
    const deliver = async (list, at, of) => {
      const R = await Promise.all(list.map(x => send(env, v, x.md.u).catch(() => 0)));
      if (list.length) await note(env, 'push:lastsend', { at, part: i, hop, subs: subs.length, due: of, status: R, late: Date.now() - at });
      for (let j = 0; j < R.length; j++) if (R[j] === 404 || R[j] === 410) { await env.REPORTS.delete(list[j].k); gone++; }
      return R.filter(x => x >= 200 && x < 300).length;
    };
    const main = async () => {
      if (lead) { // دفعة تمرير لأذان حان وقته
        const batch = early.slice(off, off + B), more = early.length > off + B, relayed = more && await pass(off + B, { lead });
        return { sent: await deliver(batch, lead, early.length), relayed, left: more && !relayed ? early.length - off - B : 0 };
      }
      const batch = due.slice(off, off + B), more = due.length > off + B, relayed = more && await pass(off + B, { ts: now.getTime(), skip: skip.join(',') });
      const ats = w === 1 && !off ? [...new Set(due.filter(x => x.prayer).map(x => x.at))] : [];
      let sent = await deliver(batch, now.getTime(), due.length);
      if (sent && (!more || relayed)) await Promise.all(ats.map(setMark));
      if (early.length) {
        const ms = leadAt - Date.now(); if (ms > 0) await (env.WAIT ? env.WAIT(ms) : new Promise(res => setTimeout(res, ms)));
        const first = early.slice(0, B - batch.length), rest = early.length > first.length, passed = rest && await pass(first.length, { lead: leadAt, ts: leadAt });
        const got = await deliver(first, leadAt, early.length); sent += got;
        // لا علامة إن فشل الإرسال كله أو لم تُمرَّر البقية: يعيده التشغيل التالي
        if ((got || !first.length) && (!rest || passed)) await setMark(leadAt);
      }
      return { sent, relayed, left: more && !relayed ? due.length - off - B : 0 };
    };
    const job = main(); if (waitUntil) waitUntil(job.catch(() => {}));
    const out = await job;
    return json({ ok: true, part: i, of: n, hop, subs: subs.length, due: due.length, early: early.length, gone, ...out });
  }

  return json({ ok: false }, 404);
}
