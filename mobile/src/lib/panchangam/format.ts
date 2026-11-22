import type { City } from '@/lib/panchangam/cities';
import type { Period } from '@/lib/panchangam/engine';

function pad(n: number) {
  return n < 10 ? `0${n}` : `${n}`;
}

// Minute convention, chosen empirically against Drik Panchang:
//  • rise/set times (Sun, Moon) are rounded to the nearest minute;
//  • everything else (tithi/nakshatra ends, kalams) is truncated.
// Each choice matches Drik's printed minute most often for its kind.
function toLocal(date: Date, city: City, round: boolean) {
  const ms = date.getTime() + city.utcOffset * 60000;
  return new Date(round ? Math.round(ms / 60000) * 60000 : ms);
}

/** Clock time of `date` in the city's zone, e.g. "06:24 AM". */
export function fmtTime(date: Date | null | undefined, city: City, lang = 'en', round = false) {
  if (!date) return '—';
  const local = toLocal(date, city, round);
  const h = local.getUTCHours();
  const m = local.getUTCMinutes();
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const suffix = lang === 'te' ? (h < 12 ? 'ఉ' : 'సా') : h < 12 ? 'AM' : 'PM';
  return lang === 'te' ? `${suffix} ${pad(h12)}:${pad(m)}` : `${pad(h12)}:${pad(m)} ${suffix}`;
}

/** Like fmtTime, but adds the day when the instant isn't on `ref` local date. */
export function fmtTimeRel(date: Date, city: City, ref: { y: number; m: number; d: number }, lang = 'en', round = false) {
  const local = toLocal(date, city, round);
  const same = local.getUTCFullYear() === ref.y && local.getUTCMonth() === ref.m && local.getUTCDate() === ref.d;
  if (same) return fmtTime(date, city, lang, round);
  const mon = local.toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' });
  return `${fmtTime(date, city, lang, round)}, ${mon}`;
}

export function fmtPeriod(p: Period, city: City, lang = 'en') {
  return `${fmtTime(p.start, city, lang)} – ${fmtTime(p.end, city, lang)}`;
}

export function fmtDuration(ms: number) {
  const min = Math.round(ms / 60000);
  return `${Math.floor(min / 60)}h ${pad(min % 60)}m`;
}

/** Local calendar date (y, m, d) "today" for the city. */
export function cityToday(city: City) {
  const local = new Date(Date.now() + city.utcOffset * 60000);
  return { y: local.getUTCFullYear(), m: local.getUTCMonth(), d: local.getUTCDate() };
}
