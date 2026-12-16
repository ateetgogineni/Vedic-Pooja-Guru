// Festival & vrata days computed from the panchangam itself (no hard-coded
// dates), following Telugu amanta conventions. Each rule names the lunar
// month + tithi and the moment of the day at which that tithi must prevail
// (sunrise for most; madhyahna for Vinayaka Chavithi / Sri Rama Navami,
// pradosha for Deepavali / Pradosham, nishita for Shivaratri / Krishnashtami).
//
// This mirrors how printed panchangams decide observance days but omits
// some finer sectarian rules (e.g. Vaishnava Ekadashi "dashami-viddha");
// those edge cases should be cross-checked with a priest before release.
import type { City } from '@/lib/panchangam/cities';
import { computeBrief, sankrantis, tithiAt, type DayBrief } from '@/lib/panchangam/engine';
import { MASA_NAMES, RASI_NAMES } from '@/lib/panchangam/names';
import type { Localized } from '@/lib/i18n';

export type FestivalKind = 'major' | 'ekadashi' | 'purnima' | 'amavasya' | 'chaturthi' | 'pradosham' | 'shivaratri' | 'sankranti' | 'vrata';

export type FestivalEvent = {
  id: string;
  name: Localized;
  kind: FestivalKind;
  y: number;
  m: number;
  d: number;
  /** related pooja guide id in @/data/poojas, if any */
  poojaId?: string;
};

type Moment = 'sunrise' | 'purvahna' | 'aparahna' | 'madhyahna' | 'pradosha' | 'nishita' | 'moonrise';

type Rule = {
  id: string;
  name: Localized;
  masa: number;
  tithi: number;
  at?: Moment;
  poojaId?: string;
  kind?: FestivalKind;
};

const L = (en: string, te: string): Localized => ({ en, te });

// tithi: 0..14 Shukla (14 = Purnima), 15..29 Krishna (29 = Amavasya)
const RULES: Rule[] = [
  { id: 'ugadi', name: L('Ugadi (Telugu New Year)', 'ఉగాది'), masa: 0, tithi: 0 },
  { id: 'sri-rama-navami', name: L('Sri Rama Navami', 'శ్రీ రామ నవమి'), masa: 0, tithi: 8, at: 'madhyahna' },
  { id: 'akshaya-tritiya', name: L('Akshaya Tritiya', 'అక్షయ తృతీయ'), masa: 1, tithi: 2, at: 'purvahna' },
  { id: 'hanuman-jayanti', name: L('Hanuman Jayanti (Telugu)', 'హనుమజ్జయంతి'), masa: 1, tithi: 24 },
  { id: 'toli-ekadashi', name: L('Toli Ekadashi', 'తొలి ఏకాదశి'), masa: 3, tithi: 10 },
  { id: 'guru-purnima', name: L('Guru Purnima', 'గురు పౌర్ణమి'), masa: 3, tithi: 14 },
  { id: 'naga-panchami', name: L('Naga Panchami', 'నాగ పంచమి'), masa: 4, tithi: 4 },
  { id: 'raksha-bandhan', name: L('Raksha Bandhan / Jandhyala Purnima', 'రాఖీ పౌర్ణమి'), masa: 4, tithi: 14 },
  { id: 'krishnashtami', name: L('Sri Krishnashtami', 'శ్రీ కృష్ణాష్టమి'), masa: 4, tithi: 22, at: 'nishita' },
  { id: 'vinayaka-chavithi', name: L('Vinayaka Chavithi', 'వినాయక చవితి'), masa: 5, tithi: 3, at: 'madhyahna', poojaId: 'ganesh-pooja' },
  { id: 'ananta-chaturdashi', name: L('Ananta Chaturdashi', 'అనంత చతుర్దశి'), masa: 5, tithi: 13 },
  { id: 'mahalaya-amavasya', name: L('Mahalaya Amavasya / Bathukamma begins', 'మహాలయ అమావాస్య / ఎంగిలి పూల బతుకమ్మ'), masa: 5, tithi: 29 },
  { id: 'navaratri', name: L('Devi Navaratri begins', 'దేవీ నవరాత్రులు ప్రారంభం'), masa: 6, tithi: 0 },
  { id: 'saraswati-puja', name: L('Saraswati Puja (Mula)', 'సరస్వతీ పూజ'), masa: 6, tithi: 6 },
  { id: 'durgashtami', name: L('Durgashtami / Saddula Bathukamma', 'దుర్గాష్టమి / సద్దుల బతుకమ్మ'), masa: 6, tithi: 7 },
  { id: 'maha-navami', name: L('Maha Navami', 'మహా నవమి'), masa: 6, tithi: 8 },
  { id: 'vijayadashami', name: L('Vijayadashami (Dasara)', 'విజయదశమి (దసరా)'), masa: 6, tithi: 9, at: 'aparahna' },
  { id: 'atla-taddi', name: L('Atla Taddi', 'అట్ల తద్ది'), masa: 6, tithi: 17, at: 'moonrise' },
  { id: 'naraka-chaturdashi', name: L('Naraka Chaturdashi', 'నరక చతుర్దశి'), masa: 6, tithi: 28 },
  { id: 'deepavali', name: L('Deepavali (Lakshmi Puja)', 'దీపావళి'), masa: 6, tithi: 29, at: 'pradosha' },
  { id: 'nagula-chavithi', name: L('Nagula Chavithi', 'నాగుల చవితి'), masa: 7, tithi: 3 },
  { id: 'ksheerabdi-dwadashi', name: L('Ksheerabdi Dwadashi', 'క్షీరాబ్ది ద్వాదశి'), masa: 7, tithi: 11 },
  { id: 'karthika-purnima', name: L('Karthika Purnima', 'కార్తీక పౌర్ణమి'), masa: 7, tithi: 14, poojaId: 'satyanarayan-pooja' },
  { id: 'subrahmanya-shashti', name: L('Subrahmanya Shashti', 'సుబ్రహ్మణ్య షష్ఠి'), masa: 8, tithi: 5 },
  { id: 'datta-jayanti', name: L('Datta Jayanti', 'దత్త జయంతి'), masa: 8, tithi: 14, at: 'pradosha' },
  { id: 'ratha-saptami', name: L('Ratha Saptami', 'రథ సప్తమి'), masa: 10, tithi: 6 },
  { id: 'bhishma-ekadashi', name: L('Bhishma Ekadashi', 'భీష్మ ఏకాదశి'), masa: 10, tithi: 10 },
  { id: 'maha-shivaratri', name: L('Maha Shivaratri', 'మహా శివరాత్రి'), masa: 10, tithi: 28, at: 'nishita' },
  { id: 'holi', name: L('Holi / Kamuni Punnami', 'హోలీ / కాముని పున్నమి'), masa: 11, tithi: 14 },
];

// Amanta masa + paksha → Ekadashi name.
const EKADASHI: [Localized, Localized][] = [
  [L('Kamada Ekadashi', 'కామద ఏకాదశి'), L('Varuthini Ekadashi', 'వరూథిని ఏకాదశి')],
  [L('Mohini Ekadashi', 'మోహినీ ఏకాదశి'), L('Apara Ekadashi', 'అపర ఏకాదశి')],
  [L('Nirjala Ekadashi', 'నిర్జల ఏకాదశి'), L('Yogini Ekadashi', 'యోగినీ ఏకాదశి')],
  [L('Tholi (Shayana) Ekadashi', 'తొలి ఏకాదశి'), L('Kamika Ekadashi', 'కామిక ఏకాదశి')],
  [L('Putrada Ekadashi', 'పుత్రద ఏకాదశి'), L('Aja Ekadashi', 'అజ ఏకాదశి')],
  [L('Parivartini Ekadashi', 'పరివర్తిని ఏకాదశి'), L('Indira Ekadashi', 'ఇందిర ఏకాదశి')],
  [L('Papankusha Ekadashi', 'పాపాంకుశ ఏకాదశి'), L('Rama Ekadashi', 'రమ ఏకాదశి')],
  [L('Utthana Ekadashi', 'ఉత్థాన ఏకాదశి'), L('Utpanna Ekadashi', 'ఉత్పన్న ఏకాదశి')],
  [L('Mokshada Ekadashi', 'మోక్షద ఏకాదశి'), L('Saphala Ekadashi', 'సఫల ఏకాదశి')],
  [L('Putrada Ekadashi', 'పుత్రద ఏకాదశి'), L('Shattila Ekadashi', 'షట్తిల ఏకాదశి')],
  [L('Jaya Ekadashi', 'జయ ఏకాదశి'), L('Vijaya Ekadashi', 'విజయ ఏకాదశి')],
  [L('Amalaki Ekadashi', 'ఆమలకి ఏకాదశి'), L('Papamochani Ekadashi', 'పాపమోచని ఏకాదశి')],
];

function momentOf(b: DayBrief, at: Moment): Date {
  const day = b.sunset.getTime() - b.sunrise.getTime();
  const nightLen = b.nextSunrise.getTime() - b.sunset.getTime();
  switch (at) {
    case 'madhyahna': // middle of the 3rd fifth of daytime
      return new Date(b.sunrise.getTime() + day * 0.5);
    case 'purvahna': // 2nd fifth of daytime
      return new Date(b.sunrise.getTime() + day * 0.45); // late forenoon (2-part purvahna)
    case 'aparahna': // 4th fifth of daytime
      return new Date(b.sunrise.getTime() + day * 0.7);
    case 'pradosha': // ~first 1/5 of the night
      return new Date(b.sunset.getTime() + nightLen * 0.1);
    case 'nishita': // midnight muhurta
      return new Date(b.sunset.getTime() + nightLen * 0.5);
    case 'moonrise':
      return new Date(b.sunset.getTime() + 2.5 * 3600000);
    default:
      return b.sunrise;
  }
}

/** Does `tithi` prevail at any moment between this sunrise and the next? */
function touches(b: DayBrief, tithi: number) {
  const span = (b.tithiNext - b.tithi + 30) % 30;
  for (let k = 0; k <= span; k++) if ((b.tithi + k) % 30 === tithi) return true;
  return false;
}

/** Tithi prevails during the ~48-minute muhurta around the moment (or at sunrise). */
function prevailsAt(b: DayBrief, at: Moment, tithi: number) {
  const c = momentOf(b, at).getTime();
  if (at === 'sunrise') return tithiAt(new Date(c)) === tithi;
  return [c - 24 * 60000, c, c + 24 * 60000].some((t) => tithiAt(new Date(t)) === tithi);
}

function masaOf(b: DayBrief, tithi: number) {
  // A tithi that begins after sunrise may belong to the next lunation.
  return tithi === b.tithi ? { masa: b.masa, adhika: b.adhika } : { masa: b.masaNext, adhika: b.adhikaNext };
}

function pick(days: DayBrief[], masa: number, tithi: number, at: Moment = 'sunrise'): DayBrief[] {
  const out: DayBrief[] = [];
  let i = 0;
  while (i < days.length) {
    const group: DayBrief[] = [];
    while (i < days.length) {
      const b = days[i];
      const mo = masaOf(b, tithi);
      if (touches(b, tithi) && mo.masa === masa && !mo.adhika) {
        group.push(b);
        i++;
      } else if (group.length) break;
      else i++;
    }
    if (group.length)
      out.push(group.find((b) => prevailsAt(b, at, tithi)) ?? group.find((b) => b.tithi === tithi) ?? group[0]);
  }
  return out;
}

function ev(id: string, name: Localized, kind: FestivalKind, b: DayBrief, poojaId?: string): FestivalEvent {
  return { id: `${id}-${b.y}-${b.m + 1}-${b.d}`, name, kind, y: b.y, m: b.m, d: b.d, poojaId };
}

const yearCache = new Map<string, FestivalEvent[]>();

/** All festivals/vratas for a Gregorian year at the given city. */
export function festivalsForYear(year: number, city: City): FestivalEvent[] {
  const key = `${city.id}:${year}`;
  const hit = yearCache.get(key);
  if (hit) return hit;

  const days: DayBrief[] = [];
  for (let t = Date.UTC(year, 0, 1); t < Date.UTC(year + 1, 0, 1); t += 86400000) {
    const dt = new Date(t);
    days.push(computeBrief(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate(), city));
  }

  const events: FestivalEvent[] = [];

  for (const r of RULES) {
    for (const b of pick(days, r.masa, r.tithi, r.at)) events.push(ev(r.id, r.name, r.kind ?? 'major', b, r.poojaId));
  }

  // Varalakshmi Vratam — the Friday before Shravana Purnima.
  const fridays = days.filter((b) => b.masa === 4 && !b.adhika && b.weekday === 5 && b.tithi >= 7 && b.tithi <= 14);
  if (fridays.length) events.push(ev('varalakshmi-vratam', L('Varalakshmi Vratam', 'వరలక్ష్మీ వ్రతం'), 'major', fridays[fridays.length - 1]));

  // Vaikunta Ekadashi — Shukla Ekadashi while the Sun is in Dhanus.
  for (const b of days) if (b.tithi === 10 && b.sunRasi === 8) events.push(ev('vaikunta-ekadashi', L('Vaikunta (Mukkoti) Ekadashi', 'వైకుంఠ (ముక్కోటి) ఏకాదశి'), 'major', b));

  // Recurring days, one per occurrence.
  for (let i = 0; i < days.length; i++) {
    const b = days[i];
    const prev = days[i - 1];
    const masaName = MASA_NAMES[b.masa];
    const firstOf = (t: number) => b.tithi === t && (!prev || prev.tithi !== t);
    if (firstOf(10) || firstOf(25)) {
      const nm = EKADASHI[b.masa][b.tithi === 10 ? 0 : 1];
      if (!(b.tithi === 10 && b.sunRasi === 8)) events.push(ev('ekadashi', b.adhika ? L('Adhika Ekadashi', 'అధిక ఏకాదశి') : nm, 'ekadashi', b));
    }
    if (firstOf(14)) events.push(ev('purnima', L(`${masaName.en} Purnima`, `${masaName.te} పౌర్ణమి`), 'purnima', b));
    if (firstOf(29)) events.push(ev('amavasya', L(`${masaName.en} Amavasya`, `${masaName.te} అమావాస్య`), 'amavasya', b));
    if (tithiAt(momentOf(b, 'moonrise')) === 18 && (!prev || tithiAt(momentOf(prev, 'moonrise')) !== 18))
      events.push(ev('sankashti', L('Sankatahara Chaturthi', 'సంకటహర చతుర్థి'), 'chaturthi', b));
    const pr = tithiAt(momentOf(b, 'pradosha'));
    if ((pr === 12 || pr === 27) && (!prev || tithiAt(momentOf(prev, 'pradosha')) !== pr))
      events.push(ev('pradosham', L('Pradosham', 'ప్రదోషం'), 'pradosham', b));
    if (tithiAt(momentOf(b, 'nishita')) === 28 && (!prev || tithiAt(momentOf(prev, 'nishita')) !== 28) && b.masa !== 10)
      events.push(ev('masa-shivaratri', L('Masa Shivaratri', 'మాస శివరాత్రి'), 'shivaratri', b));
  }

  // Solar ingresses (Sankranti). If the ingress is after sunset the
  // punya kalam — and the observance — moves to the next day.
  const start = new Date(Date.UTC(year, 0, 1) - city.utcOffset * 60000 - 86400000 * 2);
  const end = new Date(Date.UTC(year + 1, 0, 1) - city.utcOffset * 60000);
  for (const s of sankrantis(start, end)) {
    const local = new Date(s.at.getTime() + city.utcOffset * 60000);
    let b = days.find((x) => x.y === local.getUTCFullYear() && x.m === local.getUTCMonth() && x.d === local.getUTCDate());
    if (!b) continue;
    if (s.at.getTime() > b.sunset.getTime()) b = days[days.indexOf(b) + 1] ?? b;
    const rn = RASI_NAMES[s.rasi];
    if (s.rasi === 9) {
      const i = days.indexOf(b);
      if (days[i - 1]) events.push(ev('bhogi', L('Bhogi', 'భోగి'), 'major', days[i - 1]));
      events.push(ev('makara-sankranti', L('Makara Sankranti', 'మకర సంక్రాంతి'), 'major', b));
      if (days[i + 1]) events.push(ev('kanuma', L('Kanuma', 'కనుమ'), 'major', days[i + 1]));
    } else {
      events.push(ev('sankranti', L(`${rn.en} Sankranti`, `${rn.te} సంక్రమణం`), 'sankranti', b));
    }
  }

  events.sort((a, b) => Date.UTC(a.y, a.m, a.d) - Date.UTC(b.y, b.m, b.d) || (a.kind === 'major' ? -1 : 1));
  yearCache.set(key, events);
  return events;
}

export function festivalsOn(events: FestivalEvent[], y: number, m: number, d: number) {
  return events.filter((e) => e.y === y && e.m === m && e.d === d);
}

// ------------------------------------------------ async + persistent cache
// A full year is ~19 ms in Node but several seconds in a debug Hermes
// build on a mid-range phone, so screens never compute it during render:
// they use useYearFestivals() (see use-panchangam.ts), which reads the
// on-device cache or computes in small chunks after the first paint.

/** Bump when festival rules change so stale cached years are recomputed. */
export const FESTIVAL_RULES_VERSION = 2;

export function peekFestivals(year: number, city: City): FestivalEvent[] | null {
  return yearCache.get(`${city.id}:${year}`) ?? null;
}

export function primeFestivals(year: number, city: City, events: FestivalEvent[]) {
  yearCache.set(`${city.id}:${year}`, events);
}

const yieldToUI = () => new Promise<void>((r) => setTimeout(r, 0));

/** Same result as festivalsForYear, but yields to the UI between months. */
export async function festivalsForYearAsync(year: number, city: City): Promise<FestivalEvent[]> {
  const hit = peekFestivals(year, city);
  if (hit) return hit;
  for (let m = 0; m < 12; m++) {
    const days = new Date(Date.UTC(year, m + 1, 0)).getUTCDate();
    for (let d = 1; d <= days; d++) {
      computeBrief(year, m, d, city);
      if (d % 8 === 0) await yieldToUI();
    }
    await yieldToUI();
  }
  return festivalsForYear(year, city);
}
