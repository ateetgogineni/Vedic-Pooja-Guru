import { useMemo } from 'react';

import { localize, type Localized } from '@/lib/i18n';
import { getCity } from '@/lib/panchangam/cities';
import { computeBrief, computeDay } from '@/lib/panchangam/engine';
import { festivalsForYear, festivalsOn } from '@/lib/panchangam/festivals';
import { cityToday } from '@/lib/panchangam/format';
import { usePrefs } from '@/lib/prefs-context';

export type YMD = { y: number; m: number; d: number };

export function addDays(date: YMD, n: number): YMD {
  const t = new Date(Date.UTC(date.y, date.m, date.d + n));
  return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate() };
}

export function sameYMD(a: YMD, b: YMD) {
  return a.y === b.y && a.m === b.m && a.d === b.d;
}

export function useCity() {
  const { cityId } = usePrefs();
  return useMemo(() => getCity(cityId), [cityId]);
}

/** Full panchangam + festivals for one date at the user's city. */
export function useDayPanchangam(date: YMD) {
  const city = useCity();
  return useMemo(() => {
    const day = computeDay(date.y, date.m, date.d, city);
    const festivals = festivalsOn(festivalsForYear(date.y, city), date.y, date.m, date.d);
    return { city, day, festivals };
  }, [city, date.y, date.m, date.d]);
}

/** Month grid data (weeks of cells) at the user's city. */
export function useMonthPanchangam(y: number, m: number) {
  const city = useCity();
  return useMemo(() => {
    const events = festivalsForYear(y, city);
    const first = new Date(Date.UTC(y, m, 1)).getUTCDay();
    const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const cells = Array.from({ length: days }, (_, i) => {
      const d = i + 1;
      return { y, m, d, brief: computeBrief(y, m, d, city), festivals: festivalsOn(events, y, m, d) };
    });
    const padded: (typeof cells[number] | null)[] = [...Array(first).fill(null), ...cells];
    while (padded.length % 7) padded.push(null);
    const weeks = [];
    for (let i = 0; i < padded.length; i += 7) weeks.push(padded.slice(i, i + 7));
    return { city, weeks, events: events.filter((e) => e.m === m) };
  }, [city, y, m]);
}

export function useToday(): YMD {
  const city = useCity();
  return cityToday(city);
}

/** Shorthand for localized panchangam vocabulary. */
export function useL() {
  const { languageCode } = usePrefs();
  return (x: Localized) => localize(x, languageCode);
}
