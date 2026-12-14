'use strict';
/* =========================================================
   محرك الموقع: التخطيط العام، عرض الأرقام، محرك الأسئلة،
   الوسائط التفاعلية، وصفحات الموقع.
   ========================================================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const qp = k => new URLSearchParams(location.search).get(k);
const SITE = 'رياضياتي للصف الخامس ابتدائي';

/* ---------- الأرقام العربية والكسور ---------- */
const SET = { east: localStorage.getItem('m5:digits') !== 'west' };
const EAST = '٠١٢٣٤٥٦٧٨٩';
const FRAC = /(\d*)\[([^\]\/\s]+)\/([^\]\s]+)\]/g;
function fracHTML(m, w, n, d) {
  return `<span class="mixed">${w ? `<span class="whole">${w}</span>` : ''}<span class="frac" role="math" aria-label="${n} على ${d}"><span class="num">${n}</span><span class="den">${d}</span></span></span>`;
}
function ar(s) {
  s = String(s).replace(FRAC, fracHTML);
  s = s.split(/(<[^>]*>)/).map(p => {
    if (p.charAt(0) === '<') return p;
    if (SET.east) p = p.replace(/(\d[\u0001\u0002]?),(?=[\u0001\u0002]?\d)/g, '$1٬')
                       .replace(/(\d[\u0001\u0002]?)\.(?=[\u0001\u0002]?\d)/g, '$1٫')
                       .replace(/\d/g, d => EAST[d]);
    return p;
  }).join('');
  return s.replace(/\u0001/g, '<u>').replace(/\u0002/g, '</u>');
}
const normNum = s => String(s).trim().replace(/[٠-٩]/g, d => EAST.indexOf(d)).replace(/[٫,،]/g, '.').replace(/\s/g, '');

/* ---------- التقدم (يُحفظ في المتصفح) ---------- */
const PROG = {
  all() { try { return JSON.parse(localStorage.getItem('m5:p')) || {}; } catch (e) { return {}; } },
  get(id) { return this.all()[id]; },
  set(id, pct) { const a = this.all(); if (a[id] === undefined || pct > a[id]) { a[id] = pct; localStorage.setItem('m5:p', JSON.stringify(a)); } }
};
const lessonById = id => LESSONS.find(x => x.id === id);
const chapterLessons = n => LESSONS.filter(x => x.ch === n);
const isTeach = id => CONTENT[id] && (CONTENT[id].gen || CONTENT[id].st);
const teachIn = (n, genOnly) => chapterLessons(n).filter(x => isTeach(x.id) && (!genOnly || CONTENT[x.id].gen)).map(x => x.id);
function chapterProgress(n) {
  const ids = teachIn(n); const p = PROG.all();
  const done = ids.filter(id => (p[id] || 0) >= 80).length;
  const avg = Math.round(ids.reduce((s, id) => s + (p[id] || 0), 0) / ids.length);
  return { done, total: ids.length, avg };
}
function objectiveProgress(o) {
  const chs = CHAPTERS.filter(c => c.o === o).map(c => c.n);
  const ids = chs.flatMap(n => teachIn(n)); const p = PROG.all();
  return Math.round(ids.reduce((s, id) => s + (p[id] || 0), 0) / ids.length);
}

/* ---------- التخطيط العام ---------- */
const NAV = [
  ['home', 'index.html', 'الرئيسية', '🏠'], ['lessons', 'index.html#chapters', 'الدروس', '📚'],
  ['review', 'review.html', 'المراجعة', '🗂️'], ['activity', 'activity.html', 'النشاط التطبيقي', '🛒'],
  ['central', 'central.html', 'الاختبارات المركزية', '📝'], ['malzama', 'malzama.html', 'محاكي المركزي', '📘'], ['nafes', 'nafes.html', 'نافس', '🏆'], ['kangaroo', 'kangaroo.html', 'كانجارو', '🦘'], ['about', 'about.html', 'عن الموقع', 'ℹ️'], ['sources', 'sources.html', 'المصادر', '📖']
];
const FLOW = [['home', 'index.html', 'الرئيسية'], ['lessons', 'chapter.html?c=1', 'الدروس'], ['review', 'review.html', 'المراجعة'], ['activity', 'activity.html', 'النشاط التطبيقي'], ['central', 'central.html', 'الاختبارات المركزية'], ['malzama', 'malzama.html', 'محاكي المركزي'], ['nafes', 'nafes.html', 'نافس'], ['kangaroo', 'kangaroo.html', 'كانجارو'], ['sources', 'sources.html', 'المصادر']];
function flowBar(active) {
  const i = FLOW.findIndex(f => f[0] === active); if (i < 0) return '';
  const pv = FLOW[i - 1], nx = FLOW[i + 1] || ['home', 'index.html', 'الصفحة الرئيسية'];
  return `<nav class="wrap pager flow" aria-label="الصفحة السابقة والتالية">${pv ? `<a class="btn" href="${pv[1]}">→ ${pv[2]}</a>` : '<span></span>'}${nx ? `<a class="btn primary" href="${nx[1]}">التالي: ${nx[2]} ←</a>` : ''}</nav>`;
}
function layout(active) {  document.documentElement.lang = 'ar'; document.documentElement.dir = 'rtl';
  const main = $('#main');
  const header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML = `<a class="skip" href="#main">تخطَّ إلى المحتوى</a>
  <div class="wrap hbar">
    <a class="logo" href="index.html" aria-label="${SITE} - الرئيسية"><span class="logo-mark">٥</span><span><b>رياضياتي</b><small>للصف الخامس ابتدائي · افهم · تدرّب · تفوّق</small></span></a>
    <nav class="topnav" aria-label="القائمة الرئيسية">${NAV.filter(n => n[0] !== 'about').map(n => `<a href="${n[1]}" class="${n[0] === active ? 'on' : ''}">${n[2]}</a>`).join('')}</nav>
    <button class="digits" id="digitsBtn" title="تبديل شكل الأرقام" aria-label="تبديل شكل الأرقام">${SET.east ? '١٢٣' : '123'}</button>
  </div>`;
  document.body.prepend(header);
  const foot = document.createElement('footer');
  foot.className = 'site-footer';
  foot.innerHTML = `<div class="wrap"><div class="fcols">
    <div><b>تعلّم</b><ul class="fch">${CHAPTERS.map(c => `<li><a href="chapter.html?c=${c.n}">${ar(`الفصل ${c.n}`)}: ${c.t}</a></li>`).join('')}</ul></div>
    <div><b>تدرّب</b><ul><li><a href="central.html">📝 الاختبارات المركزية</a></li><li><a href="chtest.html?c=1&m=1">📝 اختبارات الفصول</a></li><li><a href="malzama.html">📘 محاكي المركزي</a></li><li><a href="nafes.html">🏆 نافس</a></li><li><a href="kangaroo.html">🦘 كانجارو</a></li><li><a href="review.html">🗂️ المراجعة</a></li><li><a href="activity.html">🛒 النشاط التطبيقي</a></li></ul></div>
    <div><b>عن الموقع</b><ul><li><a href="about.html">ℹ️ عن الموقع</a></li><li><a href="about.html#team">👥 فريق العمل</a></li><li><a href="sources.html">📚 المصادر</a></li></ul></div></div>
    <div class="fbot">© ${ar(2026)} ${SITE} · محتوى تعليمي مجاني. الأسئلة من إعداد الموقع ومحاكية لنمط الاختبارات وليست رسمية، والفيديوهات لأصحابها.</div></div>`;
  document.body.append(foot);
  const bn = document.createElement('nav');
  bn.className = 'bottomnav'; bn.setAttribute('aria-label', 'تنقل الجوال');
  bn.innerHTML = [NAV[0], NAV[1], NAV[2], NAV[3], NAV[4]].map(n => `<a href="${n[1]}" class="${n[0] === active ? 'on' : ''}"><span>${n[3]}</span>${n[0] === 'central' ? 'الاختبارات' : n[0] === 'activity' ? 'النشاط' : n[2]}</a>`).join('');
  document.body.append(bn);
  $('#digitsBtn').onclick = () => { localStorage.setItem('m5:digits', SET.east ? 'west' : 'east'); location.reload(); };
  if (main) main.setAttribute('tabindex', '-1');
  if (main && active !== 'lessons') queueMicrotask(() => { if (!(active === 'central' && qp('m'))) main.insertAdjacentHTML('beforeend', flowBar(active)); });
}
const crumbs = items => `<nav class="crumbs" aria-label="مسار التنقل">${items.map((it, i) => i < items.length - 1 ? `<a href="${it[1]}">${it[0]}</a><span>›</span>` : `<b>${it[0]}</b>`).join('')}</nav>`;

/* ---------- القراءة الصوتية ---------- */
function speak(text) {
  if (!('speechSynthesis' in window)) { alert('القراءة الصوتية غير مدعومة في هذا المتصفح.'); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/\s+/g, ' '));
  u.lang = 'ar-SA'; u.rate = 0.9; speechSynthesis.speak(u);
}

/* ---------- بناء الأسئلة ---------- */
function fromStatic(s, l) {
  const idx = shuffle(s.c.map((_, i) => i));
  return { q: s.q, choices: idx.map(i => s.c[i]), a: idx.indexOf(s.a), why: s.w, l };
}
function lessonQ(id) {
  const c = CONTENT[id];
  if (c.gen) return Object.assign(GEN[pick(c.gen)](), { l: id });
  return fromStatic(pick(c.st), id);
}
function buildSet(ids, n) {
  const out = [], seen = new Set(); let tries = 0, i = 0;
  ids = shuffle(ids);
  while (out.length < n && tries < n * 12) {
    const q = lessonQ(ids[i % ids.length]); tries++;
    if (seen.has(q.q)) continue;
    seen.add(q.q); out.push(q); i++;
  }
  return out;
}
function practiceSet(id) {
  const c = CONTENT[id];
  if (c.gen) return buildSet([id], 8);
  const st = shuffle(c.st).map(s => fromStatic(s, id));
  const lesson = lessonById(id);
  const before = teachIn(lesson.ch, true).filter(x => x < id);
  const pool = before.length ? before : teachIn(lesson.ch, true);
  return st.concat(buildSet(pool, 2));
}

/* ---------- محرك الاختبار ---------- */
const KEYS = ['أ', 'ب', 'ج', 'د'];
const fmtT = s => ar(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
/* عداد زمني: تصاعدي في التدريب، تنازلي في الاختبار */
function quizClock(limit, onTick, onOut) {
  const t0 = Date.now(); let done = false;
  const id = setInterval(() => { const e = Math.floor((Date.now() - t0) / 1000); onTick(e); if (limit && e >= limit && !done) { done = true; clearInterval(id); onOut(); } }, 500);
  return { stop: () => { clearInterval(id); return Math.floor((Date.now() - t0) / 1000); }, el: () => Math.floor((Date.now() - t0) / 1000) };
}
function runQuiz(el, list, o = {}) {
  const instant = o.mode !== 'test'; let i = 0; const res = [];
  const limit = instant ? 0 : (o.secs || 90) * list.length; let finished = false;
  const tick = e => { const t = $('.qtimer', el); if (!t) return; const v = limit ? Math.max(0, limit - e) : e; t.innerHTML = `⏱ ${fmtT(v)}`; t.classList.toggle('low', !!limit && v <= 60); };
  if (el._clock) el._clock.stop();
  const clock = el._clock = quizClock(limit, tick, () => { while (res.length < list.length) res.push({ q: list[res.length], k: -1, ok: false }); end(true); });
  const show = () => {
    const q = list[i];
    el.innerHTML = `<div class="quiz">
      <div class="qhead"><span>${ar(`السؤال ${i + 1} من ${list.length}`)}</span><span class="qtimer" role="timer" aria-label="${limit ? 'الوقت المتبقي' : 'الوقت المستغرق'}">⏱ ${fmtT(limit ? Math.max(0, limit - clock.el()) : clock.el())}</span><span class="qmode">${instant ? 'تغذية راجعة فورية' : 'وضع الاختبار'}</span></div>
      <div class="bar"><i style="width:${i / list.length * 100}%"></i></div>
      <div class="qtext">${ar(q.q)}</div>
      <div class="choices">${q.choices.map((c, k) => `<button class="choice" data-k="${k}"><span class="key">${KEYS[k]}</span><span class="ct">${ar(c)}</span></button>`).join('')}</div>
      <div class="fb" aria-live="polite"></div></div>`;
    $$('.choice', el).forEach(b => b.onclick = () => answer(+b.dataset.k));
  };
  const answer = k => {
    if (finished) return;
    const q = list[i], ok = k === q.a; res.push({ q, k, ok });
    const btns = $$('.choice', el); btns.forEach(b => b.disabled = true);
    if (instant) {
      btns[q.a].classList.add('right'); if (!ok) btns[k].classList.add('wrong');
      $('.fb', el).innerHTML = `<div class="fbbox ${ok ? 'ok' : 'no'}"><b>${ok ? '✔ أحسنت! إجابة صحيحة.' : '✘ إجابة غير صحيحة.'}</b>${ok ? '' : ` الإجابة الصحيحة: <b>${ar(q.choices[q.a])}</b>`}<div class="why">💡 ${ar(q.why)}</div></div>
        <button class="btn primary nextq">${i + 1 < list.length ? 'السؤال التالي ←' : 'عرض النتيجة'}</button>`;
      const nb = $('.nextq', el); nb.onclick = () => { i++; i < list.length ? show() : end(); }; nb.focus();
    } else { btns[k].classList.add('picked'); setTimeout(() => { if (finished) return; i++; i < list.length ? show() : end(); }, 350); }
  };
  const end = (timeout) => {
    if (finished) return; finished = true; const used = clock.stop();
    const sc = res.filter(r => r.ok).length, pct = Math.round(sc / list.length * 100);
    const pass = pct >= 80;
    const byL = {};
    res.forEach(r => { const k = r.q.l || '-'; (byL[k] = byL[k] || { ok: 0, n: 0 }); byL[k].n++; if (r.ok) byL[k].ok++; });
    const breakdown = o.breakdown ? `<h3>نتيجتك حسب الدروس</h3><table class="tbl"><tr><th>الدرس</th><th>الصحيح</th><th>التوصية</th></tr>${Object.entries(byL).map(([l, v]) => {
      const L0 = lessonById(l); const good = v.ok === v.n;
      return `<tr><td>${L0 ? L0.t : '-'}</td><td>${ar(`${v.ok} من ${v.n}`)}</td><td>${good ? '✔ متقن' : `<a href="lesson.html?id=${l}">راجع الدرس ←</a>`}</td></tr>`; }).join('')}</table>` : '';
    const review = `<details class="rev" ${instant ? '' : 'open'}><summary>📋 مراجعة جميع الإجابات (${ar(`${sc} صحيحة من ${list.length}`)})</summary>${res.map((r, n) => `<div class="revq ${r.ok ? 'rok' : 'rno'}"><div><b>${r.ok ? '✔' : '✘'} ${ar(`السؤال ${n + 1}:`)}</b> ${ar(r.q.q)}</div>${r.ok ? `<div class="ok">إجابتك صحيحة: ${ar(r.q.choices[r.q.a])}</div>` : `<div class="no">إجابتك: ${r.k < 0 ? 'لم تُجب (انتهى الوقت)' : ar(r.q.choices[r.k])}</div><div class="ok">الصحيحة: ${ar(r.q.choices[r.q.a])}</div>`}<div class="why">💡 ${ar(r.q.why)}</div></div>`).join('')}</details>`;
    el.innerHTML = `<div class="result ${pass ? 'pass' : 'fail'}">
      <div class="ring" style="--p:${pct}"><span>${ar(pct + '%')}</span></div>
      <h3>${pass ? '🎉 ممتاز! حققت معيار الإتقان (٨٠٪ فأكثر)' : '💪 لم تصل إلى معيار الإتقان بعد (٨٠٪)'}</h3>
      ${timeout ? '<p class="tout">⏰ انتهى الوقت! صُحّحت الإجابات التي أجبت عنها.</p>' : ''}<p>${ar(`أجبت عن ${sc} من ${list.length} إجابة صحيحة.`)} ⏱ ${ar('الوقت:')} ${fmtT(used)} · ${pass ? 'انتقل إلى الخطوة التالية.' : 'راجع خطوة «تعلّم» ثم حاول مرة أخرى؛ ستظهر لك أسئلة جديدة.'}</p>
      ${breakdown}${review}
      <div class="row">${o.retry ? '<button class="btn primary again">🔄 أعد المحاولة بأسئلة جديدة</button>' : ''}${o.next ? `<a class="btn" href="${o.next[1]}">${o.next[0]}</a>` : ''}</div></div>`;
    if (o.retry) $('.again', el).onclick = o.retry;
    if (o.onEnd) o.onEnd(pct, res);
  };
  show();
}

/* ---------- لعبة السرعة ---------- */
function runGame(el, ids, key) {
  let t = 60, score = 0, n = 0, timer;
  const best = () => +(localStorage.getItem('m5:g' + key) || 0);
  const start = () => {
    t = 60; score = 0; n = 0; next();
    timer = setInterval(() => { t--; const tt = $('.gtime', el); if (tt) tt.innerHTML = ar(`⏱ ${t}`); if (t <= 0) { clearInterval(timer); finish(); } }, 1000);
  };
  const next = () => {
    const q = lessonQ(pick(ids));
    el.innerHTML = `<div class="game"><div class="ghead"><span class="gtime">${ar(`⏱ ${t}`)}</span><span>${ar(`النقاط: ${score}`)}</span></div>
      <div class="qtext">${ar(q.q)}</div><div class="choices">${q.choices.map((c, k) => `<button class="choice" data-k="${k}"><span class="key">${KEYS[k]}</span><span class="ct">${ar(c)}</span></button>`).join('')}</div></div>`;
    $$('.choice', el).forEach(b => b.onclick = () => {
      n++; const k = +b.dataset.k, btns = $$('.choice', el); btns.forEach(x => x.disabled = true);
      btns[q.a].classList.add('right'); if (k === q.a) score += 10; else btns[k].classList.add('wrong');
      setTimeout(() => { if (t > 0) next(); }, k === q.a ? 350 : 1100);
    });
  };
  const finish = () => {
    const b = best(); if (score > b) localStorage.setItem('m5:g' + key, score);
    el.innerHTML = `<div class="result pass"><div class="ring" style="--p:${Math.min(100, score)}"><span>${ar(score)}</span></div>
      <h3>${score > b ? '🏆 رقم قياسي جديد!' : 'انتهى الوقت!'}</h3><p>${ar(`أجبت عن ${n} سؤالًا، ونقاطك ${score}. أفضل نتيجة لك: ${Math.max(score, b)}.`)}</p>
      <button class="btn primary again">🔄 العب مرة أخرى</button></div>`;
    $('.again', el).onclick = start;
  };
  el.innerHTML = `<div class="card center"><h3>🎮 تحدّي الدقيقة</h3><p>أجب عن أكبر عدد من الأسئلة خلال ${ar(60)} ثانية. لكل إجابة صحيحة ${ar(10)} نقاط، وتظهر الإجابة الصحيحة فورًا عند الخطأ.</p><p>${ar(`أفضل نتيجة لك: ${best()}`)}</p><button class="btn primary go">ابدأ اللعب</button></div>`;
  $('.go', el).onclick = start;
}

/* =========================================================
   الوسائط التعليمية التفاعلية
   ========================================================= */
const VIS = {};
const svgT = (x, y, t, a = '') => `<text x="${x}" y="${y}" ${a}>${ar(t)}</text>`;
/* رسوم توضيحية لكل فصل (مواقف حياتية)، مع وصف نصي */
const ART = {
  1: ['جدول منازل فيه أرقام عدد سكان مدينة', `<rect x="8" y="30" width="184" height="70" rx="10" fill="#e0f2fe"/>${[0,1,2,3,4,5].map(i=>`<rect x="${16+i*29}" y="44" width="25" height="44" rx="5" fill="#fff" stroke="#0284c7"/><text x="${28.5+i*29}" y="74" text-anchor="middle" font-size="20" font-weight="800" fill="#0369a1">${'٣٤٧٢٨١'[i]}</text>`).join('')}<path d="M30 22h140" stroke="#0284c7" stroke-width="3" stroke-dasharray="4 4"/><circle cx="100" cy="14" r="9" fill="#38bdf8"/><path d="M60 108h80" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>`],
  2: ['فاتورة مشتريات بأسعار عشرية وعربة تسوق', `<rect x="20" y="10" width="90" height="100" rx="8" fill="#fff" stroke="#16a34a" stroke-width="2"/>${['٢٫٧٥','٤٫٥٠','١٫٢٥'].map((t,i)=>`<text x="95" y="${36+i*22}" text-anchor="end" font-size="15" font-weight="700" fill="#166534">${t}</text><line x1="30" y1="${42+i*22}" x2="100" y2="${42+i*22}" stroke="#bbf7d0"/>`).join('')}<text x="95" y="102" text-anchor="end" font-size="15" font-weight="800" fill="#15803d">= ٨٫٥٠</text><path d="M122 40h14l12 44h40l10-32h-56" fill="none" stroke="#16a34a" stroke-width="4" stroke-linejoin="round"/><circle cx="152" cy="96" r="7" fill="#16a34a"/><circle cx="182" cy="96" r="7" fill="#16a34a"/>`],
  3: ['صناديق برتقال مرتبة في صفوف وأعمدة للضرب', `${[0,1,2].map(r=>[0,1,2,3,4].map(c=>`<rect x="${14+c*36}" y="${14+r*32}" width="30" height="26" rx="5" fill="#fef3c7" stroke="#d97706"/><circle cx="${29+c*36}" cy="${27+r*32}" r="8" fill="#f97316"/>`).join('')).join('')}<text x="100" y="118" text-anchor="middle" font-size="16" font-weight="800" fill="#b45309">٣ × ٥ = ١٥</text>`],
  4: ['توزيع ٢٤ قلمًا بالتساوي على ٤ طلاب', `${[0,1,2,3].map(g=>`<rect x="${10+g*47}" y="20" width="41" height="72" rx="8" fill="#fce7f3" stroke="#db2777"/>${[0,1,2,3,4,5].map(k=>`<rect x="${16+g*47+(k%3)*11}" y="${30+Math.floor(k/3)*28}" width="7" height="24" rx="2" fill="${['#ec4899','#8b5cf6','#06b6d4'][k%3]}"/>`).join('')}`).join('')}<text x="100" y="114" text-anchor="middle" font-size="16" font-weight="800" fill="#be185d">٢٤ ÷ ٤ = ٦</text>`],
  5: ['ميزان متوازن في كفته الأولى س وثلاثة مكعبات وفي الأخرى ثمانية مكعبات', `<path d="M100 30v70M60 104h80" stroke="#7c3aed" stroke-width="5" stroke-linecap="round"/><path d="M20 40h160" stroke="#7c3aed" stroke-width="4"/><path d="M20 40l-12 34h48zM180 40l-12 34h48z" fill="#ede9fe" stroke="#7c3aed" stroke-width="2"/><rect x="12" y="56" width="18" height="16" rx="3" fill="#7c3aed"/><text x="21" y="69" text-anchor="middle" font-size="12" fill="#fff" font-weight="800">س</text>${[0,1,2].map(i=>`<rect x="${32+i*8}" y="64" width="7" height="8" fill="#a78bfa"/>`).join('')}${[0,1,2,3,4,5,6,7].map(i=>`<rect x="${160+(i%4)*8}" y="${56+Math.floor(i/4)*8}" width="7" height="7" fill="#a78bfa"/>`).join('')}<text x="100" y="20" text-anchor="middle" font-size="15" font-weight="800" fill="#6d28d9">س + ٣ = ٨</text>`],
  6: ['فطيرتان وربع مقسمة إلى أرباع', `${[0,1,2].map(p=>`<circle cx="${42+p*58}" cy="56" r="26" fill="#fff7ed" stroke="#ea580c" stroke-width="2"/><path d="M${42+p*58} 30v52M${16+p*58} 56h52" stroke="#ea580c"/>${(p<2?[0,1,2,3]:[0]).map(q=>`<path d="M${42+p*58} 56L${42+p*58+[0,26,0,-26][q]} ${56+[-26,0,26,0][q]}A26 26 0 0 1 ${42+p*58+[26,0,-26,0][q]} ${56+[0,26,0,-26][q]}z" fill="#fdba74"/>`).join('')}`).join('')}<text x="100" y="112" text-anchor="middle" font-size="16" font-weight="800" fill="#c2410c">٢ وربع = ٩ أرباع</text>`]
};
const art = (n, cls = '') => `<svg class="art ${cls}" viewBox="0 0 200 122" role="img" aria-label="${ART[n][0]}">${ART[n][1]}</svg>`;
/* إمكانية الوصول: كل رسم يأخذ وصفه النصي من نتيجته المكتوبة، وتُقرأ النتيجة عند تغيّرها */
function a11yVis(el) {
  const outs = $$('.out,.exp,.gout,.steps,.msg,.eq', el);
  outs.forEach(o => { o.setAttribute('aria-live', 'polite'); o.setAttribute('aria-atomic', 'true'); });
  const pics = $$('svg,.bars,.scale,.machine', el), main = outs[0];
  pics.forEach(p => { p.setAttribute('role', 'img'); });
  const sync = () => { const h = $('h4', el), t = main ? main.innerText.replace(/\s+/g, ' ').trim() : ''; pics.forEach(p => p.setAttribute('aria-label', `${h ? h.innerText.replace(/^\S+\s/, '') : 'نموذج'}: ${t}`)); };
  if (main) new MutationObserver(sync).observe(main, { childList: true, subtree: true, characterData: true });
  sync();
  $$('input[type=range]', el).forEach(r => { if (!r.getAttribute('aria-label')) r.setAttribute('aria-label', (r.closest('label')?.innerText || 'المؤشر').trim()); });
}

VIS.pv = (el, o = {}) => {
  el.innerHTML = `<div class="vis"><h4>📊 لوحة القيمة المنزلية</h4><p class="hint">اكتب أي عدد (حتى البلايين، وحتى ٣ منازل عشرية) وشاهد قيمة كل رقم.</p>
    <label class="inl">العدد: <input class="inp" dir="ltr" inputmode="decimal" value="${o.v || '3472815690'}" aria-label="العدد"></label>
    <div class="pvwrap"></div><p class="exp"></p></div>`;
  const inp = $('input', el);
  const upd = () => {
    let s = normNum(inp.value).replace(/[^\d.]/g, '');
    let [ip, dp = ''] = s.split('.'); ip = (ip || '0').replace(/^0+(?=\d)/, '').slice(-10); dp = dp.slice(0, 3);
    const cols = [];
    ip.split('').forEach((d, i) => { const p = ip.length - 1 - i; cols.push({ n: PLACES[p], d: +d, v: grp(+d * 10 ** p), per: Math.floor(p / 3) }); });
    if (dp) { cols.push({ dot: 1 }); dp.split('').forEach((d, k) => cols.push({ n: DPL[k], d: +d, v: dec(+d, k + 1), per: 'd' })); }
    $('.pvwrap', el).innerHTML = `<table class="pv" dir="ltr"><tr>${cols.map(c => c.dot ? '<th class="dot"></th>' : `<th class="per${c.per}">${c.n}</th>`).join('')}</tr>
      <tr class="dg">${cols.map(c => c.dot ? '<td class="dot">٫</td>' : `<td class="per${c.per}">${ar(c.d)}</td>`).join('')}</tr>
      <tr class="vl">${cols.map(c => c.dot ? '<td class="dot"></td>' : `<td>${ar(c.v)}</td>`).join('')}</tr></table>`;
    const parts = cols.filter(c => !c.dot && c.d).map(c => c.v);
    $('.exp', el).innerHTML = `<b>الصيغة التحليلية:</b> ${ar(parts.join(' + ') || '0')}`;
  };
  inp.oninput = upd; upd();
};

VIS.grid = (el, o = {}) => {
  el.innerHTML = `<div class="vis"><h4>🟦 شبكة المئة</h4><p class="hint">حرّك المؤشر${o.two ? 'ين' : ''} لتلوين الشبكة؛ كل مربع = ${ar('0.01')} وكل عمود = ${ar('0.1')}</p>
    <div class="gridbox"><svg viewBox="0 0 224 224" class="g100" role="img" aria-label="شبكة المئة"></svg>
    <div class="gctl"><label>العدد الأول: <input type="range" min="0" max="100" value="${o.a || 35}" class="ra"></label>
    ${o.two ? `<label>العدد الثاني: <input type="range" min="0" max="100" value="${o.b || 20}" class="rb"></label>` : ''}<div class="gout"></div></div></div></div>`;
  const ra = $('.ra', el), rb = $('.rb', el);
  const upd = () => {
    let a = +ra.value, b = rb ? +rb.value : 0;
    if (a + b > 100) { b = 100 - a; if (rb) rb.value = b; }
    let s = '';
    for (let i = 0; i < 100; i++) { const c = Math.floor(i / 10), r = i % 10; const f = i < a ? 'var(--c1)' : i < a + b ? 'var(--c2)' : '#fff';
      s += `<rect x="${2 + c * 22}" y="${2 + r * 22}" width="20" height="20" rx="2" fill="${f}" stroke="#94a3b8"/>`; }
    $('svg', el).innerHTML = s;
    const D = v => dec(v, 2);
    $('.gout', el).innerHTML = o.two
      ? `<p><span class="sw c1"></span> ${ar(`${D(a)} = [${a}/100]`)}</p><p><span class="sw c2"></span> ${ar(`${D(b)} = [${b}/100]`)}</p><p class="big">${ar(`${D(a)} + ${D(b)} = ${D(a + b)}`)}</p>`
      : `<p class="big">${ar(`[${a}/100] = ${D(a)}`)}</p><p>${ar(`${Math.floor(a / 10)} أعمدة كاملة (أجزاء من عشرة) و ${a % 10} مربعات (أجزاء من مئة)`)}</p>`;
  };
  ra.oninput = upd; if (rb) rb.oninput = upd; upd();
};

VIS.nline = (el, o = {}) => {
  if (o.mode === 'cmp') {
    el.innerHTML = `<div class="vis"><h4>📏 خط الأعداد للمقارنة</h4><p class="hint">حرّك المؤشرين لتمثيل كسرين عشريين بين ${ar('0')} و ${ar('1')}؛ العدد الأبعد يمينًا هو الأكبر.</p>
      <svg viewBox="0 0 340 90" class="nl" direction="ltr"></svg>
      <label>العدد الأول: <input type="range" min="0" max="100" value="60" class="ra"></label>
      <label>العدد الثاني: <input type="range" min="0" max="100" value="58" class="rb"></label><p class="big out"></p></div>`;
    const upd = () => {
      const a = +$('.ra', el).value, b = +$('.rb', el).value, X = v => 20 + v * 3;
      let s = `<line x1="20" y1="45" x2="320" y2="45" stroke="#334155" stroke-width="2"/>`;
      for (let j = 0; j <= 10; j++) s += `<line x1="${X(j * 10)}" y1="38" x2="${X(j * 10)}" y2="52" stroke="#334155"/>` + (j % 5 === 0 ? svgT(X(j * 10), 72, dec(j, 1), 'text-anchor="middle" font-size="12"') : '');
      s += `<circle cx="${X(a)}" cy="45" r="7" fill="var(--c1)"/>${svgT(X(a), 26, dec(a, 2), 'text-anchor="middle" font-size="12" fill="var(--c1)"')}`;
      s += `<circle cx="${X(b)}" cy="45" r="7" fill="var(--c2)" opacity=".85"/>${svgT(X(b), 88, dec(b, 2), 'text-anchor="middle" font-size="12" fill="var(--c2)"')}`;
      $('svg', el).innerHTML = s;
      const rel = a > b ? 'أكبر من' : a < b ? 'أصغر من' : 'يساوي';
      $('.out', el).innerHTML = ar(`${(a / 100).toFixed(2)} ${rel} ${(b / 100).toFixed(2)}`);
    };
    $('.ra', el).oninput = upd; $('.rb', el).oninput = upd; upd(); return;
  }
  const P = [{ lo: 340, hi: 350, dp: 0, n: 'لأقرب عشرة' }, { lo: 1400, hi: 1500, dp: 0, n: 'لأقرب مئة' }, { lo: 6, hi: 7, dp: 1, n: 'لأقرب عدد كلي' }, { lo: 2.3, hi: 2.4, dp: 2, n: 'لأقرب جزء من عشرة' }];
  el.innerHTML = `<div class="vis"><h4>📏 التقريب على خط الأعداد</h4><p class="hint">اختر نوع التقريب ثم حرّك النقطة: إلى أي الطرفين هي أقرب؟ (النقطة في المنتصف تُقرّب إلى الأكبر)</p>
    <div class="chips">${P.map((p, i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-i="${i}">${p.n}</button>`).join('')}</div>
    <svg viewBox="0 0 340 90" class="nl" direction="ltr"></svg><input type="range" min="0" max="10" value="7" class="ra" aria-label="موقع النقطة"><p class="big out"></p></div>`;
  let cur = 0;
  const upd = () => {
    const p = P[cur], j = +$('.ra', el).value, step = (p.hi - p.lo) / 10, X = k => 20 + k * 30;
    const v = (p.lo + j * step).toFixed(p.dp), near = j >= 5 ? p.hi : p.lo;
    const f = x => p.dp ? x.toFixed(p.dp === 2 ? 1 : 0) : String(x);
    let s = `<line x1="20" y1="45" x2="320" y2="45" stroke="#334155" stroke-width="2"/>`;
    for (let k = 0; k <= 10; k++) s += `<line x1="${X(k)}" y1="${k === 5 ? 34 : 39}" x2="${X(k)}" y2="${k === 5 ? 56 : 51}" stroke="${k === 5 ? '#dc2626' : '#334155'}" stroke-width="${k === 5 ? 2 : 1}"/>`;
    s += svgT(X(0), 74, f(p.lo), 'text-anchor="middle" font-size="13" font-weight="bold"') + svgT(X(10), 74, f(p.hi), 'text-anchor="middle" font-size="13" font-weight="bold"') + svgT(X(5), 74, 'المنتصف', 'text-anchor="middle" font-size="10" fill="#dc2626"');
    s += `<circle cx="${X(j)}" cy="45" r="8" fill="var(--c1)"/>` + svgT(X(j), 24, v, 'text-anchor="middle" font-size="13" fill="var(--c1)"');
    $('svg', el).innerHTML = s;
    $('.out', el).innerHTML = ar(`${v} ≈ ${f(near)} (${p.n})`);
  };
  $$('.chip', el).forEach(b => b.onclick = () => { cur = +b.dataset.i; $$('.chip', el).forEach(x => x.classList.toggle('on', x === b)); upd(); });
  $('.ra', el).oninput = upd; upd();
};

VIS.area = (el, o = {}) => {
  el.innerHTML = `<div class="vis"><h4>🧱 نموذج المساحة للضرب</h4><p class="hint">نجزّئ العددين إلى عشرات وآحاد، ونضرب كل جزء في الآخر، ثم نجمع النواتج الجزئية (خاصية التوزيع).</p>
    <div class="row"><label class="inl">العدد الأول: <input type="number" min="10" max="99" value="${o.a || 23}" class="inp na"></label>
    <label class="inl">العدد الثاني: <input type="number" min="2" max="99" value="${o.b || 6}" class="inp nb"></label></div>
    <svg viewBox="0 0 340 220" class="am" direction="ltr"></svg><p class="big out"></p></div>`;
  const upd = () => {
    let a = Math.min(99, Math.max(10, +$('.na', el).value || 10)), b = Math.min(99, Math.max(2, +$('.nb', el).value || 2));
    const cs = [a - a % 10, a % 10].filter(Boolean), rs = (b >= 10 ? [b - b % 10, b % 10] : [b]).filter(Boolean);
    const W = 280, H = 160, sw = W / a, sh = H / b;
    let x = 40, s = '', parts = [], colors = ['#bfdbfe', '#bbf7d0', '#fde68a', '#fbcfe8'], ci = 0;
    cs.forEach(c => { let y = 30; const w = Math.max(c * sw, 34);
      s += svgT(x + w / 2, 22, c, 'text-anchor="middle" font-size="13" font-weight="bold"');
      rs.forEach(r => { const h = Math.max(r * sh, 30);
        if (x === 40) s += svgT(26, y + h / 2 + 5, r, 'text-anchor="middle" font-size="13" font-weight="bold"');
        s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${colors[ci++ % 4]}" stroke="#334155"/>` + svgT(x + w / 2, y + h / 2 + 5, `${r * c}`, 'text-anchor="middle" font-size="13"');
        parts.push([r, c]); y += h; });
      x += w; });
    $('svg', el).setAttribute('viewBox', `0 0 ${Math.max(340, x + 10)} 220`);
    $('svg', el).innerHTML = s;
    $('.out', el).innerHTML = ar(`${b} × ${a} = ${parts.map(p => `${p[0]} × ${p[1]}`).join(' + ')} = ${parts.map(p => p[0] * p[1]).join(' + ')} = ${grp(a * b)}`);
  };
  $('.na', el).oninput = upd; $('.nb', el).oninput = upd; upd();
};

VIS.blocks = (el, o = {}) => {
  el.innerHTML = `<div class="vis"><h4>🧊 القسمة بنماذج العشرات والآحاد</h4><p class="hint">نوزع قطع العشرات أولًا، ثم نفك الباقي منها إلى آحاد ونوزعها بالتساوي.</p>
    <div class="row"><label class="inl">المقسوم: <input type="number" min="10" max="99" value="${o.n || 52}" class="inp nn"></label>
    <label class="inl">المقسوم عليه: <input type="number" min="2" max="9" value="${o.d || 4}" class="inp nd"></label></div>
    <div class="groups"></div><ol class="steps"></ol></div>`;
  const upd = () => {
    const n = Math.min(99, Math.max(10, +$('.nn', el).value || 10)), d = Math.min(9, Math.max(2, +$('.nd', el).value || 2));
    const T = Math.floor(n / 10), O = n % 10, tq = Math.floor(T / d), tr = T % d, ones = tr * 10 + O, oq = Math.floor(ones / d), r = ones % d, q = tq * 10 + oq;
    const grpHTML = Array.from({ length: d }, (_, i) => `<div class="grp" role="img" aria-label="${ar(`المجموعة ${i + 1}: ${tq} من العشرات و ${oq} من الآحاد، أي ${q}`)}"><small aria-hidden="true">${ar(`المجموعة ${i + 1}`)}</small><div aria-hidden="true">${'<i class="rod"></i>'.repeat(tq)}${'<i class="unit"></i>'.repeat(oq)}</div><b aria-hidden="true">${ar(q)}</b></div>`).join('');
    $('.groups', el).innerHTML = grpHTML + (r ? `<div class="grp rem" role="img" aria-label="${ar(`الباقي: ${r} آحاد`)}"><small aria-hidden="true">الباقي</small><div aria-hidden="true">${'<i class="unit"></i>'.repeat(r)}</div><b aria-hidden="true">${ar(r)}</b></div>` : '');
    $('.steps', el).innerHTML = [
      `${n} = ${T} عشرات و ${O} آحاد`,
      `نوزع العشرات: ${T} ÷ ${d} = ${tq} لكل مجموعة${tr ? ` ويبقى ${tr}` : ''}`,
      tr ? `نفك ${tr} ${tr > 1 ? 'عشرات' : 'عشرة'} إلى آحاد: ${tr * 10} + ${O} = ${ones} آحادًا` : `الآحاد: ${O}`,
      `نوزع الآحاد: ${ones} ÷ ${d} = ${oq} لكل مجموعة${r ? ` والباقي ${r}` : ''}`,
      `الناتج: ${n} ÷ ${d} = ${q}${r ? ` والباقي ${r}` : ''}`].map(t => `<li>${ar(t)}</li>`).join('');
  };
  $('.nn', el).oninput = upd; $('.nd', el).oninput = upd; upd();
};

VIS.machine = el => {
  el.innerHTML = `<div class="vis"><h4>⚙️ آلة الدالة</h4><p class="hint">اختر القاعدة، ثم أدخل عددًا واضغط «شغّل». لاحظ كيف تتكوّن جدول الدالة.</p>
    <div class="row"><label class="inl">القاعدة: <select class="inp op"><option value="+">أضف</option><option value="-">اطرح</option><option value="*" selected>اضرب في</option><option value="/">اقسم على</option></select></label>
    <input type="number" class="inp k" value="5" min="1" max="12" aria-label="عدد القاعدة"></div>
    <div class="machine"><div class="mbox"><small>المدخلة</small><input type="number" class="inp x" value="4" aria-label="المدخلة"></div><div class="mcore">⚙️<span class="rl"></span></div><div class="mbox out"><small>المخرجة</small><b class="y">؟</b></div></div>
    <button class="btn primary run">شغّل الآلة ▶</button><p class="msg"></p><table class="ft hist"><tr class="hx"><th>المدخلة</th></tr><tr class="hy"><th>المخرجة</th></tr></table></div>`;
  const rule = () => { const op = $('.op', el).value, k = +$('.k', el).value || 1; return { op, k, t: { '+': 'أضف', '-': 'اطرح', '*': 'اضرب في', '/': 'اقسم على' }[op] + ' ' + k }; };
  const reset = () => { $('.rl', el).innerHTML = ar(rule().t); $('.hx', el).innerHTML = '<th>المدخلة</th>'; $('.hy', el).innerHTML = '<th>المخرجة</th>'; $('.y', el).textContent = '؟'; };
  $('.op', el).onchange = reset; $('.k', el).oninput = reset;
  $('.run', el).onclick = () => {
    const { op, k } = rule(), x = +$('.x', el).value; let y;
    if (op === '+') y = x + k; if (op === '-') y = x - k; if (op === '*') y = x * k; if (op === '/') y = x / k;
    if (y < 0 || !Number.isInteger(y)) { $('.msg', el).innerHTML = ar(op === '/' ? `اختر مدخلة تقبل القسمة على ${k}` : 'اختر مدخلة أكبر'); return; }
    $('.msg', el).textContent = '';
    const m = $('.mcore', el); m.classList.remove('spin'); void m.offsetWidth; m.classList.add('spin');
    setTimeout(() => { $('.y', el).innerHTML = ar(y); $('.hx', el).insertAdjacentHTML('beforeend', `<td>${ar(x)}</td>`); $('.hy', el).insertAdjacentHTML('beforeend', `<td>${ar(y)}</td>`); }, 450);
  };
  reset();
};

VIS.balance = (el, o = {}) => {
  const mode = o.mode || 'add';
  el.innerHTML = `<div class="vis"><h4>⚖️ ميزان المعادلات</h4><p class="hint">المعادلة ميزان متوازن: ما نفعله في كفة نفعله في الأخرى.</p>
    <p class="big eq"></p><div class="scale"><div class="pan p1"></div><div class="fulcrum">▲</div><div class="pan p2"></div></div>
    <div class="row"><button class="btn primary step"></button><button class="btn new">معادلة جديدة 🔄</button></div><p class="big out"></p></div>`;
  let x, a, b, done;
  const cubes = (n, cls = '') => '<i class="cube ' + cls + '"></i>'.repeat(n);
  const draw = () => {
    if (mode === 'add') {
      $('.eq', el).innerHTML = ar(`س + ${a} = ${b}`);
      $('.p1', el).innerHTML = `<span class="xbox">س</span>${cubes(a, done ? 'gone' : '')}`;
      $('.p2', el).innerHTML = cubes(b - a) + cubes(a, done ? 'gone' : '');
      $('.step', el).innerHTML = ar(`احذف ${a} من كل كفة`);
    } else {
      $('.eq', el).innerHTML = ar(`${a}س = ${b}`);
      $('.p1', el).innerHTML = '<span class="xbox">س</span>'.repeat(a);
      $('.p2', el).innerHTML = done ? Array.from({ length: a }, () => `<span class="cgrp">${cubes(x)}</span>`).join('') : cubes(b);
      $('.step', el).innerHTML = ar(`وزّع المكعبات على ${a} مجموعات`);
    }
    $('.out', el).innerHTML = done ? ar(`س = ${x} ✔ (تحقق: ${mode === 'add' ? `${x} + ${a} = ${b}` : `${a} × ${x} = ${b}`})`) : '';
  };
  const fresh = () => { done = false; if (mode === 'add') { x = R(2, 7); a = R(1, 6); b = x + a; } else { a = R(2, 4); x = R(2, 5); b = a * x; } draw(); };
  $('.step', el).onclick = () => { done = true; draw(); };
  $('.new', el).onclick = fresh; fresh();
};

VIS.fbars = (el, o = {}) => {
  el.innerHTML = `<div class="vis"><h4>🍫 أشرطة الكسور</h4><p class="hint">غيّر البسط والمقام وشاهد الكسر بالنموذج وعلى خط الأعداد.</p>
    <div class="row"><label class="inl">البسط: <input type="number" min="0" max="36" value="${o.n || 7}" class="inp fn"></label>
    <label class="inl">المقام: <input type="number" min="2" max="12" value="${o.d || 4}" class="inp fd"></label></div>
    <div class="bars"></div><svg viewBox="0 0 340 70" class="nl" direction="ltr"></svg><p class="big out"></p></div>`;
  const upd = () => {
    const d = Math.min(12, Math.max(2, +$('.fd', el).value || 2)), n = Math.min(3 * d, Math.max(0, +$('.fn', el).value || 0));
    const nb = Math.max(1, Math.ceil(n / d));
    let h = '', left = n;
    for (let i = 0; i < nb; i++) { h += '<div class="fbar">'; for (let j = 0; j < d; j++) { h += `<i class="${left > 0 ? 'on' : ''}"></i>`; left--; } h += '</div>'; }
    $('.bars', el).innerHTML = h;
    const max = Math.max(1, nb), X = v => 20 + v / max * 300;
    let s = `<line x1="20" y1="30" x2="320" y2="30" stroke="#334155" stroke-width="2"/>`;
    for (let k = 0; k <= max * d; k++) s += `<line x1="${X(k / d)}" y1="${k % d ? 25 : 20}" x2="${X(k / d)}" y2="${k % d ? 35 : 40}" stroke="#334155"/>`;
    for (let w = 0; w <= max; w++) s += svgT(X(w), 58, w, 'text-anchor="middle" font-size="13" font-weight="bold"');
    if (max === 1) s += svgT(X(0.5), 58, '½', 'text-anchor="middle" font-size="12" fill="#64748b"');
    s += `<circle cx="${X(n / d)}" cy="30" r="7" fill="var(--c1)"/>`;
    $('svg', el).innerHTML = s;
    const q = Math.floor(n / d), r = n % d;
    let t = `[${n}/${d}]`;
    if (n >= d) t += ` = ${r ? `${q}[${r}/${d}]` : q}` + (r ? `  (${q} × ${d} + ${r} = ${n})` : '');
    else if (n > 0) { const v = n / d, near = v < 0.25 ? '0' : v < 0.75 ? '[1/2]' : '1'; t += ` ≈ ${near}`; }
    $('.out', el).innerHTML = ar(t);
  };
  $('.fn', el).oninput = upd; $('.fd', el).oninput = upd; upd();
};

VIS.plan = el => {
  el.innerHTML = `<div class="vis"><h4>🧭 خطوات حل المسألة الأربع</h4><div class="plan4">
    <div><b>١ افهم</b><p>ما المعطيات؟ ما المطلوب؟</p></div><div><b>٢ خطط</b><p>اختر الخطة المناسبة.</p></div>
    <div><b>٣ حل</b><p>نفّذ الخطة خطوة خطوة.</p></div><div><b>٤ تحقق</b><p>هل الإجابة معقولة؟ عوّض وتأكد.</p></div></div></div>`;
};

/* عرض المثال المحلول خطوة بخطوة */
function stepReveal(el, ex) {
  el.innerHTML = `<div class="vis"><h4>🎞️ مثال محلول خطوة بخطوة</h4><p class="big">${ar(ex.q)}</p><ol class="steps reveal">${ex.s.map(s => `<li>${ar(s)}</li>`).join('')}</ol>
    <div class="row"><button class="btn primary nx">اعرض الخطوة التالية ▶</button><button class="btn rs">من البداية ↺</button></div></div>`;
  let k = 0; const li = $$('li', el);
  const upd = () => { li.forEach((l, i) => l.classList.toggle('show', i < k)); $('.nx', el).disabled = k >= li.length; };
  $('.nx', el).onclick = () => { k++; upd(); }; $('.rs', el).onclick = () => { k = 0; upd(); }; upd();
}

/* =========================================================
   الصفحات
   ========================================================= */
function lessonCard(x) {
  const p = PROG.get(x.id), T0 = TYPES[x.type];
  const badge = p === undefined ? '' : p >= 80 ? '<span class="badge ok">✔ متقن</span>' : `<span class="badge">${ar(p + '%')}</span>`;
  return `<a class="lcard t-${x.type}" href="lesson.html?id=${x.id}"><span class="lic">${T0.i}</span><span><small>${T0.t}</small><b>${x.t}</b></span>${badge}</a>`;
}

function pageHome() {
  layout('home');
  const days = Math.ceil((new Date('2027-01-03T00:00:00+03:00') - new Date()) / 864e5);
  const p = PROG.all(); const started = Object.keys(p).length;
  const firstUndone = LESSONS.find(x => isTeach(x.id) && (p[x.id] || 0) < 80) || LESSONS[1];
  $('#main').innerHTML = `
  <section class="hero"><div class="wrap">
    <div><span class="pill">الصف الخامس · الفصل الدراسي الأول</span>
    <h1>رياضياتي للصف الخامس ابتدائي</h1>
    <p>تعلّم دروس الكتاب خطوة خطوة، ثم استعد للاختبار المركزي.</p>
    <a class="btn primary lg" href="lesson.html?id=${firstUndone.id}">${started ? `أكمل: ${firstUndone.t} ←` : 'ابدأ من الدرس الأول ←'}</a></div>
    ${days > 0 ? `<div class="countdown card"><b>${ar(days)}</b><span>يومًا على الاختبارات النهائية</span></div>` : ''}
  </div></section>

  <section class="wrap search"><form id="qform" role="search"><label for="q" class="sr">ابحث عن درس</label>
    <span aria-hidden="true">🔍</span><input id="q" type="search" placeholder="ابحث عن درس... مثل: القسمة، الكسور العشرية" autocomplete="off"><button class="btn primary">ابحث</button></form>
    <div id="qres" aria-live="polite"></div>
    <div class="qtags">${['الكسور العشرية', 'القسمة', 'الضرب', 'المعادلات', 'الأعداد الكسرية', 'التقريب'].map(t => `<button type="button" class="qtag">${t}</button>`).join('')}</div>
    <p class="soon"><span aria-hidden="true">🗓️</span> <b>قريبًا:</b> دروس الفصل الدراسي الثاني</p></section>

  <section class="wrap"><h2 class="sec">🧭 طريقك في الموقع</h2><ol class="path">
    <li><a class="card" href="#chapters"><b>${ar(1)}</b><span>📚 الدروس</span><small>فصلًا بعد فصل</small></a></li>
    <li><a class="card" href="review.html"><b>${ar(2)}</b><span>🗂️ المراجعة</span><small>بطاقات سريعة</small></a></li>
    <li><a class="card" href="central.html"><b>${ar(3)}</b><span>📝 الاختبار المركزي</span><small>نماذج محاكية</small></a></li></ol></section>

  <section class="wrap" id="chapters"><h2 class="sec">📚 الفصول</h2><div class="chs">${CHAPTERS.map(c => { const pr = chapterProgress(c.n), pct = Math.round(pr.done / pr.total * 100), ls = chapterLessons(c.n);
    const here = started && firstUndone.ch === c.n, nextL = ls.find(x => isTeach(x.id) && (PROG.get(x.id) || 0) < 80) || ls[0];
    const bests = [1, 2, 3, 4, 5].map(k => localStorage.getItem(`m5-cht-${c.n}-${k}`)).filter(v => v !== null).map(Number);
    const begun = ls.some(x => PROG.get(x.id) !== undefined);
    const mins = ls.reduce((s, x) => s + lessonMin(x), 0);
    const st = pct === 100 ? ['done', '🏅 مكتمل'] : begun ? ['mid', 'قيد التعلّم'] : ['new', 'لم يبدأ'];
    return `
    <div class="ch card${here ? ' here' : ''}" style="--cc:${c.c}"><div class="chtop"><span class="chn">${ar(`الفصل ${c.n}`)}</span>${here ? '<span class="here-tag">📍 أنت هنا</span>' : ''}<span class="stag ${st[0]}">${st[1]}</span></div>
    <a class="chlink" href="chapter.html?c=${c.n}">${art(c.n, 'chart')}<b>${c.icon} ${c.t}</b></a>
    <div class="chmeta">⏱ ${ar(`نحو ${mins} دقيقة`)} · 📚 ${ar(`${ls.length} دروس`)}</div>
    <ol class="chls" aria-label="دروس الفصل ${c.n}">${ls.map((x, k) => { const p = PROG.get(x.id); return `<li><a href="lesson.html?id=${x.id}" class="${p >= 80 ? 'ok' : p !== undefined ? 'mid' : ''}"><span class="lnum">${p >= 80 ? '✔' : ar(k + 1)}</span><span class="lt">${x.t}</span><span class="lmin">${ar(lessonMin(x) + ' د')}</span></a></li>`; }).join('')}</ol>
    <div class="chprog"><span class="lbl">نسبة الإنجاز</span><span class="pv">${ar(pct + '%')}</span></div><div class="meter"><i style="width:${pct}%"></i></div>
    <small>${ar(`الدروس المتقنة: ${pr.done} من ${pr.total}`)}</small>
    <div class="chact"><a class="btn primary wide" href="lesson.html?id=${nextL.id}">${pct === 100 ? 'راجع الفصل ←' : begun ? `أكمل: ${nextL.t} ←` : 'ابدأ الفصل ←'}</a>
    ${c.n <= 3 ? `<a class="btn wide" href="chtest.html?c=${c.n}&m=1">📝 اختبار الفصل${bests.length ? ` · ${ar(`أفضل نتيجة ${Math.max(...bests)}/20`)}` : ''}</a>` : ''}
    ${begun ? `<button class="reset" data-c="${c.n}">↺ ابدأ الفصل من جديد</button>` : ''}</div></div>`; }).join('')}</div></section>

  <section class="wrap why"><h2 class="sec">💡 لماذا رياضياتي؟</h2><div class="whys">
    <div class="card" style="--cc:#2563eb"><span>📘</span><b>مطابق للكتاب</b><p>دروس الفصل الدراسي الأول بترتيب كتاب الرياضيات للصف الخامس.</p></div>
    <div class="card" style="--cc:#db2777"><span>🎬</span><b>شرح بالفيديو</b><p>لكل درس فيديو من «عين دروس» وفيديو من «أكاديمية سعيد الشلوي».</p></div>
    <div class="card" style="--cc:#059669"><span>✅</span><b>تدريب وتصحيح فوري</b><p>أسئلة بعد كل درس مع شرح الإجابة، واختبارات بنماذج الفصول.</p></div>
    <div class="card" style="--cc:#d97706"><span>🆓</span><b>مجاني ودون تسجيل</b><p>كل الدروس مفتوحة، ويُحفظ تقدّمك على جهازك.</p></div></div></section>`;
  $$('.reset').forEach(b => b.onclick = () => {
    const n = +b.dataset.c;
    if (!confirm(`سيُمسح تقدّمك في الفصل ${n} فقط، ونتائج اختباراته. هل أنت متأكد؟`)) return;
    const a = PROG.all(); chapterLessons(n).forEach(x => delete a[x.id]); localStorage.setItem('m5:p', JSON.stringify(a));
    [1, 2, 3, 4, 5].forEach(k => localStorage.removeItem(`m5-cht-${n}-${k}`)); location.reload();
  });
  const box = $('#q'), out = $('#qres');
  const norm = s => s.replace(/[ًٌٍَُِّْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  const find = v => { v = norm(v.trim()); if (!v) { out.innerHTML = ''; return; }
    const byT = LESSONS.filter(x => norm(x.t).includes(v));
    const hits = (byT.length ? byT : LESSONS.filter(x => norm(CHAPTERS[x.ch - 1].t).includes(v))).slice(0, 8);
    out.innerHTML = hits.length ? hits.map(x => `<a href="lesson.html?id=${x.id}">${TYPES[x.type].i} ${x.t} <small>${ar(`الفصل ${x.ch}`)}</small></a>`).join('') : '<p class="note">لا توجد دروس بهذا الاسم. جرّب كلمة أخرى.</p>'; };
  box.oninput = () => find(box.value);
  $('#qform').onsubmit = e => { e.preventDefault(); const a = $('#qres a'); if (a) location.href = a.href; };
  $$('.qtag').forEach(t => t.onclick = () => { box.value = t.textContent; find(box.value); box.focus(); });
}
/* الوقت المتوقع للدرس بالدقائق حسب نوعه */
function lessonMin(x) { return { prep: 5, lesson: 15, plan: 10, invest: 10, game: 5 }[x.type] || 10; }
function pageChapter() {
  layout('lessons');
  const n = +qp('c') || 1, c = CHAPTERS[n - 1], pr = chapterProgress(n);
  document.title = `الفصل ${n}: ${c.t} | ${SITE}`;
  $('#main').innerHTML = `<div class="wrap">${crumbs([['الرئيسية', 'index.html'], ['الدروس', 'index.html#chapters'], [`الفصل ${ar(n)}: ${c.t}`]])}
    <header class="phead" style="--cc:${c.c}"><span class="chi">${c.icon}</span><div><small>${ar(`الفصل ${n}`)}</small><h1>${c.t}</h1>
    <p><b>الهدف:</b> ${ar(OBJ[c.o].d)}</p><div class="meter"><i style="width:${Math.round(pr.done / pr.total * 100)}%"></i></div><small>${ar(`أتقنت ${pr.done} من ${pr.total} دروس`)}</small></div></header>
    <a class="btn primary lg" href="lesson.html?id=${chapterLessons(n)[0].id}">ابدأ أول دروس الفصل ←</a><div class="lgrid">${chapterLessons(n).map(lessonCard).join('')}</div>
    ${typeof chTestSection === 'function' ? chTestSection(n) : ''}
    <div class="pager">${n > 1 ? `<a class="btn" href="chapter.html?c=${n - 1}">→ الفصل السابق</a>` : '<span></span>'}${n < 6 ? `<a class="btn" href="chapter.html?c=${n + 1}">الفصل التالي ←</a>` : '<a class="btn primary" href="review.html">التالي: المراجعة ←</a>'}</div></div>`;
}

function pageLesson() {
  layout('lessons');
  const id = qp('id') || '002', les = lessonById(id) || LESSONS[1], ch = CHAPTERS[les.ch - 1];
  const all = LESSONS, ix = all.indexOf(les), prev = all[ix - 1], next = all[ix + 1];
  const C = CONTENT[les.id];
  document.title = `${les.t} | الفصل ${les.ch} | ${SITE}`;
  const side = `<aside class="side card"><h3>${ch.icon} ${ar(`دروس الفصل ${ch.n}`)}</h3><ol>${chapterLessons(ch.n).map(x => {
    const p = PROG.get(x.id); return `<li class="${x.id === les.id ? 'cur' : ''}">${x.id === les.id ? `<b>${x.t}</b>` : `<a href="lesson.html?id=${x.id}">${x.t}</a>`}${p >= 80 ? ' ✔' : ''}</li>`; }).join('')}</ol>
    <a href="chapter.html?c=${ch.n}">كل دروس الفصل ←</a></aside>`;
  const pager = `<div class="pager">${prev ? `<a class="btn" href="lesson.html?id=${prev.id}">→ ${prev.t}</a>` : '<span></span>'}${next ? `<a class="btn" href="lesson.html?id=${next.id}">${next.t} ←</a>` : '<a class="btn primary" href="review.html">التالي: المراجعة ←</a>'}</div>`;
  $('#main').innerHTML = `<div class="wrap">${crumbs([['الرئيسية', 'index.html'], [`الفصل ${ar(ch.n)}: ${ch.t}`, `chapter.html?c=${ch.n}`], [les.t]])}
    <div class="lesson-layout"><article class="lmain">
      <header class="lhead" style="--cc:${ch.c}"><small>${TYPES[les.type].i} ${TYPES[les.type].t} · ${ar(`الفصل ${ch.n}`)}: ${ch.t}</small><h1>${les.t}</h1>
      <div class="row"><span class="ocode">${ch.o.replace('O', 'هدف ')}: ${OBJ[ch.o].t}</span><button class="btn sm tts">🔊 استمع</button></div></header>
      <div id="lbody"></div></article>${side}</div>${pager}</div>`;
  $('.tts').onclick = () => speak(($('.panel.on') || $('#lbody')).innerText);
  const body = $('#lbody');
  const T0 = les.type;
  if (C) return lessonTabs(body, les, C, next);
  if (T0 === 'prep') {
    const learn = chapterLessons(ch.n).filter(x => ['lesson', 'plan', 'invest'].includes(x.type));
    body.innerHTML = `<div class="card"><h2>🚀 استعد للفصل</h2><p>في هذا الفصل ستتعلم:</p><ul class="cols">${learn.map(x => `<li>${x.t}</li>`).join('')}</ul>
      <p><b>هدف الفصل:</b> ${ar(OBJ[ch.o].d)}</p><p>أجب عن أسئلة التهيئة لتتأكد من جاهزيتك؛ ستحصل على تغذية راجعة بعد كل سؤال.</p></div><div id="qz"></div>`;
    const go = () => runQuiz($('#qz'), shuffle(PREP[ch.n]).map(s => fromStatic(s, les.id)), { retry: go, next: next ? [`ابدأ: ${next.t} ←`, `lesson.html?id=${next.id}`] : null, onEnd: p => PROG.set(les.id, p) });
    go(); return;
  }
  if (T0 === 'game') { body.innerHTML = '<div id="qz"></div>'; runGame($('#qz'), teachIn(ch.n, true).filter(x => x < les.id), 'c' + ch.n); return; }
}

function lessonTabs(body, les, C, next) {
  const tabs = [['d', 'اكتشف', '💡'], ['w', 'شاهد', '🎬'], ['l', 'تعلّم', '📖'], ['p', 'تدرّب', '✏️'], ['r', 'راجع', '🗂️']];
  const V = VIDEOS[les.id] || {};
  const ytQ = ch => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(`${les.t} الرياضيات خامس ابتدائي ${ch}`);
  const vcard = (key, name, chQ) => `<div class="card vidcard"><h3>🎬 شرح ${name}</h3>${V[key]
    ? `<div class="vid" data-v="${V[key]}" data-n="${name}"><button class="btn primary vplay" aria-label="تشغيل فيديو شرح ${les.t} من ${name}">▶ تشغيل الفيديو</button><img src="https://i.ytimg.com/vi/${V[key]}/hqdefault.jpg" alt="صورة مصغّرة لفيديو شرح درس ${les.t} من ${name}" loading="lazy"></div>
       <p class="note"><a href="https://www.youtube.com/watch?v=${V[key]}" target="_blank" rel="noopener">افتح الفيديو في يوتيوب</a></p>`
    : `<p class="note"><a href="${ytQ(chQ)}" target="_blank" rel="noopener">ابحث عن شرح «${les.t}» في ${name}</a></p>`}</div>`;
  body.innerHTML = `<div class="tabs" role="tablist" aria-label="خطوات الدرس">${tabs.map((t, i) => `<button role="tab" id="tab-${t[0]}" aria-controls="pn-${t[0]}" class="tab ${i ? '' : 'on'}" data-t="${t[0]}" aria-selected="${!i}"><span aria-hidden="true">${t[2]}</span>${ar(i + 1)} ${t[1]}</button>`).join('')}</div>
  <section class="panel on" data-p="d"><div class="card hook"><div class="hookrow"><div><h2>💡 فكّر</h2><p class="lead">${ar(C.hook)}</p></div>${art(les.ch, 'hookart')}</div></div>
    <div class="card"><h3>🎯 هدف الدرس</h3><p>${ar(C.goal)}</p></div></section>
  <section class="panel" data-p="w"><div class="vids">${vcard('ain', 'قناة عين دروس', 'عين دروس')}${vcard('saeed', 'أكاديمية سعيد الشلوي', 'سعيد الشلوي')}</div>
    <div id="vis"></div>${C.vis !== 'none' && C.vis !== 'plan' ? '' : '<div id="vis2"></div>'}</section>
  <section class="panel" data-p="l"><div class="card explain"><h2>📖 الشرح</h2>${ar(C.explain)}</div><div id="ex"></div>
    <div class="card warn"><h3>⚠️ خطأ شائع</h3><p>${ar(C.mis)}</p></div></section>
  <section class="panel" data-p="p"><div id="qz"><div class="card center"><h2>✏️ تدرّب</h2><p>${C.st ? 'حل المسائل الآتية مستعملًا خطة حل المسألة.' : 'أسئلة جديدة في كل مرة'}، مع تغذية راجعة وتفسير بعد كل سؤال. معيار الإتقان ${ar('80%')}.</p>
    ${PROG.get(les.id) !== undefined ? `<p>${ar(`أفضل نتيجة لك: ${PROG.get(les.id)}%`)}</p>` : ''}<button class="btn primary lg startq">ابدأ التدريب</button></div></div></section>
  <section class="panel" data-p="r"><div class="card sumcard"><h2>🗂️ تذكّر</h2><p class="lead">${ar(C.sum)}</p><h3>المثال المحلول</h3><p>${ar(C.ex.q)}</p><ol>${C.ex.s.map(s => `<li>${ar(s)}</li>`).join('')}</ol></div>
    <div class="card status"></div></section>
  <div class="tabnav"><button class="btn prevt">→ السابق</button><button class="btn primary nextt">التالي ←</button></div>`;
  $$('.panel').forEach(p => { p.setAttribute('role', 'tabpanel'); p.id = 'pn-' + p.dataset.p; p.setAttribute('aria-labelledby', 'tab-' + p.dataset.p); });
  $$('.vid').forEach(v => v.querySelector('.vplay').onclick = () => {
    v.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.dataset.v}?autoplay=1&rel=0" title="فيديو شرح ${les.t} من ${v.dataset.n}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  });
  const visEl = $('#vis');
  if (C.vis === 'none') stepReveal(visEl, C.ex);
  else { VIS[C.vis](visEl, C.visOpt || {}); a11yVis(visEl); if (C.vis === 'plan') stepReveal($('#vis2'), C.ex); }
  stepReveal($('#ex'), C.ex);
  const status = () => {
    const p = PROG.get(les.id);
    $('.status').innerHTML = p === undefined ? '<p>لم تتدرب على هذا الدرس بعد. ارجع إلى خطوة «تدرّب».</p>'
      : p >= 80 ? `<p class="okt">${ar(`✔ أتقنت هذا الدرس (أفضل نتيجة ${p}%).`)}</p>${next ? `<a class="btn primary" href="lesson.html?id=${next.id}">الدرس التالي: ${next.t} ←</a>` : ''}`
      : `<p>${ar(`أفضل نتيجة لك ${p}%، ومعيار الإتقان 80%. أعد التدريب بعد مراجعة الشرح.`)}</p>`;
  };
  status();
  let cur = 0;
  const go = i => {
    cur = Math.max(0, Math.min(tabs.length - 1, i));
    $$('.tab').forEach((b, k) => { b.classList.toggle('on', k === cur); b.setAttribute('aria-selected', k === cur); });
    $$('.panel').forEach((p, k) => p.classList.toggle('on', k === cur));
    $('.prevt').disabled = cur === 0; $('.nextt').textContent = cur === tabs.length - 1 ? 'الدرس التالي ←' : `التالي: ${tabs[cur + 1][1]} ←`;
    if (window.speechSynthesis) speechSynthesis.cancel();
    history.replaceState(null, '', `?id=${les.id}#${tabs[cur][0]}`);
  };
  $$('.tab').forEach((b, k) => b.onclick = () => go(k));
  $('.prevt').onclick = () => { go(cur - 1); scrollTo({ top: 0, behavior: 'smooth' }); };
  $('.nextt').onclick = () => { if (cur === tabs.length - 1) { location.href = next ? `lesson.html?id=${next.id}` : 'review.html'; } else { go(cur + 1); $('.tabs').scrollIntoView({ behavior: 'smooth' }); } };
  const startQ = () => runQuiz($('#qz'), practiceSet(les.id), { retry: startQ, next: ['المراجعة ←', '#r'], onEnd: p => { PROG.set(les.id, p); status(); } });
  $('.startq').onclick = startQ;
  $('#qz').addEventListener('click', e => { const a = e.target.closest('a[href="#r"]'); if (a) { e.preventDefault(); go(4); } });
  const h = location.hash.slice(1); const hi = tabs.findIndex(t => t[0] === h); go(hi >= 0 ? hi : 0);
}

/* ---------- الاختبارات المركزية ---------- */
function centralModel(m) {
  if (m === 'A' || m === 'B') {
    const c = CENTRAL[m];
    return { name: c.name, mcq: c.mcq.map(x => ({ q: x.q, choices: x.c, a: x.a, why: x.w, l: x.l })), tf: c.tf.map(x => ({ ...x })), essay: c.essay };
  }
  const dist = [3, 3, 3, 3, 2, 2], tfd = [2, 2, 2, 2, 1, 1], mcqs = [], tfs = [], seen = new Set();
  const one = ids => { let q, k = 0; do { const id = pick(ids); q = Object.assign(GEN[pick(CONTENT[id].gen)](), { l: id }); k++; } while (seen.has(q.q) && k < 20); seen.add(q.q); return q; };
  CHAPTERS.forEach((c, i) => {
    const ids = teachIn(c.n, true);
    for (let j = 0; j < dist[i]; j++) mcqs.push(one(ids));
    for (let j = 0; j < tfd[i]; j++) {
      const g = one(ids), truth = Math.random() < 0.5;
      const wrongs = g.choices.map((_, k) => k).filter(k => k !== g.a);
      const shown = truth ? g.choices[g.a] : g.choices[pick(wrongs)];
      tfs.push({ q: `${g.q}<div class="tfans">الإجابة المقترحة: <b>${shown}</b></div>`, t: truth, w: g.why + (truth ? '' : ` — الإجابة الصحيحة: ${g.choices[g.a]}`), l: g.l });
    }
  });
  return { name: 'نموذج عشوائي', mcq: mcqs, tf: tfs, essay: shuffle(ESSAY_BANK).slice(0, 2) };
}

function pageCentral() {
  layout('central');
  const m = qp('m');
  if (!m) {
    const last = k => { const v = localStorage.getItem('m5:c' + k); return v ? `<small class="badge">${ar(`آخر نتيجة: ${v} من 40`)}</small>` : ''; };
    $('#main').innerHTML = `<div class="wrap">${crumbs([['الرئيسية', 'index.html'], ['الاختبارات المركزية']])}
    <header class="phead"><span class="chi">📝</span><div><h1>الاختبارات المركزية</h1><p>اختر نموذجًا وابدأ. ٤٠ درجة في ٦٠ دقيقة تقريبًا.</p></div></header>
    <h2 class="sec">اختر نموذجًا</h2><div class="grid3">
      <a class="card feat" href="central.html?m=A"><span>🅰️</span><b>النموذج (أ)</b><p>نموذج ثابت يغطي جميع الفصول.</p>${last('A')}</a>
      <a class="card feat" href="central.html?m=B"><span>🅱️</span><b>النموذج (ب)</b><p>نموذج مكافئ بأسئلة مختلفة.</p>${last('B')}</a>
      <a class="card feat" href="central.html?m=R"><span>🎲</span><b>نموذج عشوائي</b><p>أسئلة جديدة في كل مرة بالتوزيع نفسه.</p>${last('R')}</a></div>
    <h2 class="sec">🎬 فيديو: تدريبات على الاختبارات المركزية</h2>
    <div class="card vidcard" style="max-width:640px"><div class="vid" id="cvid"><button class="vplay" aria-label="تشغيل فيديو تدريبات على الاختبارات المركزية - الفصل الرابع: القسمة"><img src="https://i.ytimg.com/vi/D49qZi6F7qc/hqdefault.jpg" alt="صورة مصغرة لفيديو تدريبات على الاختبارات المركزية" loading="lazy"><span aria-hidden="true">▶</span></button></div>
      <p><b>تدريبات على الاختبارات المركزية: الفصل الرابع (القسمة)</b><br><small>قناة رياضيات ابتدائي - حسن القرني</small> · <a href="https://youtu.be/D49qZi6F7qc" target="_blank" rel="noopener">فتح في يوتيوب ↗</a></p></div>
    <details class="card"><summary><b>📋 مواصفات النموذج</b></summary><table class="tbl"><tr><th>نوع السؤال</th><th>العدد</th><th>الدرجة</th></tr>
      <tr><td>اختيار من متعدد</td><td>${ar(16)}</td><td>${ar('16 (درجة لكل سؤال)')}</td></tr><tr><td>صواب أو خطأ</td><td>${ar(10)}</td><td>${ar('10 (درجة لكل عبارة)')}</td></tr>
      <tr><td>أسئلة مقالية</td><td>${ar(2)}</td><td>${ar('14 (7 درجات لكل سؤال)')}</td></tr><tr><th>المجموع</th><th>${ar(28)}</th><th>${ar(40)}</th></tr></table><p class="note">الأسئلة من إعداد الموقع ومحاكية للنمط، وليست أسئلة رسمية.</p></details></div>`;
    $('#cvid .vplay').onclick = () => { $('#cvid').innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/D49qZi6F7qc?autoplay=1&rel=0" title="تدريبات على الاختبارات المركزية - الفصل الرابع: القسمة" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>'; };
    return;
  }
  const M0 = centralModel(m);
  document.title = `${M0.name} | الاختبار المركزي | ${SITE}`;
  const radio = (name, opts) => opts.map((o, k) => `<label class="opt"><input type="radio" name="${name}" value="${k}"><span class="key">${o[0]}</span><span>${ar(o[1])}</span></label>`).join('');
  $('#main').innerHTML = `<div class="wrap">${crumbs([['الرئيسية', 'index.html'], ['الاختبارات المركزية', 'central.html'], [M0.name]])}
  <div class="exam-bar"><b>${M0.name}</b><span class="timer">⏱ ${ar('60:00')}</span><span class="cnt"></span><button class="btn primary submit">تسليم الاختبار</button></div>
  <div id="summary"></div>
  <form class="exam" onsubmit="return false">
  <h2 class="sec">السؤال الأول: اختر الإجابة الصحيحة <small>(${ar(16)} درجة)</small></h2>
  ${M0.mcq.map((q, i) => `<div class="eq card" data-i="${i}"><div class="qn">${ar(i + 1)}</div><div class="qtext">${ar(q.q)}</div><div class="opts">${radio('m' + i, q.choices.map((c, k) => [KEYS[k], c]))}</div><div class="fb"></div></div>`).join('')}
  <h2 class="sec">السؤال الثاني: ضع علامة (✔) أمام العبارة الصحيحة وعلامة (✘) أمام العبارة الخاطئة <small>(${ar(10)} درجات)</small></h2>
  ${M0.tf.map((q, i) => `<div class="eq card tf" data-i="${i}"><div class="qn">${ar(i + 1)}</div><div class="qtext">${ar(q.q)}</div><div class="opts row">${radio('t' + i, [['✔', 'صواب'], ['✘', 'خطأ']])}</div><div class="fb"></div></div>`).join('')}
  <h2 class="sec">السؤال الثالث: أجب عما يأتي <small>(${ar(14)} درجة)</small></h2>
  ${M0.essay.map((q, i) => `<div class="eq card essay" data-i="${i}"><div class="qn">${ar(i + 1)}</div><div class="qtext">${ar(q.q)}</div><textarea rows="6" placeholder="اكتب حلك هنا بخطوات واضحة..." aria-label="إجابة السؤال المقالي ${i + 1}"></textarea><div class="fb"></div></div>`).join('')}
  <button class="btn primary lg submit">تسليم الاختبار</button></form></div>`;
  const total = M0.mcq.length + M0.tf.length;
  const count = () => { const n = $$('.exam input[type=radio]:checked').length; $('.cnt').innerHTML = ar(`أجبت ${n} من ${total}`); };
  $$('.exam input').forEach(x => x.onchange = count); count();
  let left = 3600, done = false;
  const tick = setInterval(() => { left--; $('.timer').innerHTML = ar(`⏱ ${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`); if (left <= 0) { clearInterval(tick); grade(true); } }, 1000);
  const grade = auto => {
    if (done) return;
    const n = $$('.exam input[type=radio]:checked').length;
    if (!auto && n < total && !confirm(`لم تُجب عن ${total - n} سؤالًا. هل تريد التسليم؟`)) return;
    done = true; clearInterval(tick);
    let obj = 0; const byC = {}; const add = (l, ok) => { const c = lessonById(l).ch; byC[c] = byC[c] || { ok: 0, n: 0, wrong: new Set() }; byC[c].n++; if (ok) byC[c].ok++; else byC[c].wrong.add(l); };
    M0.mcq.forEach((q, i) => {
      const box = $(`.eq[data-i="${i}"]:not(.tf):not(.essay)`), sel = $(`input[name=m${i}]:checked`), k = sel ? +sel.value : -1, ok = k === q.a;
      if (ok) obj++; add(q.l, ok);
      $$('label.opt', box).forEach((lb, j) => { lb.classList.toggle('right', j === q.a); lb.classList.toggle('wrong', j === k && !ok); });
      $('.fb', box).innerHTML = `<div class="fbbox ${ok ? 'ok' : 'no'}"><b>${ok ? '✔ صحيحة' : k < 0 ? '⚪ لم تُجب' : '✘ خاطئة'}</b> ${ok ? '' : `— الصحيحة: <b>${ar(q.choices[q.a])}</b>`}<div class="why">💡 ${ar(q.why)} <a href="lesson.html?id=${q.l}">راجع الدرس ←</a></div></div>`;
    });
    M0.tf.forEach((q, i) => {
      const box = $$('.eq.tf')[i], sel = $(`input[name=t${i}]:checked`), k = sel ? +sel.value : -1, right = q.t ? 0 : 1, ok = k === right;
      if (ok) obj++; add(q.l, ok);
      $$('label.opt', box).forEach((lb, j) => { lb.classList.toggle('right', j === right); lb.classList.toggle('wrong', j === k && !ok); });
      $('.fb', box).innerHTML = `<div class="fbbox ${ok ? 'ok' : 'no'}"><b>${ok ? '✔ صحيحة' : k < 0 ? '⚪ لم تُجب' : '✘ خاطئة'}</b> — العبارة <b>${q.t ? 'صائبة' : 'خاطئة'}</b><div class="why">💡 ${ar(q.w)} <a href="lesson.html?id=${q.l}">راجع الدرس ←</a></div></div>`;
    });
    M0.essay.forEach((q, i) => {
      const box = $$('.eq.essay')[i];
      $('textarea', box).readOnly = true;
      $('.fb', box).innerHTML = `<div class="fbbox model"><b>📝 الإجابة النموذجية:</b><div>${ar(q.model)}</div><fieldset class="rubric"><legend>صحّح حلك بسلّم التقدير: ضع علامة على كل خطوة كتبتها <b>صحيحة كاملة</b> في حلك (${ar(7)} درجات):</legend>
        ${q.rubric.map(r => { const pts = +((r.match(/\((\d+)/) || [])[1] || 0); return `<label class="rb"><input type="checkbox" class="self" data-pts="${pts}" data-l="${q.l}"> ${ar(r)}</label>`; }).join('')}
        <p class="note">الخطوة الناقصة أو التي فيها خطأ حسابي لا تُحسب. وازن كل خطوة بما يقابلها في الإجابة النموذجية.</p></fieldset><a href="lesson.html?id=${q.l}">راجع الدرس ←</a></div>`;
    });
    const render = () => {
      const es = $$('.self').reduce((s, x) => s + (x.checked ? +x.dataset.pts : 0), 0), tot = obj + es, pct = Math.round(tot / 40 * 100);
      localStorage.setItem('m5:c' + m, tot);
      $('#summary').innerHTML = `<div class="card result ${pct >= 80 ? 'pass' : 'fail'}"><div class="ring" style="--p:${pct}"><span>${ar(`${tot}/40`)}</span></div>
        <h3>${pct >= 90 ? '🌟 ممتاز! أنت مستعد للاختبار.' : pct >= 80 ? '🎉 أداء جيد جدًا، راجع الأخطاء القليلة.' : pct >= 60 ? '💪 أداء جيد، تحتاج إلى مراجعة بعض المهارات.' : '📚 راجع الدروس المقترحة ثم أعد المحاولة.'}</h3>
        <p>${ar(`الأسئلة الموضوعية: ${obj} من 26 · الأسئلة المقالية (بسلّم التقدير): ${es} من 14`)}</p>
        <table class="tbl"><tr><th>الفصل (المهارة)</th><th>الموضوعي</th><th>التوصية</th></tr>${Object.keys(byC).sort().map(c => { const v = byC[c], ch = CHAPTERS[c - 1];
          return `<tr><td>${ch.icon} ${ch.t}</td><td>${ar(`${v.ok} من ${v.n}`)}</td><td>${v.wrong.size ? [...v.wrong].map(l => `<a href="lesson.html?id=${l}">${lessonById(l).t}</a>`).join('، ') : '✔ متقن'}</td></tr>`; }).join('')}</table>
        <div class="row"><a class="btn primary" href="central.html?m=${m}">🔄 إعادة ${m === 'R' ? 'بنموذج جديد' : 'النموذج'}</a><a class="btn" href="central.html">كل النماذج</a><button class="btn" onclick="print()">🖨️ طباعة النتيجة</button></div></div>`;
    };
    $$('.self').forEach(s => s.onchange = render); render();
    $$('.submit').forEach(b => b.disabled = true);
    $('#summary').scrollIntoView({ behavior: 'smooth' });
  };
  $$('.submit').forEach(b => b.onclick = () => grade(false));
}

/* ---------- قسم المراجعة ---------- */
function pageReview() {
  layout('review');
  let c = +qp('c') || 1;
  const render = () => {
    const ch = CHAPTERS[c - 1];
    $('#main').innerHTML = `<div class="wrap">${crumbs([['الرئيسية', 'index.html'], ['المراجعة']])}
      <header class="phead"><span class="chi">🗂️</span><div><h1>قسم المراجعة</h1><p>بطاقات مراجعة سريعة لكل فصل: اقرأ السؤال، فكّر، ثم اضغط على البطاقة لتقلبها وترى الإجابة. ثم اختبر نفسك بأسئلة سريعة.</p></div></header>
      <div class="chips">${CHAPTERS.map(x => `<button class="chip ${x.n === c ? 'on' : ''}" data-c="${x.n}">${x.icon} ${x.t}</button>`).join('')}</div>
      <div class="flips">${REVIEW[c].map(([f, b]) => `<button class="flip"><span class="front">${ar(f)}<small>اضغط للقلب ↻</small></span><span class="back">${ar(b)}</span></button>`).join('')}</div>
      <div class="card center"><h2>⚡ اختبر نفسك في «${ch.t}»</h2><p>${ar(8)} أسئلة متنوعة من دروس الفصل مع تغذية راجعة فورية.</p><button class="btn primary quick">ابدأ المراجعة السريعة</button></div><div id="qz"></div>
      <div class="card"><h3>📚 ارجع إلى دروس الفصل</h3><div class="lgrid">${chapterLessons(c).filter(x => isTeach(x.id)).map(lessonCard).join('')}</div></div></div>`;
    $$('.chip').forEach(b => b.onclick = () => { c = +b.dataset.c; history.replaceState(null, '', '?c=' + c); render(); });
    $$('.flip').forEach(b => b.onclick = () => b.classList.toggle('on'));
    const go = () => runQuiz($('#qz'), buildSet(teachIn(c, true), 8), { retry: go });
    $('.quick').onclick = () => { go(); $('#qz').scrollIntoView({ behavior: 'smooth' }); };
  };
  render();
}

/* ---------- النشاط التطبيقي ---------- */
function pageActivity() {
  layout('activity');
  const ITEMS = [['عصير برتقال', 275, '🧃'], ['فطيرة جبن', 450, '🥐'], ['ماء', 125, '💧'], ['ساندويتش', 625, '🥪'], ['تفاحة', 150, '🍎'], ['حليب', 340, '🥛'], ['كعك', 260, '🍪']];
  const BUDGET = 2000;
  const st = { sel: [], step: 0, first: {}, tries: {} };
  const D = v => (v / 100).toFixed(2);
  const rnd = v => Math.round(v / 100);
  const main = $('#main');
  main.innerHTML = `<div class="wrap">${crumbs([['الرئيسية', 'index.html'], ['النشاط التطبيقي']])}
    <header class="phead"><span class="chi">🛒</span><div><h1>النشاط التطبيقي: مقصف المدرسة</h1>
    <p>معك ${ar(20)} ريالًا. اختر ${ar(3)} أصناف من المقصف، ثم قدّر واحسب وقارن. هذا النشاط يطبّق <b>الهدف ١</b> (مقارنة الكسور العشرية وترتيبها) و<b>الهدف ٢</b> (التقريب والتقدير وجمع الكسور العشرية وطرحها).</p></div></header>
    <ol class="stepper">${['اختر', 'قدّر', 'احسب', 'الباقي', 'رتّب', 'تأمّل'].map((s, i) => `<li data-s="${i}">${ar(i + 1)} ${s}</li>`).join('')}</ol>
    <div id="act" class="card"></div></div>`;
  const box = $('#act');
  const mark = () => $$('.stepper li').forEach((li, i) => { li.classList.toggle('on', i === st.step); li.classList.toggle('done', i < st.step); });
  const sel = () => st.sel.map(i => ITEMS[i]);
  const check = (key, ok, fbOk, fbNo, nextFn) => {
    st.tries[key] = (st.tries[key] || 0) + 1;
    if (st.first[key] === undefined) st.first[key] = ok;
    $('.fb', box).innerHTML = `<div class="fbbox ${ok ? 'ok' : 'no'}">${ar(ok ? fbOk : fbNo)}</div>${ok ? '<button class="btn primary nx">الخطوة التالية ←</button>' : ''}`;
    if (ok) $('.nx', box).onclick = () => { st.step++; nextFn(); };
  };
  const ask = (title, html, key, verify) => {
    mark();
    box.innerHTML = `<h2>${title}</h2>${html}<div class="row"><input class="inp ans" inputmode="decimal" dir="ltr" aria-label="إجابتك" placeholder="إجابتك"><button class="btn primary ck">تحقق</button></div><div class="fb" aria-live="polite"></div>`;
    $('.ck', box).onclick = () => verify(normNum($('.ans', box).value));
    $('.ans', box).onkeydown = e => { if (e.key === 'Enter') $('.ck', box).click(); };
    $('.ans', box).focus();
  };
  const toH = s => { if (!/^\d+(\.\d{1,2})?$/.test(s)) return NaN; return Math.round(parseFloat(s) * 100); };
  const s0 = () => {
    mark();
    box.innerHTML = `<h2>١) اختر ${ar(3)} أصناف</h2><div class="menu">${ITEMS.map((it, i) => `<button class="mitem ${st.sel.includes(i) ? 'on' : ''}" data-i="${i}"><span>${it[2]}</span><b>${it[0]}</b><small>${ar(D(it[1]))} ريال</small></button>`).join('')}</div>
      <p class="note">${ar(`اخترت ${st.sel.length} من 3`)}</p><button class="btn primary nx" ${st.sel.length === 3 ? '' : 'disabled'}>التالي ←</button>`;
    $$('.mitem', box).forEach(b => b.onclick = () => { const i = +b.dataset.i; if (st.sel.includes(i)) st.sel = st.sel.filter(x => x !== i); else if (st.sel.length < 3) st.sel.push(i); s0(); });
    $('.nx', box).onclick = () => { st.step = 1; s1(); };
  };
  const list = () => `<ul class="buy">${sel().map(it => `<li>${it[2]} ${it[0]}: <b>${ar(D(it[1]))}</b> ريال</li>`).join('')}</ul>`;
  const s1 = () => {
    const est = sel().reduce((s, it) => s + rnd(it[1]), 0);
    ask('٢) قدّر المجموع', `${list()}<p>قرّب كل سعر إلى <b>أقرب عدد كلي</b> ثم اجمع. كم المجموع التقديري؟</p>`, 'est', v => {
      const n = Number(v); const ok = v !== '' && n === est;
      check('est', ok, `✔ صحيح! ${sel().map(it => `${D(it[1])} ≈ ${rnd(it[1])}`).join('، ')}، والمجموع التقديري ${est} ريالًا.`,
        `✘ ليس بعد. تلميح: قرّب كل سعر وحده (5 فأكثر في منزلة أجزاء من عشرة نزيد واحدًا)، مثل ${D(sel()[0][1])} ≈ ${rnd(sel()[0][1])}، ثم اجمع الأعداد المقرّبة.`, s2);
    });
  };
  const s2 = () => {
    const sum = sel().reduce((s, it) => s + it[1], 0);
    ask('٣) احسب المجموع الفعلي', `${list()}<p>اجمع الأسعار الثلاثة. تذكّر: <b>الفاصلة تحت الفاصلة</b>.</p>`, 'sum', v => {
      const h = toH(v), ok = h === sum;
      check('sum', ok, `✔ صحيح! ${sel().map(it => D(it[1])).join(' + ')} = ${D(sum)} ريال. وتقديرك ${sel().reduce((s, it) => s + rnd(it[1]), 0)} قريب منه، فالإجابة معقولة.`,
        isNaN(h) ? 'اكتب الإجابة عددًا عشريًا مثل 9.25' : `✘ راجع الحساب. اكتب الأعداد رأسيًا والفواصل فوق بعضها. ${h > sum ? 'إجابتك أكبر من المجموع.' : 'إجابتك أصغر من المجموع.'}`, s3);
    });
  };
  const s3 = () => {
    const sum = sel().reduce((s, it) => s + it[1], 0), ch = BUDGET - sum;
    ask('٤) احسب الباقي', `<p>${ar(`دفعت 20 ريالًا ومجموع مشترياتك ${D(sum)} ريال. كم ريالًا يتبقى معك؟`)}</p>`, 'chg', v => {
      const h = toH(v), ok = h === ch;
      check('chg', ok, `✔ صحيح! 20.00 − ${D(sum)} = ${D(ch)} ريال.`, isNaN(h) ? 'اكتب الإجابة عددًا عشريًا.' : `✘ تذكّر أن 20 = 20.00 ثم اطرح مع إعادة التجميع.`, s4);
    });
  };
  const s4 = () => {
    mark();
    const items = sel();
    box.innerHTML = `<h2>٥) رتّب مشترياتك من الأرخص إلى الأغلى</h2><div class="row">${[1, 2, 3].map(k => `<label class="inl">${ar(k)}) <select class="inp ord"><option value="">اختر</option>${items.map((it, i) => `<option value="${i}">${it[2]} ${it[0]}</option>`).join('')}</select></label>`).join('')}</div>
      <button class="btn primary ck">تحقق</button><div class="fb" aria-live="polite"></div>`;
    $('.ck', box).onclick = () => {
      const v = $$('.ord', box).map(s => s.value);
      const sorted = items.map((it, i) => i).sort((a, b) => items[a][1] - items[b][1]);
      const ok = v.every((x, k) => x !== '' && items[+x][1] === items[sorted[k]][1]);
      check('ord', ok, `✔ صحيح! ${sorted.map(i => D(items[i][1])).join(' &lt; ')}`, '✘ قارن الأسعار منزلة منزلة بعد توحيد المنازل العشرية، وابدأ بالأصغر.', s5);
    };
  };
  const s5 = () => {
    mark();
    const sum = sel().reduce((s, it) => s + it[1], 0), est = sel().reduce((s, it) => s + rnd(it[1]), 0);
    const firstOk = Object.values(st.first).filter(Boolean).length;
    box.innerHTML = `<h2>٦) تأمّل وتقرير النشاط</h2>
      <p>${ar(`الفرق بين تقديرك (${est}) والمجموع الفعلي (${D(sum)}) هو ${D(Math.abs(est * 100 - sum))} ريال.`)}</p>
      <label>لماذا يفيدنا التقدير قبل الشراء؟ اكتب رأيك:<textarea rows="3" class="inp" style="width:100%"></textarea></label>
      <table class="tbl"><tr><th>المهمة</th><th>الهدف</th><th>من المحاولة الأولى</th></tr>
      ${[['est', 'التقدير بالتقريب', 'الهدف ٢'], ['sum', 'جمع الكسور العشرية', 'الهدف ٢'], ['chg', 'طرح الكسور العشرية', 'الهدف ٢'], ['ord', 'ترتيب الكسور العشرية', 'الهدف ١']].map(r => `<tr><td>${r[1]}</td><td>${r[2]}</td><td>${st.first[r[0]] ? '✔' : ar(`بعد ${st.tries[r[0]]} محاولات`)}</td></tr>`).join('')}</table>
      <p class="big">${ar(`نجحت من المحاولة الأولى في ${firstOk} من 4 مهام.`)}</p>
      <div class="row"><button class="btn primary again">🔄 نشاط جديد بأصناف أخرى</button><button class="btn" onclick="print()">🖨️ طباعة التقرير</button><a class="btn" href="lesson.html?id=020">راجع: جمع الكسور العشرية وطرحها</a></div>`;
    $('.again', box).onclick = () => { st.sel = []; st.step = 0; st.first = {}; st.tries = {}; s0(); };
  };
  s0();
}

/* صفحات ثابتة (عن الموقع، المصادر) */
function pageStatic(active) {
  layout(active);
  $$('[data-ar]').forEach(e => e.innerHTML = ar(e.innerHTML));
}
