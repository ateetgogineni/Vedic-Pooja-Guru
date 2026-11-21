// Prints today's panchangam + the year's major festivals for a quick sanity check.
declare const process: { argv: string[] };
// Run: npx tsx scripts/panchangam-check.ts [yyyy-mm-dd] [cityId]
import { getCity } from '../src/lib/panchangam/cities';
import { computeDay } from '../src/lib/panchangam/engine';
import { festivalsForYear } from '../src/lib/panchangam/festivals';
import { fmtPeriod, fmtTime } from '../src/lib/panchangam/format';
import { karanaName, MASA_NAMES, NAKSHATRA_NAMES, SAMVATSARA_NAMES, tithiName, YOGA_NAMES, RASI_NAMES } from '../src/lib/panchangam/names';

const [ds = '2026-11-21', cid = 'hyderabad'] = process.argv.slice(2);
const [y, m, d] = ds.split('-').map(Number);
const city = getCity(cid);
let t0 = Date.now();
const p = computeDay(y, m - 1, d, city);
console.log('computeDay ms', Date.now() - t0);
const f = (x: Date) => fmtTime(x, city);
console.log(ds, city.name, SAMVATSARA_NAMES[p.samvatsara].en, MASA_NAMES[p.masa].en, p.adhika ? '(adhika)' : '');
console.log('sunrise', f(p.sunrise), 'sunset', f(p.sunset), 'moonrise', f(p.moonrise!), 'moonset', f(p.moonset!));
for (const s of p.tithis) console.log(' tithi', tithiName(s.index).en, s.index, 'until', s.end.toISOString(), f(s.end));
for (const s of p.nakshatras) console.log(' nak', NAKSHATRA_NAMES[s.index].en, 'pada', s.pada, 'until', f(s.end));
for (const s of p.yogas) console.log(' yoga', YOGA_NAMES[s.index].en, 'until', f(s.end));
for (const s of p.karanas) console.log(' karana', karanaName(s.index).en, 'until', f(s.end));
console.log('rasi sun', RASI_NAMES[p.sunRasi].en, 'moon', RASI_NAMES[p.moonRasi].en);
console.log('rahu', fmtPeriod(p.rahu, city), 'yama', fmtPeriod(p.yama, city), 'gulika', fmtPeriod(p.gulika, city));
console.log('abhijit', fmtPeriod(p.abhijit, city), 'brahma', fmtPeriod(p.brahma, city));
console.log('durmuhurtam', p.durmuhurtam.map((x) => fmtPeriod(x, city)).join(', '));
console.log('varjyam', p.varjyam.map((x) => fmtPeriod(x, city)).join(', '), 'amrita', p.amrita.map((x) => fmtPeriod(x, city)).join(', '));
t0 = Date.now();
const fes = festivalsForYear(y, city);
console.log('festivals ms', Date.now() - t0, 'count', fes.length);
for (const e of fes.filter((e) => e.kind === 'major')) console.log(`${e.y}-${String(e.m + 1).padStart(2, '0')}-${String(e.d).padStart(2, '0')}  ${e.name.en}`);
