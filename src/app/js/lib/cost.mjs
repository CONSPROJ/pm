/* بودجه و ارزیابی: حساب‌های خالص؛ مبلغ‌ها همان واحد ورودی را دارند. */
import {moneyNum} from './money.mjs';

/* تعهد و هزینهٔ واقعی هر کد هزینه. خانه‌ای که دستی پر شده همان می‌ماند؛ خانهٔ خالی از قراردادها و پرداخت‌های طرف همان کد می‌آید.
   اگر یک طرف چند کد دارد، ماندهٔ مبلغش (پس از کم کردن عددهای دستی) به نسبت بودجه میان کدهای خالی پخش می‌شود تا جمع دو بار شمرده نشود.
   codes: [{ctr, bud, com, act}] · by: {com: Map(طرف → مبلغ), act: Map} · same(a, b): یکی بودن دو نام
   خروجی هم‌ترتیب: [{bud, com, act, comA, actA}]؛ comA و actA یعنی عدد خودکار است */
export function costRows(codes, by, same){
  const R = codes.map(o => ({bud: moneyNum(o.bud), com: moneyNum(o.com), act: moneyNum(o.act), comA: false, actA: false})), blank = v => String(v == null ? '' : v).trim() === '';
  ['com', 'act'].forEach(k => {
    const seen = [];
    codes.forEach((o, i) => {
      if(!o.ctr || seen.indexOf(i) !== -1) return;
      const G = codes.map((x, j) => j).filter(j => codes[j].ctr && (j === i || same(codes[j].ctr, o.ctr))); seen.push.apply(seen, G);
      let tot = 0; (by[k] || new Map()).forEach((v, n) => { if(same(n, o.ctr)) tot += v; });
      const E = G.filter(j => blank(codes[j][k])), left = Math.max(0, tot - G.filter(j => E.indexOf(j) === -1).reduce((s, j) => s + R[j][k], 0)), w = E.reduce((s, j) => s + R[j].bud, 0);
      if(!left) return;
      E.forEach(j => { R[j][k] = Math.round(w ? left * R[j].bud / w : left / E.length); R[j][k + 'A'] = true; });
    });
  });
  return R;
}
/* پیشنهاد نمرهٔ ۱ تا ۵ از داده‌های ثبت‌شده؛ معیاری که داده ندارد null می‌ماند.
   d: {insp: تعداد بازرسی انجام‌شده، pass: پذیرفته، ncr: NCR باز، att: سهم روزهای حضور، ont: سهم فعالیت‌های به‌موقع، hse: موردهای ایمنی، sev: موردهای شدید} */
export function scoreHint(d){
  const g = v => Math.max(1, Math.min(5, Math.round(v)));
  return {q: d.insp ? g(1 + 4 * d.pass / d.insp - Math.min(2, (d.ncr || 0) * .5)) : d.ncr ? g(4 - d.ncr) : null,
    t: d.ont != null ? g(1 + 4 * (d.att == null ? d.ont : d.ont * .7 + d.att * .3)) : d.att != null ? g(1 + 4 * d.att) : null,
    s: d.hse != null ? g(5 - d.hse * .5 - (d.sev || 0)) : null};
}
