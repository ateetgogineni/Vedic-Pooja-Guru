// Real, location-aware Panchangam engine.
//
// Uses astronomy-engine (VSOP87 / ELP-based, arc-second accuracy) for the
// geocentric Sun and Moon, converts to sidereal longitudes with the Lahiri
// (Chitrapaksha) ayanamsa used by Telugu panchangams, and derives:
//   tithi, nakshatra (+pada), yoga, karana — each with start/end instants
//   amanta lunar month (incl. adhika masa), Telugu samvatsara, ayana, ritu
//   sunrise/sunset/moonrise/moonset for the chosen city
//   Rahu kalam, Yamagandam, Gulika, Durmuhurtam, Varjyam, Amrita kalam,
//   Abhijit muhurtam, Brahma muhurtam, and the 24 horas.
//
// All instants are real JS Dates (UTC). Use ./format.ts to display them in
// the city's clock time. Conventions follow the common Telugu (Andhra/
// Telangana) Drik-ganita panchangam: the "day" runs sunrise→next sunrise,
// and the tithi/nakshatra prevailing at sunrise names the day.
import * as Astronomy from 'astronomy-engine';

import type { City } from '@/lib/panchangam/cities';

const DAY_MS = 86400000;
const NAK_SPAN = 360 / 27;

// ---------------------------------------------------------------- angles

function norm360(x: number) {
  const r = x % 360;
  return r < 0 ? r + 360 : r;
}

/** Lahiri ayanamsa in degrees (linear fit to Chitrapaksha; error < 0.01°). */
export function lahiriAyanamsa(date: Date) {
  const years = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / (365.25 * DAY_MS);
  return 23.85709 + 0.0139693 * years;
}

export function sunSidereal(date: Date) {
  return norm360(Astronomy.SunPosition(date).elon - lahiriAyanamsa(date));
}

export function moonSidereal(date: Date) {
  return norm360(Astronomy.EclipticGeoMoon(date).lon - lahiriAyanamsa(date));
}

/** Moon − Sun elongation, 0..360 (ayanamsa cancels out). */
function elongation(date: Date) {
  return Astronomy.MoonPhase(date);
}

function yogaAngle(date: Date) {
  return norm360(sunSidereal(date) + moonSidereal(date));
}

// --------------------------------------------------------- root finding

/**
 * Find the instant after `from` when an ever-increasing angle function
 * `fn` (degrees, wrapping at 360) crosses `target`. `ratePerDay` is a
 * conservative lower bound on its speed, used to bracket the crossing.
 */
function findCrossing(fn: (d: Date) => number, target: number, from: Date, ratePerDay: number): Date {
  const start = fn(from);
  const ahead = norm360(target - start);
  let lo = from.getTime();
  let hi = lo + Math.max(ahead / ratePerDay, 0.01) * DAY_MS;
  // make sure hi is past the crossing
  for (let i = 0; i < 20 && norm360(fn(new Date(hi)) - start) < ahead; i++) hi += 0.25 * DAY_MS;
  for (let i = 0; i < 40 && hi - lo > 20000; i++) {
    const mid = (lo + hi) / 2;
    if (norm360(fn(new Date(mid)) - start) < ahead) lo = mid;
    else hi = mid;
  }
  return new Date((lo + hi) / 2);
}

export type Span = { index: number; start: Date; end: Date };

/** All segments of `fn` (split every `size` degrees) overlapping [from, to]. */
function segments(fn: (d: Date) => number, size: number, count: number, from: Date, to: Date, rate: number): Span[] {
  const out: Span[] = [];
  let index = Math.floor(fn(from) / size) % count;
  // find when the current segment began
  let start = findPrevCrossing(fn, index * size, from, rate);
  let cursor = from;
  for (let guard = 0; guard < 6; guard++) {
    const end = findCrossing(fn, ((index + 1) % count) * size, cursor, rate);
    out.push({ index, start, end });
    if (end.getTime() >= to.getTime()) break;
    index = (index + 1) % count;
    start = end;
    cursor = new Date(end.getTime() + 60000);
  }
  return out;
}

function findPrevCrossing(fn: (d: Date) => number, target: number, before: Date, rate: number): Date {
  const behind = norm360(fn(before) - target);
  const guess = new Date(before.getTime() - (behind / rate + 0.6) * DAY_MS);
  return findCrossing(fn, target, guess, rate);
}

// ------------------------------------------------------------ sun/moon

function observer(city: City) {
  return new Astronomy.Observer(city.lat, city.lon, 0);
}

/** UTC instant of local midnight starting the given local calendar date. */
export function localMidnight(y: number, m: number, d: number, city: City) {
  return new Date(Date.UTC(y, m, d) - city.utcOffset * 60000);
}

function riseSet(body: Astronomy.Body, city: City, dir: 1 | -1, from: Date, days = 1.2): Date | null {
  const t = Astronomy.SearchRiseSet(body, observer(city), dir, from, days);
  return t ? t.date : null;
}

function moonCrossing(city: City, dir: 1 | -1, from: Date, days: number): Date | null {
  const t = Astronomy.SearchAltitude(Astronomy.Body.Moon, observer(city), dir, from, days, 0);
  return t ? t.date : null;
}

// ---------------------------------------------------------- lunar month

export type Lunation = { start: Date; end: Date; masa: number; adhika: boolean };

const lunationCache = new Map<number, Lunation>();

function newMoonBefore(date: Date): Date {
  const t = Astronomy.SearchMoonPhase(0, new Date(date.getTime() - 31 * DAY_MS), 31);
  if (!t) throw new Error('new moon search failed');
  let nm = t.date;
  // step forward to the latest new moon not after `date`
  for (;;) {
    const next = Astronomy.SearchMoonPhase(0, new Date(nm.getTime() + DAY_MS), 31)!.date;
    if (next.getTime() > date.getTime()) return nm;
    nm = next;
  }
}

/** Amanta lunation containing `date` (new moon → new moon). */
export function lunationAt(date: Date): Lunation {
  const t = date.getTime();
  for (const l of lunationCache.values()) if (l.start.getTime() <= t && t < l.end.getTime()) return l;
  const start = newMoonBefore(date);
  const key = Math.round(start.getTime() / 3600000);
  const cached = lunationCache.get(key);
  if (cached) return cached;
  const end = Astronomy.SearchMoonPhase(0, new Date(start.getTime() + DAY_MS), 31)!.date;
  const r0 = Math.floor(sunSidereal(start) / 30);
  const r1 = Math.floor(sunSidereal(end) / 30);
  // The month is named after the sign the Sun enters during it; a month
  // with no solar ingress is adhika (leap) and takes the next month's name.
  const lun: Lunation = { start, end, masa: (r0 + 1) % 12, adhika: r0 === r1 };
  lunationCache.set(key, lun);
  return lun;
}

// -------------------------------------------------------------- kalams

export type Period = { start: Date; end: Date };

const RAHU_PART = [8, 2, 7, 5, 6, 4, 3]; // 1-based eighth of daytime, Sun..Sat
const YAMA_PART = [5, 4, 3, 2, 1, 7, 6];
const GULIKA_PART = [7, 6, 5, 4, 3, 2, 1];

// Durmuhurtam: 1-based muhurta (of 15) — `n` = night muhurta.
const DURMUHURTA: (number | `n${number}`)[][] = [
  [14],
  [9, 12],
  [4, 'n7'],
  [8],
  [6, 12],
  [4, 9],
  [1, 2],
];

// Varjyam / Amrita kalam start, in ghatis (of 60) after nakshatra begins.
const VARJYAM_GHATI = [50, 24, 30, 40, 14, 21, 30, 20, 32, 30, 20, 18, 21, 20, 14, 14, 10, 14, 20, 24, 20, 10, 10, 18, 16, 24, 30];
const AMRITA_GHATI = [42, 48, 54, 52, 38, 35, 54, 44, 56, 54, 44, 42, 45, 44, 38, 38, 34, 38, 44, 48, 44, 34, 34, 42, 40, 48, 54];

// Hora lords in Chaldean order, as indices into GRAHA_NAMES (0 Sun..6 Saturn).
const CHALDEAN = [6, 4, 2, 0, 5, 3, 1]; // Saturn, Jupiter, Mars, Sun, Venus, Mercury, Moon
const WEEKDAY_LORD = [0, 1, 2, 3, 4, 5, 6];

function part(start: Date, end: Date, n: number, of: number): Period {
  const len = (end.getTime() - start.getTime()) / of;
  return { start: new Date(start.getTime() + (n - 1) * len), end: new Date(start.getTime() + n * len) };
}

function overlaps(p: Period, from: Date, to: Date) {
  return p.end.getTime() > from.getTime() && p.start.getTime() < to.getTime();
}

// ---------------------------------------------------------------- day

export type DayPanchangam = {
  y: number;
  m: number;
  d: number;
  weekday: number;
  sunrise: Date;
  sunset: Date;
  nextSunrise: Date;
  moonrise: Date | null;
  moonset: Date | null;
  tithis: Span[];
  nakshatras: (Span & { pada: number })[];
  yogas: Span[];
  karanas: Span[];
  /** tithi index 0..29 prevailing at sunrise */
  tithi: number;
  paksha: 0 | 1;
  nakshatra: number;
  masa: number;
  adhika: boolean;
  samvatsara: number;
  ayana: 0 | 1;
  ritu: number;
  sunRasi: number;
  moonRasi: number;
  moonRasiChange: Date | null;
  rahu: Period;
  yama: Period;
  gulika: Period;
  abhijit: Period;
  brahma: Period;
  durmuhurtam: Period[];
  varjyam: Period[];
  amrita: Period[];
  horas: (Period & { lord: number; night: boolean })[];
};

const dayCache = new Map<string, DayPanchangam>();

export function computeDay(y: number, m: number, d: number, city: City): DayPanchangam {
  const key = `${city.id}:${y}-${m}-${d}`;
  const hit = dayCache.get(key);
  if (hit) return hit;

  const midnight = localMidnight(y, m, d, city);
  const weekday = new Date(Date.UTC(y, m, d)).getUTCDay();
  const sunrise = riseSet(Astronomy.Body.Sun, city, 1, midnight) ?? new Date(midnight.getTime() + 6 * 3600000);
  const sunset = riseSet(Astronomy.Body.Sun, city, -1, sunrise) ?? new Date(midnight.getTime() + 18 * 3600000);
  const nextSunrise = riseSet(Astronomy.Body.Sun, city, 1, sunset) ?? new Date(sunrise.getTime() + DAY_MS);
  // Panchangam convention (matches Drik Panchang to ±0.5 min): the first
  // moonrise / moonset after this day's sunrise and before the next one,
  // measured at the Moon's *centre* crossing 0° altitude — not the upper
  // limb + refraction used for the Sun (that ran ~4 min early/late).
  // Either can be null: about once a month the Moon doesn't rise (or set)
  // within a panchangam day.
  const panchangamDays = (nextSunrise.getTime() - sunrise.getTime()) / DAY_MS;
  const moonrise = moonCrossing(city, 1, sunrise, panchangamDays);
  const moonset = moonCrossing(city, -1, sunrise, panchangamDays);

  const tithis = segments(elongation, 12, 30, sunrise, nextSunrise, 10);
  const nakSpans = segments(moonSidereal, NAK_SPAN, 27, sunrise, nextSunrise, 11.5);
  const nakshatras = nakSpans.map((s) => {
    const into = norm360(moonSidereal(sunrise) - s.index * NAK_SPAN);
    const pada = s.start.getTime() <= sunrise.getTime() ? Math.min(4, Math.floor(into / (NAK_SPAN / 4)) + 1) : 1;
    return { ...s, pada };
  });
  const yogas = segments(yogaAngle, NAK_SPAN, 27, sunrise, nextSunrise, 12);
  const karanas = segments(elongation, 6, 60, sunrise, nextSunrise, 10);

  const tithi = tithis[0].index;
  const lun = lunationAt(sunrise);
  const sunRasi = Math.floor(sunSidereal(sunrise) / 30);
  const moonRasi = Math.floor(moonSidereal(sunrise) / 30);
  const nextRasiAt = findCrossing(moonSidereal, ((moonRasi + 1) % 12) * 30, sunrise, 11.5);
  const moonRasiChange = nextRasiAt.getTime() < nextSunrise.getTime() ? nextRasiAt : null;

  const lunarYear = m < 5 && lun.masa >= 9 ? y - 1 : y;
  const samvatsara = (((lunarYear - 1987) % 60) + 60) % 60;
  const ayana: 0 | 1 = sunRasi >= 9 || sunRasi <= 2 ? 0 : 1;

  const night = { start: sunset, end: nextSunrise };
  const prevNightMuhurta = (sunrise.getTime() - (riseSet(Astronomy.Body.Sun, city, -1, new Date(sunrise.getTime() - DAY_MS)) ?? new Date(sunrise.getTime() - 12 * 3600000)).getTime()) / 15;

  const durmuhurtam = DURMUHURTA[weekday].map((n) =>
    typeof n === 'number' ? part(sunrise, sunset, n, 15) : part(night.start, night.end, Number(n.slice(1)), 15),
  );

  const varjyam: Period[] = [];
  const amrita: Period[] = [];
  // Nakshatras that started before sunrise can still have their varjyam
  // fall inside this day, so look one nakshatra further back too.
  const prevNak = segments(moonSidereal, NAK_SPAN, 27, new Date(nakSpans[0].start.getTime() - 60000), nakSpans[0].start, 11.5)[0];
  for (const s of [prevNak, ...nakSpans]) {
    const len = s.end.getTime() - s.start.getTime();
    const v = { start: new Date(s.start.getTime() + (VARJYAM_GHATI[s.index] / 60) * len), end: new Date(s.start.getTime() + ((VARJYAM_GHATI[s.index] + 4) / 60) * len) };
    const a = { start: new Date(s.start.getTime() + (AMRITA_GHATI[s.index] / 60) * len), end: new Date(s.start.getTime() + ((AMRITA_GHATI[s.index] + 4) / 60) * len) };
    if (overlaps(v, sunrise, nextSunrise)) varjyam.push(v);
    if (overlaps(a, sunrise, nextSunrise)) amrita.push(a);
  }

  const horas: DayPanchangam['horas'] = [];
  let lordPos = CHALDEAN.indexOf(WEEKDAY_LORD[weekday]);
  for (let i = 1; i <= 24; i++) {
    const isNight = i > 12;
    const p = isNight ? part(sunset, nextSunrise, i - 12, 12) : part(sunrise, sunset, i, 12);
    horas.push({ ...p, lord: CHALDEAN[lordPos], night: isNight });
    lordPos = (lordPos + 1) % 7;
  }

  const day: DayPanchangam = {
    y,
    m,
    d,
    weekday,
    sunrise,
    sunset,
    nextSunrise,
    moonrise,
    moonset,
    tithis,
    nakshatras,
    yogas,
    karanas,
    tithi,
    paksha: tithi < 15 ? 0 : 1,
    nakshatra: nakshatras[0].index,
    masa: lun.masa,
    adhika: lun.adhika,
    samvatsara,
    ayana,
    ritu: Math.floor(lun.masa / 2),
    sunRasi,
    moonRasi,
    moonRasiChange,
    rahu: part(sunrise, sunset, RAHU_PART[weekday], 8),
    yama: part(sunrise, sunset, YAMA_PART[weekday], 8),
    gulika: part(sunrise, sunset, GULIKA_PART[weekday], 8),
    abhijit: part(sunrise, sunset, 8, 15),
    brahma: { start: new Date(sunrise.getTime() - 2 * prevNightMuhurta), end: new Date(sunrise.getTime() - prevNightMuhurta) },
    durmuhurtam,
    varjyam,
    amrita,
    horas,
  };
  dayCache.set(key, day);
  return day;
}

// ------------------------------------------------ fast sunrise / sunset

const RAD = Math.PI / 180;

/**
 * Sunrise/sunset by the NOAA almanac algorithm (zenith 90.833°, i.e. upper
 * limb + refraction). Accurate to ~1–2 minutes at Indian latitudes.
 */
export function approxSunEvent(y: number, m: number, d: number, city: City, rising: boolean): Date {
  const N = Math.round((Date.UTC(y, m, d) - Date.UTC(y, 0, 0)) / DAY_MS);
  const lngHour = city.lon / 15;
  const t = N + ((rising ? 6 : 18) - lngHour) / 24;
  const M = 0.9856 * t - 3.289;
  const L = norm360(M + 1.916 * Math.sin(M * RAD) + 0.02 * Math.sin(2 * M * RAD) + 282.634);
  let RA = norm360(Math.atan(0.91764 * Math.tan(L * RAD)) / RAD);
  RA = (RA + Math.floor(L / 90) * 90 - Math.floor(RA / 90) * 90) / 15;
  const sinDec = 0.39782 * Math.sin(L * RAD);
  const cosDec = Math.cos(Math.asin(sinDec));
  const cosH = (Math.cos(90.833 * RAD) - sinDec * Math.sin(city.lat * RAD)) / (cosDec * Math.cos(city.lat * RAD));
  const midnight = localMidnight(y, m, d, city).getTime();
  if (cosH > 1 || cosH < -1) return new Date(midnight + (rising ? 6 : 18) * 3600000); // polar day/night
  const H = (rising ? 360 - Math.acos(cosH) / RAD : Math.acos(cosH) / RAD) / 15;
  const T = H + RA - 0.06571 * t - 6.622;
  const UT = (((T - lngHour) % 24) + 24) % 24;
  let at = Date.UTC(y, m, d) + UT * 3600000;
  // keep it on the requested local calendar date
  while (at < midnight) at += DAY_MS;
  while (at >= midnight + DAY_MS) at -= DAY_MS;
  return new Date(at);
}

// -------------------------------------------------------- light day info
// A cheaper per-day summary for month grids and festival scanning.

export type DayBrief = {
  y: number;
  m: number;
  d: number;
  weekday: number;
  sunrise: Date;
  sunset: Date;
  nextSunrise: Date;
  tithi: number;
  /** tithi prevailing at the next sunrise (to detect tithis that start mid-day) */
  tithiNext: number;
  nakshatra: number;
  masa: number;
  adhika: boolean;
  /** lunar month at the next sunrise */
  masaNext: number;
  adhikaNext: boolean;
  sunRasi: number;
};

const briefCache = new Map<string, DayBrief>();

export function computeBrief(y: number, m: number, d: number, city: City): DayBrief {
  const key = `${city.id}:${y}-${m}-${d}`;
  const hit = briefCache.get(key);
  if (hit) return hit;
  // Analytic rise/set (±1–2 min) — ~100× cheaper than SearchRiseSet and
  // plenty for deciding observance days / month-grid tithis. computeDay()
  // keeps the precise search for the timings shown to the user.
  const sunrise = approxSunEvent(y, m, d, city, true);
  const sunset = approxSunEvent(y, m, d, city, false);
  const nx = new Date(Date.UTC(y, m, d + 1));
  const nextSunrise = approxSunEvent(nx.getUTCFullYear(), nx.getUTCMonth(), nx.getUTCDate(), city, true);
  const lun = lunationAt(sunrise);
  const lunNext = lunationAt(nextSunrise);
  const brief: DayBrief = {
    y,
    m,
    d,
    weekday: new Date(Date.UTC(y, m, d)).getUTCDay(),
    sunrise,
    sunset,
    nextSunrise,
    tithi: Math.floor(elongation(sunrise) / 12),
    tithiNext: Math.floor(elongation(nextSunrise) / 12),
    nakshatra: Math.floor(moonSidereal(sunrise) / NAK_SPAN),
    masa: lun.masa,
    adhika: lun.adhika,
    masaNext: lunNext.masa,
    adhikaNext: lunNext.adhika,
    sunRasi: Math.floor(sunSidereal(sunrise) / 30),
  };
  briefCache.set(key, brief);
  return brief;
}

/** Tithi index (0..29) at an arbitrary instant. */
export function tithiAt(date: Date) {
  return Math.floor(elongation(date) / 12);
}

/** Instants when the Sun enters each sidereal sign within [from, to). */
export function sankrantis(from: Date, to: Date): { rasi: number; at: Date }[] {
  const out: { rasi: number; at: Date }[] = [];
  let cursor = from;
  for (let guard = 0; guard < 14; guard++) {
    const rasi = (Math.floor(sunSidereal(cursor) / 30) + 1) % 12;
    const at = findCrossing(sunSidereal, rasi * 30, cursor, 0.95);
    if (at.getTime() >= to.getTime()) break;
    out.push({ rasi, at });
    cursor = new Date(at.getTime() + DAY_MS);
  }
  return out;
}

export function clearPanchangamCache() {
  dayCache.clear();
  briefCache.clear();
}
