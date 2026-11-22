import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useState } from 'react';

import { localize, type Localized } from '@/lib/i18n';
import { getCity, type City } from '@/lib/panchangam/cities';
import { computeBrief, computeDay } from '@/lib/panchangam/engine';
import {
  FESTIVAL_RULES_VERSION,
  festivalsForYearAsync,
  festivalsOn,
  peekFestivals,
  primeFestivals,
  type FestivalEvent,
} from '@/lib/panchangam/festivals';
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

// ------------------------------------------------------ year festivals

const storageKey = (year: number, city: City) => `vedic-vidhi.festivals.v${FESTIVAL_RULES_VERSION}.${city.id}.${year}`;
const inflight = new Map<string, Promise<FestivalEvent[]>>();

/** Festivals for a year: memory → AsyncStorage → computed in the background. */
export function loadYearFestivals(year: number, city: City): Promise<FestivalEvent[]> {
  const mem = peekFestivals(year, city);
  if (mem) return Promise.resolve(mem);
  const key = storageKey(year, city);
  let p = inflight.get(key);
  if (!p) {
    p = (async () => {
      try {
        const raw = await AsyncStorage.getItem(key);
        if (raw) {
          const events = JSON.parse(raw) as FestivalEvent[];
          primeFestivals(year, city, events);
          return events;
        }
      } catch {
        // corrupt/unavailable cache — recompute
      }
      const events = await festivalsForYearAsync(year, city);
      AsyncStorage.setItem(key, JSON.stringify(events)).catch(() => {});
      return events;
    })().finally(() => inflight.delete(key));
    inflight.set(key, p);
  }
  return p;
}

/** null while the year is still being computed. */
export function useYearFestivals(year: number): FestivalEvent[] | null {
  const city = useCity();
  const [state, setState] = useState<{ key: string; events: FestivalEvent[] | null }>(() => ({
    key: `${city.id}:${year}`,
    events: peekFestivals(year, city),
  }));
  const key = `${city.id}:${year}`;
  useEffect(() => {
    let alive = true;
    const mem = peekFestivals(year, city);
    if (mem) {
      setState({ key, events: mem });
      return;
    }
    setState({ key, events: null });
    loadYearFestivals(year, city).then((events) => alive && setState({ key, events }));
    return () => {
      alive = false;
    };
  }, [key, year, city]);
  return state.key === key ? state.events : null;
}

// ---------------------------------------------------------- day / month

/** Full panchangam for one date at the user's city (+ its festivals once loaded). */
export function useDayPanchangam(date: YMD) {
  const city = useCity();
  const year = useYearFestivals(date.y);
  const day = useMemo(() => computeDay(date.y, date.m, date.d, city), [city, date.y, date.m, date.d]);
  const festivals = useMemo(() => (year ? festivalsOn(year, date.y, date.m, date.d) : []), [year, date.y, date.m, date.d]);
  return { city, day, festivals, festivalsLoading: !year };
}

/** Month grid data (weeks of cells) at the user's city. */
export function useMonthPanchangam(y: number, m: number) {
  const city = useCity();
  const year = useYearFestivals(y);
  return useMemo(() => {
    const events = year ?? [];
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
    return { city, weeks, events: events.filter((e) => e.m === m), loading: !year };
  }, [city, y, m, year]);
}

export function useToday(): YMD {
  const city = useCity();
  const t = cityToday(city);
  // stable object identity per calendar day
  return useMemo(() => t, [t.y, t.m, t.d]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Shorthand for localized panchangam vocabulary. */
export function useL() {
  const { languageCode } = usePrefs();
  return (x: Localized) => localize(x, languageCode);
}
