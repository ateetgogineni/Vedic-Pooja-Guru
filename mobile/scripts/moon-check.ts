// Moonrise/moonset vs Drik Panchang reference values (IST). Run: npx -y tsx@4.19.2 scripts/moon-check.ts
import { getCity } from '../src/lib/panchangam/cities';
import { computeDay } from '../src/lib/panchangam/engine';
import { fmtTimeRel } from '../src/lib/panchangam/format';
const REF: [string, number, number, number, string, string][] = [
  ['hyderabad', 2026, 11, 21, '02:58 PM', '03:43 AM, 22 Nov'],
  ['hyderabad', 2026, 12, 1, '12:40 AM, 2 Dec', '12:22 PM'],
  ['hyderabad', 2026, 12, 10, '07:41 AM', '06:40 PM'],
  ['hyderabad', 2027, 1, 15, '11:26 AM', '12:13 AM, 16 Jan'],
  ['hyderabad', 2027, 3, 5, '05:08 AM, 6 Mar', '03:53 PM'],
  ['hyderabad', 2027, 6, 20, '08:12 PM', '06:28 AM'],
  ['chennai', 2026, 11, 21, '02:53 PM', '03:31 AM, 22 Nov'],
  ['chennai', 2026, 12, 10, '07:23 AM', '06:43 PM'],
];
let ok = 0;
for (const [cid, y, m, d, mr, ms] of REF) {
  const c = getCity(cid); const p = computeDay(y, m - 1, d, c);
  const r = p.moonrise ? fmtTimeRel(p.moonrise, c, p, "en", true) : "—"; const s = p.moonset ? fmtTimeRel(p.moonset, c, p, "en", true) : "—";
  const good = r === mr && s === ms; ok += good ? 1 : 0;
  console.log(good ? 'OK  ' : 'DIFF', cid, y, m, d, 'rise', r, '(drik', mr + ')', 'set', s, '(drik', ms + ')');
}
console.log(ok, '/', REF.length, 'days match to the minute');
// a day with no moonrise must not crash
let none = 0;
for (let i = 0; i < 60; i++) { const x = new Date(Date.UTC(2026, 10, 1 + i)); const p = computeDay(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate(), getCity('hyderabad')); if (!p.moonrise || !p.moonset) none++; }
console.log('days in 60 with no moonrise or moonset:', none);
