// أثر — قائمة البلاغات لصاحب الموقع فقط. كلمة المرور تُعيَّن أول مرة من صفحة الإدارة وتُحفظ مُجزّأة (hash) في KV.
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

// نصوص قناة الواتساب: منسوخة من content.json بالحركات المهمة فقط وبلا مصدر (طلب المالك). [المعرّف، النوع: d دعاء، q قرآن، h حديث، j الجمعة، النص]
const CH = [
  ["2717", "d", "كان من دعاء النبي ﷺ:\n\nاللهم لك أسلمت وبك آمنت وعليك توكلت وإليك أنبت وبك خاصمت اللهم إني أعوذ بعزتك لا إله إلا أنت أن تُضلّني أنت الحي الذي لا يموت والجن والإنس يموتون"],
  ["quran-3-147", "q", "من دعاء المؤمنين في القرآن:\n\nربنا اغفر لنا ذنوبنا وإسرافنا في أمرنا وثبّت أقدامنا وانصرنا على القوم الكافرين"],
  ["2722", "d", "كان من دعاء النبي ﷺ:\n\nاللهم آتِ نفسي تقواها وزكّها أنت خير من زكّاها أنت وليّها ومولاها"],
  ["hisn-131-01", "h", "قال ﷺ:\n\nمن قال: سبحان الله وبحمده في يوم مائة مرة حُطّت خطاياه ولو كانت مثل زبد البحر"],
  ["2697", "d", "مما علّمه النبي ﷺ من الدعاء:\n\nاللهم اغفر لي وارحمني واهدني وعافني وارزقني"],
  ["quran-7-23", "q", "من دعاء آدم وزوجه عليهما السلام:\n\nربنا ظلمنا أنفسنا وإن لم تغفر لنا وترحمنا لنكونن من الخاسرين"],
  ["3850", "d", "مما علّمه النبي ﷺ من الدعاء:\n\nاللهم إنك عفوّ تحب العفو فاعف عني"],
  ["hisn-131-02", "h", "قال ﷺ:\n\nمن قال لا إله إلا الله وحده لا شريك له، له الملك، وله الحمد، وهو على كل شيء قدير، عشر مرار، كان كمن أعتق أربعة أنفس من ولد إسماعيل"],
  ["251", "d", "كان من دعاء النبي ﷺ:\n\nاللهم انفعني بما علّمتني وعلّمني ما ينفعني وزدني علمًا"],
  ["quran-20-25-28", "q", "من دعاء موسى عليه السلام:\n\nرب اشرح لي صدري ويسّر لي أمري واحلل عقدة من لساني يفقهوا قولي"],
  ["3591", "d", "كان من دعاء النبي ﷺ:\n\nاللهم إني أعوذ بك من منكرات الأخلاق والأعمال والأهواء"],
  ["hisn-131-11", "h", "قال ﷺ:\n\nإن أفضل الدعاء: الحمد لله، وأفضل الذكر: لا إله إلا الله"],
  ["3235", "d", "من أدعية النبي ﷺ:\n\nاللهم إني أسألك فعل الخيرات وترك المنكرات وحب المساكين وأن تغفر لي وترحمني"],
  ["quran-28-24", "q", "من دعاء موسى عليه السلام:\n\nرب إني لما أنزلت إليّ من خير فقير"],
  ["1554", "d", "كان من دعاء النبي ﷺ:\n\nاللهم إني أعوذ بك من البرص والجنون والجذام ومن سيّئ الأسقام"],
  ["hisn-130-01", "h", "قال ﷺ:\n\nوالله إني لأستغفر الله وأتوب إليه في اليوم أكثر من سبعين مرة"],
  ["3551", "d", "كان من دعاء النبي ﷺ:\n\nرب أعنّي ولا تُعن عليّ وانصرني ولا تنصر عليّ وامكر لي ولا تمكر عليّ واهدني ويسّر الهدى لي"],
  ["quran-21-87", "q", "من دعاء يونس عليه السلام:\n\nلا إله إلا أنت سبحانك إني كنت من الظالمين"],
  ["3502", "d", "كان من دعاء النبي ﷺ:\n\nاللهم اقسم لنا من خشيتك ما يحول بيننا وبين معاصيك ومن طاعتك ما تبلّغنا به جنتك ومن اليقين ما تهوّن به علينا مصيبات الدنيا"],
  ["hisn-130-05", "h", "قال ﷺ:\n\nأقرب ما يكون العبد من ربه وهو ساجد فأكثروا الدعاء"],
  ["6398", "d", "كان من دعاء النبي ﷺ:\n\nاللهم اغفر لي ما قدّمت وما أخّرت وما أسررت وما أعلنت، أنت المقدّم، وأنت المؤخّر، وأنت على كل شيء قدير"],
  ["quran-3-38", "q", "من دعاء زكريا عليه السلام:\n\nرب هب لي من لدنك ذرية طيبة إنك سميع الدعاء"],
  ["jam-024-03", "d", "مما علّمه النبي ﷺ لأبي بكر رضي الله عنه:\n\nاللهم إني ظلمت نفسي ظلمًا كثيرًا، ولا يغفر الذنوب إلا أنت، فاغفر لي مغفرة من عندك وارحمني إنك أنت الغفور الرحيم"],
  ["jam-036-02", "d", "من دعوات المكروب:\n\nاللهم رحمتك أرجو فلا تكلني إلى نفسي طرفة عين، وأصلح لي شأني كله، لا إله إلا أنت"],
  ["quran-17-80", "q", "من أدعية القرآن:\n\nرب أدخلني مُدخل صدق وأخرجني مُخرج صدق واجعل لي من لدنك سلطانًا نصيرًا"],
  ["jam-027-15", "d", "مما أوصى به النبي ﷺ فاطمة رضي الله عنها صباحًا ومساءً:\n\nيا حي يا قيّوم برحمتك أستغيث أصلح لي شأني كله ولا تكلني إلى نفسي طرفة عين"],
  ["jam-036-01", "d", "كان النبي ﷺ يقول عند الكرب:\n\nلا إله إلا الله العظيم الحليم، لا إله إلا الله رب العرش العظيم، لا إله إلا الله رب السماوات ورب الأرض ورب العرش الكريم"],
  ["quran-20-114", "q", "من أدعية القرآن:\n\nرب زدني علمًا"],
  ["jam-042-01", "d", "مما علّمه النبي ﷺ لقضاء الدَّين:\n\nاللهم اكفني بحلالك عن حرامك وأغنني بفضلك عمّن سواك"],
  ["jam-044-01", "d", "من دعاء النبي ﷺ:\n\nاللهم لا سهل إلا ما جعلته سهلًا وأنت تجعل الحَزْن إذا شئت سهلًا"],
  ["quran-23-118", "q", "من أدعية القرآن:\n\nرب اغفر وارحم وأنت خير الراحمين"],
  ["sahiha-3228", "d", "مما علّمه النبي ﷺ من الدعاء:\n\nاللهم إني أسألك الثبات في الأمر، والعزيمة على الرشد، وأسألك موجبات رحمتك، وعزائم مغفرتك، وأسألك شكر نعمتك، وحسن عبادتك"],
  ["irwa-74", "d", "كان من دعاء النبي ﷺ:\n\nاللهم أحسنت خَلقي، فأحسن خُلقي"],
  ["quran-59-10", "q", "من دعاء المؤمنين في القرآن:\n\nربنا اغفر لنا ولإخواننا الذين سبقونا بالإيمان ولا تجعل في قلوبنا غلًّا للذين آمنوا ربنا إنك رءوف رحيم"],
  ["bukhari-4563", "d", "قالها إبراهيم عليه السلام حين أُلقي في النار، وقالها محمد ﷺ:\n\nحسبنا الله ونعم الوكيل"],
  ["jam-027-11", "d", "من دعاء النبي ﷺ صباحًا ومساءً:\n\nاللهم إني أسألك العفو والعافية في ديني ودنياي وأهلي ومالي، اللهم استر عوراتي وآمن روعاتي"],
  ["quran-66-8", "q", "من دعاء المؤمنين في القرآن:\n\nربنا أتمم لنا نورنا واغفر لنا إنك على كل شيء قدير"],
  ["hisn-019-07", "d", "كان النبي ﷺ يقول في سجوده:\n\nاللهم إني أعوذ برضاك من سخطك، وبمعافاتك من عقوبتك، وأعوذ بك منك، لا أُحصي ثناءً عليك أنت كما أثنيت على نفسك"],
  ["quran-27-19", "q", "من دعاء سليمان عليه السلام:\n\nرب أوزعني أن أشكر نعمتك التي أنعمت عليّ وعلى والديّ وأن أعمل صالحًا ترضاه وأدخلني برحمتك في عبادك الصالحين"],
  ["quran-2-286", "q", "من دعاء المؤمنين في القرآن:\n\nربنا لا تؤاخذنا إن نسينا أو أخطأنا ربنا ولا تحمل علينا إصرًا كما حملته على الذين من قبلنا ربنا ولا تحمّلنا ما لا طاقة لنا به واعف عنا واغفر لنا وارحمنا أنت مولانا فانصرنا على القوم الكافرين"],
  ["hisn-108-02", "j", "قال ﷺ:\n\nلا تجعلوا قبري عيدًا وصلّوا عليّ، فإن صلاتكم تبلغني حيث كنتم"],
  ["hisn-108-05", "j", "قال ﷺ:\n\nما من أحد يسلّم عليّ إلا ردّ الله عليّ روحي حتى أردّ عليه السلام"],
];

async function sha(t) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

export async function onRequestPost({ request, env }) {
  if (!env.REPORTS) return json({ ok: false, error: 'not-configured' }, 503);
  const origin = request.headers.get('origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({ ok: false }, 403);
  let b;
  try { b = await request.json(); } catch { return json({ ok: false }, 400); }
  const pass = String((b && b.pass) || '');
  const stored = await env.REPORTS.get('admin:hash');

  if (b && b.action === 'status') return json({ ok: true, claimed: !!stored });

  if (!stored) {
    if (b.action !== 'claim' || pass.length < 8) return json({ ok: false, error: 'unclaimed' }, 400);
    const salt = crypto.randomUUID();
    await env.REPORTS.put('admin:hash', salt + ':' + (await sha(salt + pass)));
    return json({ ok: true, claimed: true });
  }
  const [salt, h] = stored.split(':');
  const ip = request.headers.get('cf-connecting-ip') || '';
  const fk = 'af:' + (await sha(ip)).slice(0, 24);
  const fails = parseInt((await env.REPORTS.get(fk)) || '0', 10);
  if (fails >= 10) return json({ ok: false, error: 'locked' }, 429);
  if (!same(await sha(salt + pass), h)) {
    await env.REPORTS.put(fk, String(fails + 1), { expirationTtl: 3600 });
    return json({ ok: false, error: 'auth' }, 401);
  }

  if (b.action === 'done' || b.action === 'undone') {
    if (!/^r:[0-9]{13}-[0-9a-f]{8}$/.test(b.id || '')) return json({ ok: false }, 400);
    const v = await env.REPORTS.get(b.id);
    if (!v) return json({ ok: false }, 404);
    const r = JSON.parse(v); r.done = b.action === 'done';
    await env.REPORTS.put(b.id, JSON.stringify(r), { metadata: { done: r.done } });
    return json({ ok: true });
  }
  if (b.action === 'posted' || b.action === 'unposted') {
    if (!CH.some(x => x[0] === b.id)) return json({ ok: false }, 400);
    const set = new Set((await env.REPORTS.get('ch:posted', 'json')) || []);
    if (b.action === 'posted') set.add(b.id); else set.delete(b.id);
    await env.REPORTS.put('ch:posted', JSON.stringify([...set]));
    return json({ ok: true });
  }
  if (b.action === 'delete') {
    if (!/^r:[0-9]{13}-[0-9a-f]{8}$/.test(b.id || '')) return json({ ok: false }, 400);
    await env.REPORTS.delete(b.id);
    return json({ ok: true });
  }
  // أعداد المشتركين في التنبيهات: أعداد فقط، بلا روابط الاشتراك ولا المواقع. الفهرس يبنيه المنبّه كل ٥ دقائق.
  let push = null;
  const subs = await env.REPORTS.get('push:idx', 'json').catch(() => null);
  if (Array.isArray(subs)) {
    const c = (f) => subs.filter(x => x && x[1] && f(x[1])).length;
    push = { all: subs.length, pr: c(m => !!m.pr), ad: c(m => !!(m.m || m.e)), ap: c(m => m.ap != null), sn: c(m => !!(m.kt || m.ft || m.bt || m.jt)), rm: c(m => m.ri != null || m.rs != null) };
  }
  const [last, lastSend, hist, posted] = await Promise.all(['push:last', 'push:lastsend', 'push:hist', 'ch:posted'].map(k => env.REPORTS.get(k, 'json').catch(() => null)));
  const st = lastSend && Array.isArray(lastSend.status) ? lastSend.status : [];
  const health = { now: Date.now(), run: last ? last.at : null, sent: lastSend ? lastSend.at : null, sentOk: !st.length || st.some(x => x >= 200 && x < 300) };
  // list (newest first: keys are reverse-time ordered)
  const out = [];
  let cursor;
  do {
    const l = await env.REPORTS.list({ prefix: 'r:', cursor, limit: 100 });
    for (const k of l.keys) {
      const v = await env.REPORTS.get(k.name);
      if (v) out.push({ id: k.name, ...JSON.parse(v) });
      if (out.length >= 300) break;
    }
    cursor = l.list_complete || out.length >= 300 ? null : l.cursor;
  } while (cursor);
  return json({ ok: true, reports: out, push, health, hist: hist || {}, ch: CH, posted: posted || [] });
}

export const onRequest = () => json({ ok: false }, 405);
