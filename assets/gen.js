'use strict';
/* =========================================================
   مولّدات الأسئلة: كل مولّد يعيد سؤالًا جديدًا بأرقام عشوائية
   مع إجابة محسوبة وتفسير؛ فلا تتكرر الأسئلة ولا تخطئ الإجابات.
   ========================================================= */
const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const grp = n => Number(n).toLocaleString('en-US', { maximumFractionDigits: 3 });
const trimD = s => { s = String(s); if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, ''); return s; };
const dec = (i, p) => trimD((i / Math.pow(10, p)).toFixed(p));   // عدد صحيح مُكبَّر → كسر عشري
const U1 = '\u0001', U2 = '\u0002';                               // علامتا وضع خط تحت رقم

const PLACES = ['الآحاد','العشرات','المئات','الآلاف','عشرات الآلاف','مئات الآلاف','الملايين','عشرات الملايين','مئات الملايين','البلايين'];
const DPL = ['أجزاء من عشرة','أجزاء من مئة','أجزاء من ألف'];
const REL = { gt: 'أكبر من', lt: 'أصغر من', eq: 'يساوي' };

/* يبني سؤال اختيار من متعدد: يزيل المكرر ويكمل المشتتات ويخلط الخيارات */
function mcq(q, correct, ds, why, opt = {}) {
  const c = String(correct);
  const numEq = (x, y) => x !== '' && y !== '' && !isNaN(+x) && !isNaN(+y) && +x === +y;
  const out = [];
  for (const d of ds) {
    const s = String(d);
    if (s === c || numEq(s, c) || out.includes(s) || s === 'NaN' || s === 'undefined') continue;
    out.push(s); if (out.length === 3) break;
  }
  let k = 1;
  while (!opt.fixed && out.length < 3 && !isNaN(+c) && k < 30) {
    const s = String(+c + (k % 2 ? 1 : -1) * Math.ceil(k / 2));
    if (!out.includes(s) && s !== c && +s >= 0) out.push(s);
    k++;
  }
  const choices = opt.fixed ? [c, ...out].sort((x, y) => opt.fixed.indexOf(x) - opt.fixed.indexOf(y)) : shuffle([c, ...out]);
  return { q, choices, a: choices.indexOf(c), why };
}
function cmpQ(aS, bS, rel, why) {
  const ch = [REL.gt, REL.lt, REL.eq];
  return { q: `اختر ما يناسب الفراغ:<div class="big">${aS} &nbsp;.......&nbsp; ${bS}</div>`, choices: ch, a: ch.indexOf(REL[rel]), why };
}
const relOf = (a, b) => a > b ? 'gt' : a < b ? 'lt' : 'eq';
/* عدد بفواصل الدورات مع خط تحت رقم معيّن */
function grpU(digs, idx) {
  let s = ''; const n = digs.length;
  digs.forEach((x, i) => { s += i === idx ? U1 + x + U2 : x; const rem = n - 1 - i; if (rem > 0 && rem % 3 === 0) s += ','; });
  return s;
}
const fr = (n, d) => `[${n}/${d}]`;
const mx = (w, n, d) => n === 0 ? String(w) : (w ? `${w}[${n}/${d}]` : fr(n, d));

const GEN = {
  /* ---------- الفصل 1 ---------- */
  pv() {
    const len = R(7, 10), digs = [R(1, 9)];
    for (let i = 1; i < len; i++) digs.push(R(0, 9));
    let p; do { p = R(0, len - 1); } while (digs[len - 1 - p] === 0);
    const d = digs[len - 1 - p], html = grpU(digs, len - 1 - p);
    if (Math.random() < 0.55) {
      const ds = [p + 1, p - 1, p + 2, p - 2].filter(k => k >= 0 && k <= 9).map(k => grp(d * 10 ** k));
      return mcq(`ما قيمة الرقم الذي تحته خط في العدد <span class="num-l">${html}</span>؟`, grp(d * 10 ** p), ds,
        `الرقم ${d} في منزلة ${PLACES[p]}، لذا قيمته ${d} × ${grp(10 ** p)} = ${grp(d * 10 ** p)}`);
    }
    const ds = [p + 1, p - 1, p + 2, p - 2, p + 3].filter(k => k >= 0 && k <= 9).map(k => PLACES[k]);
    return mcq(`في أي منزلة يقع الرقم الذي تحته خط في العدد <span class="num-l">${html}</span>؟`, PLACES[p], ds,
      `نعدّ المنازل من اليمين بدءًا بالآحاد، فنجد أن الرقم ${d} في منزلة ${PLACES[p]}.`);
  },
  cmpWhole() {
    const len = R(5, 9), a = [R(1, 9)];
    for (let i = 1; i < len; i++) a.push(R(0, 9));
    const b = a.slice();
    if (Math.random() > 0.12) {
      const pos = R(0, len - 1); let v;
      do { v = R(pos === 0 ? 1 : 0, 9); } while (v === a[pos]);
      b[pos] = v;
      const A = +a.join(''), B = +b.join('');
      const [x, y] = Math.random() < 0.5 ? [A, B] : [B, A];
      const xs = String(x), ys = String(y);
      return cmpQ(grp(x), grp(y), relOf(x, y),
        `عدد الأرقام متساوٍ، فنقارن من المنزلة الكبرى. أول منزلة يختلف فيها الرقمان هي ${PLACES[len - 1 - pos]}: ${xs[pos]} ${x > y ? 'أكبر من' : 'أصغر من'} ${ys[pos]}`);
    }
    const A = +a.join('');
    return cmpQ(grp(A), grp(A), 'eq', 'العددان متطابقان في جميع المنازل.');
  },
  fracDec() {
    const p = pick([1, 2, 2, 3]), den = 10 ** p;
    let num; do { num = R(1, den - 1); } while (p > 1 && num % 10 === 0);
    const d = dec(num, p);
    if (Math.random() < 0.5) {
      return mcq(`اكتب ${fr(num, den)} على صورة كسر عشري.`, d,
        [dec(num, p + 1), p > 1 ? dec(num, p - 1) : String(num), String(num), dec(num, p + 2)],
        `المقام ${grp(den)} فيه ${p === 1 ? 'صفر واحد' : p === 2 ? 'صفران' : 'ثلاثة أصفار'}، لذا نكتب ${p === 1 ? 'منزلة واحدة' : p === 2 ? 'منزلتين' : 'ثلاث منازل'} بعد الفاصلة: ${d}`);
    }
    return mcq(`اكتب ${d} على صورة كسر اعتيادي.`, fr(num, den),
      [fr(num, den * 10), p > 1 ? fr(num, den / 10) : fr(num, 1000), fr(den, num), fr(num, 100 === den ? 1000 : 100)],
      `عدد المنازل بعد الفاصلة ${p}، فالمقام ${grp(den)}: ${d} = ${fr(num, den)}`);
  },
  decExp() {
    const a = R(1, 9), b = R(1, 9); let c; do { c = R(1, 9); } while (c === b);
    const n = `${a}.${b}${c}`;
    return mcq(`ما الصيغة التحليلية للعدد ${n}؟`, `${a} + 0.${b} + 0.0${c}`,
      [`${a} + 0.${c} + 0.0${b}`, `${a} + ${b} + ${c}`, `0.${a} + 0.0${b} + 0.00${c}`, `${a} + 0.0${b} + 0.${c}`],
      `${a} آحاد و ${b} أجزاء من عشرة (0.${b}) و ${c} أجزاء من مئة (0.0${c}).`);
  },
  decPV() {
    const w = R(0, 99), ds = [R(1, 9), R(0, 9), R(1, 9)];
    let k; do { k = R(0, 2); } while (ds[k] === 0);
    const wd = String(w).split('');
    const html = wd.join('') + '.' + ds.map((x, i) => i === k ? U1 + x + U2 : x).join('');
    const d = ds[k];
    if (Math.random() < 0.5) {
      return mcq(`ما قيمة الرقم الذي تحته خط في العدد <span class="num-l">${html}</span>؟`, dec(d, k + 1),
        [dec(d, k + 2), k > 0 ? dec(d, k) : String(d * 10), String(d), dec(d, k + 3)],
        `الرقم ${d} في منزلة ${DPL[k]}، فقيمته ${dec(d, k + 1)}`);
    }
    return mcq(`في أي منزلة يقع الرقم الذي تحته خط في العدد <span class="num-l">${html}</span>؟`, DPL[k],
      [...DPL.filter((_, i) => i !== k), 'الآحاد', 'العشرات'],
      `المنازل بعد الفاصلة بالترتيب: ${DPL.join('، ')}؛ والرقم ${d} في المنزلة رقم ${k + 1}.`);
  },
  cmpDec() {
    const w = R(0, 9), t = R(1, 9);
    const type = R(1, 4);
    let a, b; // بأجزاء من مئة
    if (type === 1) { a = w * 100 + t * 10; b = w * 100 + R(0, 9) * 10 + R(1, 9); }
    else if (type === 2) { a = w * 100 + t * 10; b = a; }
    else if (type === 3) { const x = R(1, 9), y = R(1, 9); a = w * 100 + x * 10 + y; b = w * 100 + y * 10 + x; if (a === b) b += 1; }
    else { a = w * 100 + R(0, 99); b = (w + pick([-1, 1, 0])) * 100 + R(0, 99); if (b < 0) b += 100; }
    const as = type === 2 ? dec(a, 2) : dec(a, 2), bs = type === 2 ? (b / 100).toFixed(2) : dec(b, 2);
    const [x, y, xs, ys] = Math.random() < 0.5 ? [a, b, as, bs] : [b, a, bs, as];
    return cmpQ(xs, ys, relOf(x, y), `نوحّد عدد المنازل: ${(x / 100).toFixed(2)} و ${(y / 100).toFixed(2)}، ثم نقارن منزلة منزلة.`);
  },
  orderDec() {
    const w = R(1, 9); const set = new Set();
    while (set.size < 4) set.add(w * 100 + pick([R(1, 9) * 10, R(1, 99), R(1, 9)]));
    const vals = [...set]; const str = v => dec(v, 2);
    const asc = vals.slice().sort((x, y) => x - y).map(str);
    const lex = vals.map(str).sort((x, y) => x.length - y.length || x.localeCompare(y));
    const J = a => a.join(' ، ');
    const desc = asc.slice().reverse();
    const askDesc = Math.random() < 0.35;
    const right = askDesc ? desc : asc;
    let rnd; do { rnd = shuffle(asc); } while (J(rnd) === J(asc) || J(rnd) === J(desc));
    return mcq(`رتّب الأعداد الآتية ${askDesc ? 'تنازليًا (من الأكبر إلى الأصغر)' : 'تصاعديًا (من الأصغر إلى الأكبر)'}:<div class="big">${J(shuffle(asc))}</div>`,
      J(right), [J(askDesc ? asc : desc), J(lex), J(rnd)],
      `نوحّد المنازل: ${vals.map(v => (v / 100).toFixed(2)).join(' ، ')} ثم نرتب: ${J(right)}`);
  },
  /* ---------- الفصل 2 ---------- */
  round() {
    if (Math.random() < 0.5) {
      const k = R(1, 3), base = 10 ** k; let n; do { n = R(1000, 99999); } while (n % base === 0);
      const r = Math.round(n / base) * base, f = Math.floor(n / base) * base, c = Math.ceil(n / base) * base;
      const name = ['', 'العشرات', 'المئات', 'الآلاف'][k];
      const digit = Math.floor(n / (base / 10)) % 10;
      return mcq(`قرّب العدد ${grp(n)} إلى أقرب ${['', 'عشرة', 'مئة', 'ألف'][k]}.`, grp(r),
        [grp(r === f ? c : f), grp(Math.round(n / (base * 10)) * base * 10), grp(Math.round(n / (base / 10)) * base / 10), grp(r + 2 * base), grp(Math.max(r - 2 * base, base))],
        `ننظر إلى الرقم على يمين منزلة ${name} وهو ${digit}؛ ${digit >= 5 ? 'وهو 5 أو أكبر فنزيد 1' : 'وهو أصغر من 5 فيبقى رقم المنزلة'}: ${grp(r)}`);
    }
    const i = R(1001, 9999); const k = R(0, 2); // 0 كلي، 1 عشرة، 2 مئة
    const div = [1000, 100, 10][k], places = k;
    if (i % div === 0) return GEN.round();
    const rv = Math.round(i / div), fv = Math.floor(i / div), cv = Math.ceil(i / div);
    const S = v => (v * div / 1000).toFixed(places);
    const name = ['أقرب عدد كلي', 'أقرب جزء من عشرة', 'أقرب جزء من مئة'][k];
    const n = dec(i, 3); const digit = Math.floor(i / (div / 10)) % 10;
    const other = k < 2 ? (Math.round(i / (div / 10)) * (div / 10) / 1000).toFixed(places + 1) : (Math.round(i / 100) / 10).toFixed(1);
    return mcq(`قرّب ${n} إلى ${name}.`, S(rv),
      [S(rv === fv ? cv : fv), other, S(rv + 1), S(Math.max(rv - 1, 0)), S(rv + 2)],
      `الرقم على يمين المنزلة المطلوبة هو ${digit}؛ ${digit >= 5 ? '5 أو أكبر فنزيد 1' : 'أصغر من 5 فلا نغيّر'}: ${S(rv)}`);
  },
  estAS() {
    if (Math.random() < 0.5) {
      let a = R(120, 899), b = R(110, 799); const op = pick(['+', '−']);
      if (op === '−' && b > a) [a, b] = [b, a];
      const ra = Math.round(a / 100) * 100, rb = Math.round(b / 100) * 100;
      const e = op === '+' ? ra + rb : ra - rb;
      if (op === '−' && e <= 0) return GEN.estAS();
      return mcq(`قدّر ناتج ${a} ${op} ${b} بالتقريب إلى أقرب مئة.`, grp(e),
        [grp(e + 100), grp(Math.abs(e - 100)), grp(op === '+' ? a + b : a - b), grp(e + 200)],
        `${a} ≈ ${ra} و ${b} ≈ ${rb}، إذن ${ra} ${op} ${rb} = ${grp(e)}`);
    }
    let a = R(110, 2999), b = R(110, 1999); const op = pick(['+', '−']);
    if (op === '−' && b > a) [a, b] = [b, a];
    const ra = Math.round(a / 100), rb = Math.round(b / 100);
    const e = op === '+' ? ra + rb : ra - rb;
    if (a % 100 === 50 || b % 100 === 50 || (op === '−' && e <= 0)) return GEN.estAS();
    return mcq(`قدّر ناتج ${dec(a, 2)} ${op} ${dec(b, 2)} بالتقريب إلى أقرب عدد كلي.`, String(e),
      [String(e + 1), String(Math.max(0, e - 1)), dec(op === '+' ? a + b : a - b, 2), String(e + 2)],
      `${dec(a, 2)} ≈ ${ra} و ${dec(b, 2)} ≈ ${rb}، إذن ${ra} ${op} ${rb} = ${e}`);
  },
  decAddT() {
    let a = R(1, 89), b = R(1, 99 - a); const op = pick(['+', '−']);
    if (op === '−' && b > a) [a, b] = [b, a];
    if (op === '−' && a === b) b = Math.max(1, b - 1);
    const r = op === '+' ? a + b : a - b;
    const A = dec(a, 2), B = dec(b, 2);
    return mcq(`استعمل شبكة المئة لإيجاد: ${A} ${op} ${B}`, dec(r, 2),
      [dec(r + 10, 2), dec(Math.abs(r - 10), 2), dec(r, 1), dec(r + 1, 2)],
      `${A} = ${a} مربعًا و ${B} = ${b} مربعًا، و ${a} ${op} ${b} = ${r} مربعًا = ${dec(r, 2)}`);
  },
  decAdd() {
    let a = R(105, 2999), b = R(11, 999); const op = pick(['+', '−']);
    if (Math.random() < 0.4) a = Math.round(a / 10) * 10;
    if (op === '−' && b >= a) [a, b] = [b + 50, a];
    const r = op === '+' ? a + b : a - b;
    const ds = [dec(r + 10, 2), dec(Math.abs(r - 100), 2), dec(r + 100, 2)];
    if (a % 10 === 0 && b % 10 !== 0) ds.unshift(dec(op === '+' ? a / 10 + b : Math.abs(a / 10 - b), 2));
    return mcq(`${dec(a, 2)} ${op} ${dec(b, 2)} =`, dec(r, 2), ds,
      `نكتب العددين بحيث تكون الفاصلتان فوق بعضهما: ${(a / 100).toFixed(2)} ${op} ${(b / 100).toFixed(2)} = ${(r / 100).toFixed(2)}`);
  },
  addProps() {
    const x = R(2, 99), y = R(2, 99), z = R(2, 99);
    const F = ['الخاصية الإبدالية', 'الخاصية التجميعية', 'خاصية العنصر المحايد'];
    const t = R(0, 3);
    if (t === 3) return mcq(`ما العدد المناسب للفراغ: ${x} + ☐ = ${y} + ${x}`, String(y), [String(x), String(x + y), '0'], `حسب الخاصية الإبدالية: ${x} + ${y} = ${y} + ${x}`);
    const e = [`${x} + ${y} = ${y} + ${x}`, `(${x} + ${y}) + ${z} = ${x} + (${y} + ${z})`, `${x} + 0 = ${x}`][t];
    const w = ['تغيير ترتيب العددين لا يغيّر المجموع.', 'تغيير طريقة تجميع الأعداد (مكان الأقواس) لا يغيّر المجموع.', 'جمع الصفر مع أي عدد يعطي العدد نفسه.'][t];
    return mcq(`أي خاصية تمثلها العبارة؟<div class="big">${e}</div>`, F[t], F, w, { fixed: F });
  },
  mentalAdd() {
    if (Math.random() < 0.6) {
      const a = R(2, 8) * 10 + R(7, 9), b = R(11, 79), c = 10 - a % 10;
      return mcq(`احسب ذهنيًا: ${a} + ${b}`, String(a + b), [String(a + b + 10), String(a + b - 1), String(a + c + b)],
        `بالموازنة: نضيف ${c} إلى ${a} ونطرحه من ${b}: ${a + c} + ${b - c} = ${a + b}`);
    }
    const a = R(50, 99), b = R(1, 4) * 10 + R(8, 9), c = 10 - b % 10;
    return mcq(`احسب ذهنيًا: ${a} − ${b}`, String(a - b), [String(a - b - c), String(a - b + 10), String(a - b - 10)],
      `بالموازنة: نضيف ${c} إلى العددين: ${a + c} − ${b + c} = ${a - b}`);
  },
  /* ---------- الفصل 3 ---------- */
  mulPat() {
    const a = R(2, 9), b = R(2, 9), i = R(1, 3), j = R(0, 4 - i);
    const x = a * 10 ** i, y = b * 10 ** j, p = x * y;
    return mcq(`${grp(x)} × ${grp(y)} =`, grp(p), [grp(p / 10), grp(p * 10), grp(p * 100), grp(a * b)],
      `الحقيقة الأساسية ${a} × ${b} = ${a * b}، ثم نضيف ${i + j} من الأصفار: ${grp(p)}`);
  },
  mulMental() {
    const a = R(3, 9), b = R(12, 89); const t = b - b % 10, o = b % 10;
    if (!o) return GEN.mulMental();
    return mcq(`احسب ذهنيًا: ${a} × ${b}`, grp(a * b), [grp(a * t + o), grp(a * t), grp(a * b + a), grp(a * (t + 10))],
      `${b} = ${t} + ${o}: ${a} × ${t} = ${a * t} و ${a} × ${o} = ${a * o}، والمجموع ${grp(a * b)}`);
  },
  distrib() {
    const a = R(3, 9), b = R(12, 89); const t = b - b % 10, o = b % 10;
    if (!o) return GEN.distrib();
    if (Math.random() < 0.5)
      return mcq(`أي مما يأتي يساوي ${a} × ${b} باستعمال خاصية التوزيع؟`, `${a} × ${t} + ${a} × ${o}`,
        [`${a} × ${t} + ${o}`, `${a} × ${o} + ${t}`, `${a} + ${t} × ${o}`],
        `${a} × (${t} + ${o}) = ${a} × ${t} + ${a} × ${o}`);
    return mcq(`استعمل خاصية التوزيع لإيجاد: ${a} × (${t} + ${o})`, grp(a * b), [grp(a * t + o), grp(a * t), grp(a + t + o)],
      `${a} × ${t} + ${a} × ${o} = ${a * t} + ${a * o} = ${grp(a * b)}`);
  },
  estMul() {
    let a; do { a = R(11, 99); } while (a % 10 === 0 || a % 10 === 5);
    const two = Math.random() < 0.5;
    let b; if (two) { do { b = R(11, 99); } while (b % 10 === 0 || b % 10 === 5); } else b = R(3, 9);
    const ra = Math.round(a / 10) * 10, rb = two ? Math.round(b / 10) * 10 : b, e = ra * rb;
    return mcq(`أفضل تقدير لناتج ${a} × ${b} هو:`, grp(e), [grp(e * 10), grp(two ? (ra + 10) * rb : (ra + 10) * rb), grp(two ? ra * (rb - 10 || 10) : (ra - 10) * rb), grp(e / 10)],
      `نقرّب: ${a} ≈ ${ra}${two ? ` و ${b} ≈ ${rb}` : ''}، ثم ${ra} × ${rb} = ${grp(e)}`);
  },
  mul1() {
    const a = R(105, 9999), b = R(3, 9), p = a * b;
    return mcq(`${grp(a)} × ${b} =`, grp(p), [grp(p + 10), grp(p - 100), grp(a * (b - 1)), grp(p + 1000)],
      `نضرب كل منزلة في ${b} مع إعادة التجميع، والتقدير ${grp(Math.round(a / 10 ** (String(a).length - 1)) * 10 ** (String(a).length - 1))} × ${b} يؤكد معقولية الناتج ${grp(p)}`);
  },
  mul2() {
    const a = R(12, 499), b = R(12, 99), o = b % 10, t = b - o, p = a * b;
    if (!o) return GEN.mul2();
    return mcq(`${a} × ${b} =`, grp(p), [grp(a * o + a * (t / 10)), grp(p + 10), grp(p - a), grp(p + 100)],
      `${a} × ${o} = ${grp(a * o)}، و ${a} × ${t} = ${grp(a * t)}، والمجموع ${grp(p)}`);
  },
  mulProps() {
    const x = R(2, 99), y = R(2, 50), z = R(2, 9);
    const F = ['الخاصية الإبدالية', 'الخاصية التجميعية', 'خاصية العنصر المحايد', 'خاصية الضرب في الصفر'];
    const t = R(0, 3);
    const e = [`${x} × ${y} = ${y} × ${x}`, `(${z} × ${y}) × ${x} = ${z} × (${y} × ${x})`, `${x} × 1 = ${x}`, `${x} × 0 = 0`][t];
    const w = ['تغيير ترتيب العاملين لا يغيّر الناتج.', 'تغيير طريقة تجميع العوامل لا يغيّر الناتج.', 'ضرب أي عدد في 1 يعطي العدد نفسه.', 'ضرب أي عدد في صفر يعطي صفرًا.'][t];
    return mcq(`أي خاصية تمثلها العبارة؟<div class="big">${e}</div>`, F[t], F, w, { fixed: F });
  },
  /* ---------- الفصل 4 ---------- */
  divPat() {
    const b = R(2, 9), q = R(2, 9), k = R(1, 3), n = b * q * 10 ** k, r = q * 10 ** k;
    return mcq(`${grp(n)} ÷ ${b} =`, grp(r), [grp(r * 10), grp(r / 10), grp(n - b)],
      `الحقيقة الأساسية ${b * q} ÷ ${b} = ${q}، ثم نضيف الأصفار الباقية: ${grp(r)}`);
  },
  estDiv() {
    const b = R(3, 9), q = R(2, 9), c = b * q * 10; let d; do { d = R(-4, 4); } while (!d);
    const n = c + d;
    return mcq(`قدّر ناتج ${n} ÷ ${b} باستعمال الأعداد المتناغمة.`, String(q * 10), [String(q), String(q * 100), String((q + 1) * 10)],
      `العدد ${c} قريب من ${n} ويقبل القسمة على ${b}: ${c} ÷ ${b} = ${q * 10}`);
  },
  _div(b, q, r) {
    const n = b * q + r, A = (x, y) => y ? `${x} والباقي ${y}` : `${x}`;
    return mcq(`${n} ÷ ${b} =`, A(q, r),
      [A(q - 1, r + b), A(q + 1, r), A(q, (r + 1) % b || b + 1), A(q + 10, r)],
      `${b} × ${q} = ${b * q}${r ? ` و ${n} − ${b * q} = ${r}` : ''}. تحقق: ${q} × ${b}${r ? ` + ${r}` : ''} = ${n}`);
  },
  divSmall() { const b = R(2, 6); return GEN._div(b, R(11, 30), R(0, b - 1)); },
  div1() { const b = R(2, 9); return GEN._div(b, R(12, Math.floor((999 - b) / b)), Math.random() < 0.4 ? 0 : R(1, b - 1)); },
  div2() { const b = R(11, 35); return GEN._div(b, R(3, 40), Math.random() < 0.5 ? 0 : R(1, b - 1)); },
  remainder() {
    const b = R(4, 9), q = R(5, 15), r = R(1, b - 1), n = b * q + r;
    const t = R(0, 2);
    const qs = [
      `يريد ${n} طالبًا الذهاب في رحلة، وتتسع كل سيارة لـ ${b} طلاب. ما أقل عدد من السيارات يلزمهم؟`,
      `لدى بائع ${n} بيضة، ويضع كل ${b} بيضات في علبة. كم علبة ممتلئة يمكنه تعبئتها؟`,
      `وُزّع ${n} قلمًا بالتساوي على ${b} طلاب. كم قلمًا يتبقى؟`];
    const ans = [q + 1, q, r][t];
    const w = [`${n} ÷ ${b} = ${q} والباقي ${r}؛ الطلاب الباقون (${r}) يحتاجون سيارة إضافية، فنقرّب إلى ${q + 1}`,
               `${n} ÷ ${b} = ${q} والباقي ${r}؛ السؤال عن العلب الممتلئة فنهمل الباقي: ${q}`,
               `${n} ÷ ${b} = ${q} والباقي ${r}؛ السؤال عمّا يتبقى فالإجابة هي الباقي: ${r}`][t];
    return mcq(qs[t], String(ans), [q, q + 1, r, b].map(String), w);
  },
  /* ---------- الفصل 5 ---------- */
  exprAdd() {
    if (Math.random() < 0.55) {
      const n = R(3, 40), k = R(2, 30), op = pick(['+', '−']);
      if (op === '−' && k > n) return GEN.exprAdd();
      const v = op === '+' ? n + k : n - k;
      return mcq(`أوجد قيمة العبارة ن ${op} ${k} إذا كانت ن = ${n}`, String(v), [String(op === '+' ? n - k : n + k), String(v + 1), String(n * k)],
        `نعوّض ن = ${n}: ${n} ${op} ${k} = ${v}`);
    }
    const k = R(2, 20);
    const P = [[`عدد مضافًا إليه ${k}`, `ن + ${k}`], [`عدد مطروحًا منه ${k}`, `ن − ${k}`], [`${k} مطروحًا منه عدد`, `${k} − ن`], [`عدد يزيد على ${k} بـ ن`, `${k} + ن`]];
    const [ph, ex] = pick(P.slice(0, 3));
    const F = [`ن + ${k}`, `ن − ${k}`, `${k} − ن`, `${k}ن`];
    return mcq(`أي عبارة جبرية تمثل: «${ph}»؟`, ex, F, `نرمز للعدد المجهول بـ ن: ${ph} ← ${ex}`, { fixed: F });
  },
  exprMul() {
    const k = R(2, 9), n = R(2, 12);
    if (Math.random() < 0.5)
      return mcq(`أوجد قيمة العبارة ${k}ن إذا كانت ن = ${n}`, String(k * n), [String(k + n), String(`${k}${n}`), String(k * n + k)],
        `${k}ن تعني ${k} × ن = ${k} × ${n} = ${k * n}`);
    const m = k * n;
    return mcq(`أوجد قيمة العبارة ن ÷ ${k} إذا كانت ن = ${m}`, String(n), [String(m - k), String(m * k), String(n + 1)],
      `${m} ÷ ${k} = ${n}`);
  },
  _rule() {
    const t = R(0, 3), k = R(2, 9);
    return [{ s: `أضف ${k}`, f: x => x + k }, { s: `اطرح ${k}`, f: x => x - k, min: k }, { s: `اضرب في ${k}`, f: x => x * k }, { s: `اقسم على ${k}`, f: x => x / k, div: k }][t];
  },
  funcMachine() {
    const r = GEN._rule(); let x = R(2, 20);
    if (r.div) x = r.div * R(2, 12); if (r.min) x = r.min + R(1, 30);
    const y = r.f(x);
    return mcq(`آلة دالة قاعدتها «${r.s}». إذا كانت المدخلة ${x}، فما المخرجة؟`, String(y), [String(y + 1), String(Math.abs(y - 2)), String(x)],
      `نطبق القاعدة على المدخلة: ${x} ← ${y}`);
  },
  funcTable() {
    const isMul = Math.random() < 0.5, k = isMul ? R(2, 9) : R(2, 15);
    const f = x => isMul ? x * k : x + k;
    const xs = shuffle([R(2, 4), R(5, 7), R(8, 10), R(11, 13)]).slice(0, 4).sort((a, b) => a - b);
    const tbl = miss => `<table class="ft"><tr><th>المدخلة</th>${xs.map(x => `<td>${x}</td>`).join('')}</tr><tr><th>المخرجة</th>${xs.map((x, i) => `<td>${i === miss ? '؟' : f(x)}</td>`).join('')}</tr></table>`;
    if (Math.random() < 0.5) {
      const F = [`اضرب في ${k}`, `أضف ${k}`, `اضرب في ${k + 1}`, `أضف ${k + 2}`];
      const ans = isMul ? F[0] : F[1];
      return mcq(`ما قاعدة الدالة في الجدول؟${tbl(-1)}`, ans, F, `القاعدة تنجح مع كل الأزواج: ${xs.map(x => `${x} ← ${f(x)}`).join(' ، ')}`, { fixed: F });
    }
    return mcq(`أكمل جدول الدالة: ما العدد المكان «؟»${tbl(3)}`, String(f(xs[3])), [String(f(xs[3]) + k), String(xs[3] + 1), String(f(xs[2]))],
      `القاعدة «${isMul ? 'اضرب في' : 'أضف'} ${k}»، والمدخلة ${xs[3]} ← ${f(xs[3])}`);
  },
  orderOps() {
    const t = R(0, 3);
    let a, b, c, e, v, wrong;
    if (t === 0) { a = R(2, 20); b = R(2, 9); c = R(2, 9); e = `${a} + ${b} × ${c}`; v = a + b * c; wrong = (a + b) * c; }
    if (t === 1) { a = R(2, 9); b = R(2, 9); c = R(1, a * b - 1); e = `${a} × ${b} − ${c}`; v = a * b - c; wrong = b > c ? a * (b - c) : a * b + c; }
    if (t === 2) { a = R(2, 9); b = R(2, 9); c = R(2, 6); e = `(${a} + ${b}) × ${c}`; v = (a + b) * c; wrong = a + b * c; }
    if (t === 3) { c = R(2, 6); const m = R(2, 9); b = c * m; a = R(m + 1, 40); e = `${a} − ${b} ÷ ${c}`; v = a - m; wrong = a + m; }
    return mcq(`ما قيمة العبارة: ${e}`, String(v), [String(wrong), String(v + 2), String(Math.abs(v - 3))],
      t === 2 ? `ما بين الأقواس أولًا: (${a} + ${b}) = ${a + b}، ثم × ${c} = ${v}` : `${t === 3 ? 'القسمة' : 'الضرب'} قبل ${t === 0 ? 'الجمع' : 'الطرح'}: الناتج ${v}`);
  },
  eqAdd() {
    const x = R(3, 60), a = R(2, 40), t = R(0, 2);
    if (t === 0) return mcq(`حل المعادلة: س + ${a} = ${x + a}`, String(x), [String(x + 2 * a), String(x + 1), String(a)], `نطرح ${a} من الطرفين: س = ${x + a} − ${a} = ${x}`);
    if (t === 1) return mcq(`حل المعادلة: ${a} + س = ${x + a}`, String(x), [String(x + 2 * a), String(Math.abs(x - 1)), String(x + a)], `س = ${x + a} − ${a} = ${x}`);
    if (x - a <= 0) return GEN.eqAdd();
    return mcq(`حل المعادلة: س − ${a} = ${x - a}`, String(x), [String(x - 2 * a > 0 ? x - 2 * a : x + 1), String(x - a), String(x + 10)], `نجمع ${a} للطرفين: س = ${x - a} + ${a} = ${x}`);
  },
  eqMul() {
    const x = R(2, 12), a = R(2, 12), b = a * x;
    return mcq(`حل المعادلة: ${a}س = ${b}`, String(x), [String(b - a), String(x + 1), String(a), String(b + a)],
      `نقسم الطرفين على ${a}: س = ${b} ÷ ${a} = ${x}. تحقق: ${a} × ${x} = ${b}`);
  },
  /* ---------- الفصل 6 ---------- */
  divFrac() {
    const a = R(1, 9), b = R(a + 1, 12);
    if (Math.random() < 0.5)
      return mcq(`${a} ÷ ${b} =`, fr(a, b), [fr(b, a), fr(1, b), fr(a, a + b)], `المقسوم ${a} في البسط، والمقسوم عليه ${b} في المقام.`);
    return mcq(`قُسّمت ${a} ${a > 2 ? 'فطائر' : a === 2 ? 'فطيرتان' : 'فطيرة'} بالتساوي على ${b} أطفال. ما نصيب كل طفل؟`, fr(a, b), [fr(b, a), fr(1, b), fr(a, b + 1)],
      `${a} ÷ ${b} = ${fr(a, b)} فطيرة.`);
  },
  toImproper() {
    const w = R(1, 6), d = R(2, 9), n = R(1, d - 1), N = w * d + n;
    return mcq(`اكتب العدد الكسري ${mx(w, n, d)} على صورة كسر غير فعلي.`, fr(N, d),
      [fr(w * n + d, d), fr(w + n, d), fr(N, n), fr(N + d, d)],
      `${w} × ${d} + ${n} = ${N}، والمقام يبقى ${d}: ${fr(N, d)}`);
  },
  toMixed() {
    const d = R(2, 9), q = R(1, 6), r = R(1, d - 1), N = q * d + r;
    return mcq(`اكتب الكسر غير الفعلي ${fr(N, d)} على صورة عدد كسري.`, mx(q, r, d),
      [mx(q + 1, r, d), d - r !== r ? mx(q, d - r, d) : mx(q, r, d + 1), q < d ? mx(r, q, d) : mx(q - 1, r, d), mx(q, r, N)],
      `${N} ÷ ${d} = ${q} والباقي ${r}، إذن ${fr(N, d)} = ${mx(q, r, d)}`);
  },
  cmpFrac() {
    const t = R(0, 2);
    if (t === 0) { const d = R(3, 12); let a = R(1, d + 3), b = R(1, d + 3); if (Math.random() < .15) b = a;
      return cmpQ(fr(a, d), fr(b, d), relOf(a, b), `المقامان متساويان، فنقارن البسطين: ${a} و ${b}`); }
    if (t === 1) { const n = R(1, 7); let a = R(n + 1, 12), b = R(n + 1, 12); if (a === b) b = a + 1;
      return cmpQ(fr(n, a), fr(n, b), relOf(b, a), `البسطان متساويان، والكسر ذو المقام الأصغر أكبر (أجزاؤه أكبر).`); }
    const d = R(2, 8), w = R(1, 4), n = R(1, d - 1), N = w * d + n + pick([-1, 0, 1, 2]);
    const L = w * d + n;
    return cmpQ(mx(w, n, d), fr(N, d), relOf(L, N), `نحوّل ${mx(w, n, d)} = ${fr(L, d)}، ثم نقارن البسطين ${L} و ${N}`);
  },
  roundFrac() {
    const d = R(6, 12), z = R(0, 2); let n;
    if (z === 0) n = R(1, Math.floor(d * 0.2));
    if (z === 1) { n = Math.round(d / 2) + pick([0, d % 2 ? 0 : pick([-1, 1, 0])]); if (Math.abs(n / d - 0.5) > 0.1) n = Math.round(d / 2); }
    if (z === 2) n = R(Math.ceil(d * 0.8), d - 1);
    const F = ['0', '[1/2]', '1'];
    const w = [`البسط ${n} صغير جدًا مقارنة بالمقام ${d}، فيُقرّب إلى 0`, `البسط ${n} قريب من نصف المقام (${d} ÷ 2 = ${d / 2})، فيُقرّب إلى [1/2]`, `البسط ${n} قريب جدًا من المقام ${d}، فيُقرّب إلى 1`][z];
    return mcq(`قرّب الكسر ${fr(n, d)} إلى 0 أو [1/2] أو 1`, F[z], F, w, { fixed: F });
  }
};
