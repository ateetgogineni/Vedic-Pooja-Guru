// Telugu Panchangam: Daily (full panchangam), Monthly (calendar with tithi
// & festivals in each cell) and Festivals (computed for the whole year).
// Every value is computed on-device for the chosen city — see
// @/lib/panchangam/engine.ts.
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CityChip } from '@/components/panchangam/city-picker';
import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { Radius, Spacing } from '@/constants/theme';
import type { Localized } from '@/lib/i18n';
import type { DayPanchangam, Period, Span } from '@/lib/panchangam/engine';
import type { FestivalEvent, FestivalKind } from '@/lib/panchangam/festivals';
import { fmtDuration, fmtPeriod, fmtTime, fmtTimeRel } from '@/lib/panchangam/format';
import {
  AYANA_NAMES,
  GRAHA_NAMES,
  karanaName,
  MASA_NAMES,
  NAKSHATRA_NAMES,
  PAKSHA_NAMES,
  RASI_NAMES,
  RITU_NAMES,
  SAMVATSARA_NAMES,
  tithiName,
  WEEKDAY_NAMES,
  WEEKDAY_SHORT,
  YOGA_NAMES,
} from '@/lib/panchangam/names';
import { addDays, sameYMD, useCity, useDayPanchangam, useL, useMonthPanchangam, useToday, useYearFestivals, type YMD } from '@/lib/panchangam/use-panchangam';
import { usePrefs } from '@/lib/prefs-context';
import { useAppTheme } from '@/lib/theme-context';
import { useAppNavigation, useAppRoute } from '@/navigation/hooks';

type View3 = 'day' | 'month' | 'festivals';

const T = {
  title: { en: 'Panchangam', te: 'పంచాంగం' },
  day: { en: 'Daily', te: 'దిన' },
  month: { en: 'Monthly', te: 'మాస' },
  festivals: { en: 'Festivals', te: 'పండుగలు' },
  today: { en: 'Today', te: 'ఈరోజు' },
  panchanga: { en: 'Pancha-anga', te: 'పంచాంగం' },
  tithi: { en: 'Tithi', te: 'తిథి' },
  nakshatra: { en: 'Nakshatra', te: 'నక్షత్రం' },
  yoga: { en: 'Yoga', te: 'యోగం' },
  karana: { en: 'Karana', te: 'కరణం' },
  vaara: { en: 'Vaaram', te: 'వారం' },
  until: { en: 'until', te: 'వరకు' },
  then: { en: 'then', te: 'తరువాత' },
  sunMoon: { en: 'Sun & Moon', te: 'సూర్య చంద్రులు' },
  sunrise: { en: 'Sunrise', te: 'సూర్యోదయం' },
  sunset: { en: 'Sunset', te: 'సూర్యాస్తమయం' },
  moonrise: { en: 'Moonrise', te: 'చంద్రోదయం' },
  moonset: { en: 'Moonset', te: 'చంద్రాస్తమయం' },
  dayLen: { en: 'Day length', te: 'దినప్రమాణం' },
  sunRasi: { en: 'Sun sign', te: 'సూర్య రాశి' },
  moonRasi: { en: 'Moon sign', te: 'చంద్ర రాశి' },
  good: { en: 'Auspicious times', te: 'శుభ సమయాలు' },
  bad: { en: 'Inauspicious times', te: 'అశుభ సమయాలు' },
  brahma: { en: 'Brahma Muhurtam', te: 'బ్రహ్మ ముహూర్తం' },
  abhijit: { en: 'Abhijit Muhurtam', te: 'అభిజిత్ ముహూర్తం' },
  amrita: { en: 'Amrita Kalam', te: 'అమృత కాలం' },
  rahu: { en: 'Rahu Kalam', te: 'రాహు కాలం' },
  yama: { en: 'Yamagandam', te: 'యమగండం' },
  gulika: { en: 'Gulika Kalam', te: 'గుళిక కాలం' },
  dur: { en: 'Durmuhurtam', te: 'దుర్ముహూర్తం' },
  varjyam: { en: 'Varjyam', te: 'వర్జ్యం' },
  hora: { en: 'Hora Chakram', te: 'హోరా చక్రం' },
  dayHora: { en: 'Day', te: 'పగలు' },
  nightHora: { en: 'Night', te: 'రాత్రి' },
  festivalsToday: { en: 'Festivals & vratas', te: 'పండుగలు & వ్రతాలు' },
  openGuide: { en: 'Open pooja guide', te: 'పూజా విధానం చూడండి' },
  none: { en: 'None today', te: 'ఈరోజు లేదు' },
  share: { en: 'Share', te: 'షేర్' },
  monthEvents: { en: 'This month', te: 'ఈ నెల' },
  computed: {
    en: 'Computed on-device for your location (Drik ganita, Lahiri ayanamsa). Festival days follow common Telugu conventions — confirm family-specific observances with your purohit.',
    te: 'మీ ప్రాంతానికి పరికరంలోనే లెక్కించబడింది (దృక్ గణితం, లాహిరి అయనాంశ). పండుగ తేదీలు సాధారణ తెలుగు సంప్రదాయం ప్రకారం — కుటుంబ ఆచారాలను మీ పురోహితులతో నిర్ధారించుకోండి.',
  },
  samvatsaram: { en: 'Samvatsaram', te: 'నామ సంవత్సరం' },
  masam: { en: 'Masam', te: 'మాసం' },
  adhika: { en: 'Adhika', te: 'అధిక' },
  noEvent: { en: 'None today', te: 'ఈరోజు లేదు' },
  calculating: { en: 'Calculating festivals for your location…', te: 'మీ ప్రాంతానికి పండుగలు లెక్కిస్తోంది…' },
} satisfies Record<string, Localized>;

const MONTHS: Localized[] = [
  { en: 'January', te: 'జనవరి' }, { en: 'February', te: 'ఫిబ్రవరి' }, { en: 'March', te: 'మార్చి' },
  { en: 'April', te: 'ఏప్రిల్' }, { en: 'May', te: 'మే' }, { en: 'June', te: 'జూన్' },
  { en: 'July', te: 'జూలై' }, { en: 'August', te: 'ఆగస్టు' }, { en: 'September', te: 'సెప్టెంబర్' },
  { en: 'October', te: 'అక్టోబర్' }, { en: 'November', te: 'నవంబర్' }, { en: 'December', te: 'డిసెంబర్' },
];

export function PanchangamScreen() {
  const { colors } = useAppTheme();
  const l = useL();
  const route = useAppRoute<'Panchangam'>();
  const today = useToday();
  const [view, setView] = useState<View3>('day');
  const [date, setDate] = useState<YMD>(today);

  // Deep links from Home / Festivals: { date: 'yyyy-mm-dd', view }
  useEffect(() => {
    const p = route.params;
    if (p?.date) {
      const [y, m, d] = p.date.split('-').map(Number);
      setDate({ y, m: m - 1, d });
    }
    if (p?.view) setView(p.view);
  }, [route.params]);

  const openDay = (d: YMD) => {
    setDate(d);
    setView('day');
  };

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.surfaceContainer }]}>
        <AppText variant="headlineMd" color="primary">
          {l(T.title)}
        </AppText>
        <CityChip />
      </View>
      <View style={[styles.segment, { backgroundColor: colors.surfaceContainer }]}>
        {(['day', 'month', 'festivals'] as View3[]).map((v) => (
          <Pressable
            key={v}
            onPress={() => setView(v)}
            style={[styles.segBtn, view === v && { backgroundColor: colors.primaryContainer }]}
            accessibilityRole="tab"
            accessibilityState={{ selected: view === v }}
          >
            <AppText variant="labelSm" style={{ color: view === v ? colors.onPrimary : colors.onSurfaceVariant, fontSize: 13 }}>
              {l(T[v])}
            </AppText>
          </Pressable>
        ))}
      </View>
      {view === 'day' ? <DayView date={date} setDate={setDate} today={today} /> : null}
      {view === 'month' ? <MonthView date={date} today={today} onPick={openDay} /> : null}
      {view === 'festivals' ? <FestivalsView year={date.y} onPick={openDay} /> : null}
    </SafeAreaView>
  );
}

// ------------------------------------------------------------------ Day

function DayView({ date, setDate, today }: { date: YMD; setDate: (d: YMD) => void; today: YMD }) {
  const { colors } = useAppTheme();
  const l = useL();
  const { languageCode } = usePrefs();
  const navigation = useAppNavigation();
  const { city, day: p, festivals } = useDayPanchangam(date);
  const [showHora, setShowHora] = useState(false);
  const tm = (x: Date | null) => (x ? fmtTimeRel(x, city, date, languageCode) : '—');
  // rise/set: rounded minute; null = the Moon doesn't rise/set this panchangam day
  const rs = (x: Date | null) => (x ? fmtTimeRel(x, city, date, languageCode, true) : l(T.noEvent));
  const pr = (x: Period) => `${tm(x.start)} – ${tm(x.end)}`;

  const spans = (list: Span[], name: (i: number) => Localized) =>
    list.map((s, i) => (i === list.length - 1 && s.end.getTime() > p.nextSunrise.getTime() ? `${l(name(s.index))}` : `${l(name(s.index))} ${l(T.until)} ${tm(s.end)}`)).join('\n');

  const share = () => {
    const text = [
      `${dateLabel(date, l)} — ${city.name}`,
      `${l(T.tithi)}: ${spans(p.tithis, tithiName).replace(/\n/g, ', ')}`,
      `${l(T.nakshatra)}: ${spans(p.nakshatras, (i) => NAKSHATRA_NAMES[i]).replace(/\n/g, ', ')}`,
      `${l(T.rahu)}: ${pr(p.rahu)}`,
      `${l(T.yama)}: ${pr(p.yama)}`,
      `${l(T.dur)}: ${p.durmuhurtam.map(pr).join(', ')}`,
      `${l(T.varjyam)}: ${p.varjyam.map(pr).join(', ') || '—'}`,
      '— Vedic Pooja Guru',
    ].join('\n');
    Share.share({ message: text });
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.dateNav}>
        <Pressable onPress={() => setDate(addDays(date, -1))} hitSlop={10} style={styles.navBtn} accessibilityLabel="Previous day">
          <Icon name="chevron-left" color={colors.primary} size={30} />
        </Pressable>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <AppText variant="headlineMd" center>
            {date.d} {l(MONTHS[date.m])} {date.y}
          </AppText>
          <AppText variant="bodyMd" color="onSurfaceVariant">
            {l(WEEKDAY_NAMES[p.weekday])}
          </AppText>
        </View>
        <Pressable onPress={() => setDate(addDays(date, 1))} hitSlop={10} style={styles.navBtn} accessibilityLabel="Next day">
          <Icon name="chevron-right" color={colors.primary} size={30} />
        </Pressable>
      </View>
      <View style={styles.rowCenter}>
        {!sameYMD(date, today) ? (
          <Pressable onPress={() => setDate(today)} style={[styles.pill, { borderColor: colors.primaryContainer }]}>
            <AppText variant="labelSm" color="primary">
              {l(T.today)}
            </AppText>
          </Pressable>
        ) : null}
        <Pressable onPress={share} style={[styles.pill, { borderColor: colors.outlineVariant }]}>
          <Icon name="share" color={colors.primary} size={14} />
          <AppText variant="labelSm" color="primary">
            {l(T.share)}
          </AppText>
        </Pressable>
      </View>

      {/* Year / month header — like the top band of a printed Telugu calendar */}
      <View style={[styles.hero, { backgroundColor: colors.softSand, borderColor: colors.surfaceDim }]}>
        <AppText variant="bodyLg" center style={{ fontWeight: '700' }} color="primary">
          {l(SAMVATSARA_NAMES[p.samvatsara])} {l(T.samvatsaram)}
        </AppText>
        <AppText variant="bodyMd" center>
          {l(AYANA_NAMES[p.ayana])} · {l(RITU_NAMES[p.ritu])}
        </AppText>
        <AppText variant="bodyMd" center>
          {p.adhika ? `${l(T.adhika)} ` : ''}
          {l(MASA_NAMES[p.masa])} {l(T.masam)} · {l(PAKSHA_NAMES[p.paksha])}
        </AppText>
      </View>

      {festivals.length ? (
        <Section title={l(T.festivalsToday)} icon="celebration">
          {festivals.map((f) => (
            <View key={f.id} style={styles.festRow}>
              <View style={[styles.kindDot, { backgroundColor: kindColor(f.kind, colors) }]} />
              <AppText variant="bodyLg" style={{ flex: 1, fontWeight: '600' }}>
                {l(f.name)}
              </AppText>
              {f.poojaId ? (
                <Pressable onPress={() => navigation.navigate('PoojaDetail', { id: f.poojaId! })}>
                  <AppText variant="labelSm" color="primary">
                    {l(T.openGuide)} ›
                  </AppText>
                </Pressable>
              ) : null}
            </View>
          ))}
        </Section>
      ) : null}

      <Section title={l(T.panchanga)} icon="auto-stories">
        <KV k={l(T.vaara)} v={l(WEEKDAY_NAMES[p.weekday])} />
        <KV k={l(T.tithi)} v={spans(p.tithis, tithiName)} />
        <KV k={l(T.nakshatra)} v={spans(p.nakshatras, (i) => NAKSHATRA_NAMES[i])} />
        <KV k={l(T.yoga)} v={spans(p.yogas, (i) => YOGA_NAMES[i])} />
        <KV k={l(T.karana)} v={spans(p.karanas, karanaName)} last />
      </Section>

      <Section title={l(T.sunMoon)} icon="wb-sunny">
        <KV k={l(T.sunrise)} v={fmtTime(p.sunrise, city, languageCode, true)} />
        <KV k={l(T.sunset)} v={fmtTime(p.sunset, city, languageCode, true)} />
        <KV k={l(T.dayLen)} v={fmtDuration(p.sunset.getTime() - p.sunrise.getTime())} />
        <KV k={l(T.moonrise)} v={rs(p.moonrise)} />
        <KV k={l(T.moonset)} v={rs(p.moonset)} />
        <KV k={l(T.sunRasi)} v={l(RASI_NAMES[p.sunRasi])} />
        <KV
          k={l(T.moonRasi)}
          v={p.moonRasiChange ? `${l(RASI_NAMES[p.moonRasi])} ${l(T.until)} ${tm(p.moonRasiChange)}\n${l(RASI_NAMES[(p.moonRasi + 1) % 12])}` : l(RASI_NAMES[p.moonRasi])}
          last
        />
      </Section>

      <Section title={l(T.good)} icon="wb-twilight" tone="good">
        <KV k={l(T.brahma)} v={pr(p.brahma)} />
        <KV k={l(T.abhijit)} v={pr(p.abhijit)} />
        <KV k={l(T.amrita)} v={p.amrita.map(pr).join('\n') || '—'} last />
      </Section>

      <Section title={l(T.bad)} icon="block" tone="bad">
        <KV k={l(T.rahu)} v={pr(p.rahu)} />
        <KV k={l(T.yama)} v={pr(p.yama)} />
        <KV k={l(T.gulika)} v={pr(p.gulika)} />
        <KV k={l(T.dur)} v={p.durmuhurtam.map(pr).join('\n')} />
        <KV k={l(T.varjyam)} v={p.varjyam.map(pr).join('\n') || '—'} last />
      </Section>

      <Pressable onPress={() => setShowHora((s) => !s)}>
        <Section title={l(T.hora)} icon="schedule" right={<Icon name={showHora ? 'expand-less' : 'expand-more'} color={colors.onSurfaceVariant} size={22} />}>
          {showHora ? <HoraTable p={p} /> : null}
        </Section>
      </Pressable>

      <AppText variant="labelSm" color="onSurfaceVariant" center>
        {l(T.computed)}
      </AppText>
    </ScrollView>
  );
}

function HoraTable({ p }: { p: DayPanchangam }) {
  const l = useL();
  const city = useCity();
  const { languageCode } = usePrefs();
  const { colors } = useAppTheme();
  return (
    <View>
      {p.horas.map((h, i) => (
        <View key={i} style={[styles.horaRow, i === 12 && { borderTopWidth: 1, borderTopColor: colors.outlineVariant, marginTop: 6, paddingTop: 6 }]}>
          <AppText variant="labelSm" color="onSurfaceVariant" style={{ width: 52 }}>
            {i === 0 ? l(T.dayHora) : i === 12 ? l(T.nightHora) : ''}
          </AppText>
          <AppText variant="bodyMd" style={{ width: 70, fontWeight: '600' }}>
            {l(GRAHA_NAMES[h.lord])}
          </AppText>
          <AppText variant="bodyMd" color="onSurfaceVariant">
            {fmtPeriod(h, city, languageCode)}
          </AppText>
        </View>
      ))}
    </View>
  );
}

// ---------------------------------------------------------------- Month

function MonthView({ date, today, onPick }: { date: YMD; today: YMD; onPick: (d: YMD) => void }) {
  const { colors } = useAppTheme();
  const l = useL();
  const [ym, setYm] = useState({ y: date.y, m: date.m });
  const { weeks, events } = useMonthPanchangam(ym.y, ym.m);
  const shift = (n: number) => {
    const t = new Date(Date.UTC(ym.y, ym.m + n, 1));
    setYm({ y: t.getUTCFullYear(), m: t.getUTCMonth() });
  };
  // Lunar months spanning this Gregorian month, e.g. "Karthika – Margashira"
  const masas = useMemo(() => {
    const set: number[] = [];
    weeks.flat().forEach((c) => c && !set.includes(c.brief.masa) && set.push(c.brief.masa));
    return set.map((i) => l(MASA_NAMES[i])).join(' – ');
  }, [weeks, l]);
  const major = events.filter((e) => e.kind === 'major' || e.kind === 'ekadashi' || e.kind === 'purnima' || e.kind === 'amavasya');

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.dateNav}>
        <Pressable onPress={() => shift(-1)} hitSlop={10} style={styles.navBtn} accessibilityLabel="Previous month">
          <Icon name="chevron-left" color={colors.primary} size={30} />
        </Pressable>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <AppText variant="headlineMd">
            {l(MONTHS[ym.m])} {ym.y}
          </AppText>
          <AppText variant="labelSm" color="primary">
            {masas}
          </AppText>
        </View>
        <Pressable onPress={() => shift(1)} hitSlop={10} style={styles.navBtn} accessibilityLabel="Next month">
          <Icon name="chevron-right" color={colors.primary} size={30} />
        </Pressable>
      </View>

      <View style={[styles.grid, { borderColor: colors.outlineVariant, backgroundColor: colors.surface }]}>
        <View style={styles.week}>
          {WEEKDAY_SHORT.map((w, i) => (
            <View key={i} style={[styles.headCell, { backgroundColor: i === 0 ? colors.secondary : colors.primaryContainer }]}>
              <AppText variant="labelSm" style={{ color: colors.onPrimary }}>
                {l(w)}
              </AppText>
            </View>
          ))}
        </View>
        {weeks.map((week, wi) => (
          <View key={wi} style={styles.week}>
            {week.map((c, di) => {
              if (!c) return <View key={di} style={[styles.cell, { borderColor: colors.surfaceContainerHigh }]} />;
              const isToday = sameYMD(c, today);
              const isSel = sameYMD(c, date);
              const fest = pickCellFestival(c.festivals);
              const moon = c.brief.tithi === 14 ? '●' : c.brief.tithi === 29 ? '○' : '';
              return (
                <Pressable
                  key={di}
                  onPress={() => onPick(c)}
                  style={[
                    styles.cell,
                    { borderColor: colors.surfaceContainerHigh },
                    fest?.kind === 'major' && { backgroundColor: colors.surfaceContainerLow },
                    isSel && { borderColor: colors.primaryContainer, borderWidth: 2 },
                    isToday && { backgroundColor: colors.primaryContainer },
                  ]}
                  accessibilityLabel={`${c.d} ${l(MONTHS[c.m])}, ${l(tithiName(c.brief.tithi))}${fest ? `, ${l(fest.name)}` : ''}`}
                >
                  <View style={styles.cellTop}>
                    <AppText
                      variant="bodyLg"
                      style={{ fontWeight: '700', color: isToday ? colors.onPrimary : di === 0 ? colors.secondary : colors.onSurface }}
                    >
                      {c.d}
                    </AppText>
                    <AppText style={{ fontSize: 10, color: isToday ? colors.onPrimary : colors.onSurface }}>{moon}</AppText>
                  </View>
                  <AppText numberOfLines={1} style={[styles.cellTithi, { color: isToday ? colors.onPrimary : colors.primary }]}>
                    {l(tithiName(c.brief.tithi))}
                  </AppText>
                  <AppText numberOfLines={1} style={[styles.cellNak, { color: isToday ? colors.onPrimary : colors.onSurfaceVariant }]}>
                    {l(NAKSHATRA_NAMES[c.brief.nakshatra])}
                  </AppText>
                  {fest ? (
                    <AppText numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.75} textBreakStrategy="simple" style={[styles.cellFest, { color: isToday ? colors.onPrimary : kindColor(fest.kind, colors) }]}>
                      {l(fest.name)}
                    </AppText>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <Section title={l(T.monthEvents)} icon="event">
        {major.map((e) => (
          <EventRow key={e.id} e={e} onPress={() => onPick(e)} />
        ))}
      </Section>
    </ScrollView>
  );
}

// ------------------------------------------------------------ Festivals

const FILTERS: { id: 'all' | FestivalKind; label: Localized }[] = [
  { id: 'all', label: { en: 'All', te: 'అన్నీ' } },
  { id: 'major', label: { en: 'Festivals', te: 'పండుగలు' } },
  { id: 'ekadashi', label: { en: 'Ekadashi', te: 'ఏకాదశి' } },
  { id: 'purnima', label: { en: 'Purnima', te: 'పౌర్ణమి' } },
  { id: 'amavasya', label: { en: 'Amavasya', te: 'అమావాస్య' } },
  { id: 'chaturthi', label: { en: 'Sankashti', te: 'సంకష్టి' } },
  { id: 'pradosham', label: { en: 'Pradosham', te: 'ప్రదోషం' } },
  { id: 'shivaratri', label: { en: 'Shivaratri', te: 'శివరాత్రి' } },
  { id: 'sankranti', label: { en: 'Sankranti', te: 'సంక్రమణం' } },
];

function FestivalsView({ year: initialYear, onPick }: { year: number; onPick: (d: YMD) => void }) {
  const { colors } = useAppTheme();
  const l = useL();
  const [year, setYear] = useState(initialYear);
  const [filter, setFilter] = useState<'all' | FestivalKind>('major');
  const loaded = useYearFestivals(year);
  const events = useMemo(() => loaded ?? [], [loaded]);
  const list = filter === 'all' ? events : events.filter((e) => e.kind === filter);
  const byMonth = useMemo(() => {
    const g: FestivalEvent[][] = Array.from({ length: 12 }, () => []);
    list.forEach((e) => g[e.m].push(e));
    return g;
  }, [list]);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.dateNav}>
        <Pressable onPress={() => setYear(year - 1)} hitSlop={10} style={styles.navBtn} accessibilityLabel="Previous year">
          <Icon name="chevron-left" color={colors.primary} size={30} />
        </Pressable>
        <AppText variant="headlineMd" style={{ flex: 1 }} center>
          {year}
        </AppText>
        <Pressable onPress={() => setYear(year + 1)} hitSlop={10} style={styles.navBtn} accessibilityLabel="Next year">
          <Icon name="chevron-right" color={colors.primary} size={30} />
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {FILTERS.map((f) => (
          <Pressable
            key={f.id}
            onPress={() => setFilter(f.id)}
            style={[styles.filter, { borderColor: colors.outlineVariant }, filter === f.id && { backgroundColor: colors.primaryContainer, borderColor: colors.primaryContainer }]}
          >
            <AppText variant="labelSm" style={{ color: filter === f.id ? colors.onPrimary : colors.onSurface }}>
              {l(f.label)}
            </AppText>
          </Pressable>
        ))}
      </ScrollView>
      {!loaded ? (
        <AppText variant="bodyMd" color="onSurfaceVariant" center>
          {l(T.calculating)}
        </AppText>
      ) : null}
      {byMonth.map((evs, m) =>
        evs.length ? (
          <Section key={m} title={l(MONTHS[m])} icon="event">
            {evs.map((e) => (
              <EventRow key={e.id} e={e} onPress={() => onPick(e)} />
            ))}
          </Section>
        ) : null,
      )}
      <AppText variant="labelSm" color="onSurfaceVariant" center>
        {l(T.computed)}
      </AppText>
    </ScrollView>
  );
}

// --------------------------------------------------------------- pieces

function EventRow({ e, onPress }: { e: FestivalEvent; onPress: () => void }) {
  const { colors } = useAppTheme();
  const l = useL();
  const wd = new Date(Date.UTC(e.y, e.m, e.d)).getUTCDay();
  return (
    <Pressable onPress={onPress} style={styles.eventRow}>
      <View style={[styles.dateBox, { backgroundColor: colors.surfaceContainer }]}>
        <AppText variant="bodyLg" style={{ fontWeight: '700' }}>
          {e.d}
        </AppText>
        <AppText style={{ fontSize: 10, color: colors.onSurfaceVariant }}>{l(WEEKDAY_SHORT[wd])}</AppText>
      </View>
      <View style={[styles.kindDot, { backgroundColor: kindColor(e.kind, colors) }]} />
      <AppText variant="bodyMd" style={{ flex: 1 }}>
        {l(e.name)}
      </AppText>
      <Icon name="chevron-right" color={colors.onSurfaceVariant} size={20} />
    </Pressable>
  );
}

function Section({
  title,
  icon,
  tone,
  right,
  children,
}: {
  title: string;
  icon: string;
  tone?: 'good' | 'bad';
  right?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  const accent = tone === 'good' ? colors.sacredGreen : tone === 'bad' ? colors.error : colors.primary;
  return (
    <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.surfaceContainerHigh, borderLeftColor: accent }]}>
      <View style={styles.sectionHead}>
        <Icon name={icon} color={accent} size={20} />
        <AppText variant="bodyLg" style={{ fontWeight: '700', flex: 1, color: accent }}>
          {title}
        </AppText>
        {right}
      </View>
      {children}
    </View>
  );
}

function KV({ k, v, last }: { k: string; v: string; last?: boolean }) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.kv, !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.surfaceContainerHigh }]}>
      <AppText variant="bodyMd" color="onSurfaceVariant" style={{ width: 120 }}>
        {k}
      </AppText>
      <AppText variant="bodyMd" style={{ flex: 1, fontWeight: '600', textAlign: 'right' }}>
        {v}
      </AppText>
    </View>
  );
}

function kindColor(kind: FestivalKind, colors: ReturnType<typeof useAppTheme>['colors']) {
  switch (kind) {
    case 'major':
      return colors.secondary;
    case 'ekadashi':
      return colors.sacredGreen;
    case 'purnima':
    case 'amavasya':
      return colors.tertiary;
    default:
      return colors.primary;
  }
}

// One name fits in a calendar cell: headline festivals first, then any
// other major day, then vratas (ekadashi, pradosham…).
const HEADLINE = ['deepavali', 'vinayaka-chavithi', 'ugadi', 'makara-sankranti', 'vijayadashami', 'maha-shivaratri', 'sri-rama-navami', 'krishnashtami'];
function pickCellFestival(list: FestivalEvent[]) {
  return (
    list.find((f) => HEADLINE.some((h) => f.id.startsWith(`${h}-`))) ?? list.find((f) => f.kind === 'major') ?? list[0]
  );
}

function dateLabel(d: YMD, l: (x: Localized) => string) {
  return `${d.d} ${l(MONTHS[d.m])} ${d.y}`;
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.marginMobile,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  segment: { flexDirection: 'row', margin: Spacing.marginMobile, marginBottom: 0, borderRadius: Radius.full, padding: 4 },
  segBtn: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: Radius.full },
  content: { padding: Spacing.marginMobile, gap: Spacing.gutter, paddingBottom: 56 },
  dateNav: { flexDirection: 'row', alignItems: 'center' },
  navBtn: { padding: 4 },
  rowCenter: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderRadius: Radius.full, paddingHorizontal: 12, paddingVertical: 6 },
  hero: { borderRadius: Radius.xl, borderWidth: 1, padding: Spacing.gutter, gap: 4 },
  section: { borderRadius: Radius.lg, borderWidth: 1, borderLeftWidth: 4, padding: Spacing.gutter, gap: 4 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  kv: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 8, gap: 8 },
  festRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  kindDot: { width: 8, height: 8, borderRadius: 4 },
  horaRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 3 },
  grid: { borderWidth: 1, borderRadius: Radius.lg, overflow: 'hidden' },
  week: { flexDirection: 'row' },
  headCell: { flex: 1, alignItems: 'center', paddingVertical: 6 },
  cell: { flex: 1, minHeight: 78, borderWidth: StyleSheet.hairlineWidth, padding: 3 },
  cellTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cellTithi: { fontSize: 10, lineHeight: 13, fontWeight: '600' },
  cellNak: { fontSize: 9, lineHeight: 12 },
  cellFest: { fontSize: 9, lineHeight: 11, fontWeight: '700', marginTop: 1 },
  eventRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  dateBox: { width: 44, alignItems: 'center', borderRadius: Radius.md, paddingVertical: 4 },
  filter: { borderWidth: 1, borderRadius: Radius.full, paddingHorizontal: 14, paddingVertical: 7 },
});
