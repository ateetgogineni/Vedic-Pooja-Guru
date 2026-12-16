// Pooja book reader. Two ways to follow a pooja:
//  • Read — the soft copy of the book, with adjustable text size and script.
//  • Pujari mode — the app reads every block aloud in order (like a priest
//    at home), highlights and scrolls to it, and can pause after each
//    mantra so you can repeat it.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { FontFamilies, Radius, Spacing } from '@/constants/theme';
import { blocksFor, fillSankalpa, getBook, type BookBlock } from '@/data/books';
import { getPoojaById } from '@/data/poojas';
import { useDayPanchangam, useL, useToday } from '@/lib/panchangam/use-panchangam';
import { usePrefs, TRADITIONS } from '@/lib/prefs-context';
import { useAppTheme } from '@/lib/theme-context';
import * as tts from '@/lib/tts';
import { useAppNavigation, useAppRoute } from '@/navigation/hooks';

const T = {
  read: { en: 'Read', te: 'చదవండి' },
  listen: { en: 'Pujari mode', te: 'పురోహిత విధానం' },
  repeat: { en: 'Pause for me to repeat', te: 'నేను పలకడానికి ఆగండి' },
  speed: { en: 'Speed', te: 'వేగం' },
  draft: { en: 'Draft content', te: 'ముసాయిదా' },
  tradition: { en: 'Tradition', te: 'సంప్రదాయం' },
  sankalpaFilled: { en: 'Filled with today’s panchangam', te: 'ఈరోజు పంచాంగంతో నింపబడింది' },
  noBook: { en: 'The book for this pooja is being prepared.', te: 'ఈ పూజ పుస్తకం సిద్ధమవుతోంది.' },
  ask: { en: 'Ask a doubt', te: 'సందేహం అడగండి' },
  noVoiceTitle: { en: 'Telugu voice not installed', te: 'తెలుగు స్వరం ఇన్‌స్టాల్ కాలేదు' },
  noVoiceBody: {
    en: 'Your phone needs the Telugu voice data (Google Speech Services) to read aloud in Telugu. Install it once — it then works offline.',
    te: 'తెలుగులో వినిపించడానికి మీ ఫోన్‌లో తెలుగు వాయిస్ డేటా (Google Speech Services) అవసరం. ఒకసారి ఇన్‌స్టాల్ చేస్తే ఆఫ్‌లైన్‌లో కూడా పనిచేస్తుంది.',
  },
  install: { en: 'Install voice', te: 'వాయిస్ ఇన్‌స్టాల్' },
  english: { en: 'Listen in English', te: 'ఇంగ్లీష్‌లో వినండి' },
  cancel: { en: 'Cancel', te: 'రద్దు' },
};

const SPEEDS = [0.38, 0.45, 0.52];
const SPEED_LABEL = ['0.8×', '1×', '1.2×'];

export function BookReaderScreen() {
  const { colors } = useAppTheme();
  const l = useL();
  const navigation = useAppNavigation();
  const { id, mode } = useAppRoute<'Reader'>().params;
  const { languageCode, traditionId } = usePrefs();
  const book = getBook(id);
  const pooja = getPoojaById(id);
  const today = useToday();
  const { day } = useDayPanchangam(today);

  const [lang, setLang] = useState(languageCode === 'te' ? 'te' : 'en');
  const [size, setSize] = useState(1);
  const [listen, setListen] = useState(mode === 'listen');
  const [playing, setPlaying] = useState(false);
  const [index, setIndex] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [repeatPause, setRepeatPause] = useState(true);

  const blocks = useMemo(() => (book ? blocksFor(book, traditionId) : []), [book, traditionId]);
  const textOf = (b: BookBlock) => {
    const raw = lang === 'te' ? b.text.te ?? b.text.en : b.text.en;
    return b.sankalpa ? fillSankalpa(raw, lang, day) : raw;
  };

  // --- auto-scroll to the block being read
  const scroll = useRef<ScrollView>(null);
  const ys = useRef<number[]>([]);
  useEffect(() => {
    if (listen) scroll.current?.scrollTo({ y: Math.max(0, (ys.current[index] ?? 0) - 120), animated: true });
  }, [index, listen]);

  // --- speech loop
  const stateRef = useRef({ playing, index, repeatPause, blocks });
  stateRef.current = { playing, index, repeatPause, blocks };
  const pauseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const off = tts.onFinish(() => {
      const s = stateRef.current;
      if (!s.playing) return;
      const cur = s.blocks[s.index];
      const next = s.index + 1;
      if (next >= s.blocks.length) {
        setPlaying(false);
        return;
      }
      // Give the devotee time to repeat a mantra, like a purohit would.
      const wait = cur?.kind === 'mantra' && s.repeatPause ? Math.min(9000, 1200 + textOf(cur).length * 55) : 500;
      pauseTimer.current = setTimeout(() => setIndex(next), wait);
    });
    return () => {
      off();
      if (pauseTimer.current) clearTimeout(pauseTimer.current);
      tts.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  useEffect(() => {
    tts.setRate(SPEEDS[speed]);
  }, [speed]);

  useEffect(() => {
    if (!playing || !blocks[index]) return;
    tts.speak(textOf(blocks[index]), lang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, index, lang]);

  const togglePlay = async () => {
    if (playing) {
      if (pauseTimer.current) clearTimeout(pauseTimer.current);
      tts.stop();
      setPlaying(false);
      return;
    }
    if (lang !== 'en' && !(await tts.hasVoice(lang))) {
      Alert.alert(l(T.noVoiceTitle), l(T.noVoiceBody), [
        { text: l(T.cancel), style: 'cancel' },
        {
          text: l(T.english),
          onPress: () => {
            setLang('en');
            setPlaying(true);
          },
        },
        { text: l(T.install), onPress: () => tts.requestVoiceInstall() },
      ]);
      return;
    }
    setPlaying(true);
  };
  const jump = (i: number) => {
    if (pauseTimer.current) clearTimeout(pauseTimer.current);
    tts.stop();
    setIndex(Math.max(0, Math.min(blocks.length - 1, i)));
  };

  if (!book || !pooja) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <AppText variant="bodyLg" center>
          {l(T.noBook)}
        </AppText>
      </SafeAreaView>
    );
  }

  const trad = TRADITIONS.find((x) => x.id === traditionId);
  const fs = (n: number) => n * [0.85, 1, 1.2, 1.4][size];

  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.top, { backgroundColor: colors.surface, borderBottomColor: colors.surfaceContainer }]}>
        <Pressable
          onPress={() => {
            tts.stop();
            navigation.goBack();
          }}
          hitSlop={8}
        >
          <Icon name="arrow-back" color={colors.primary} size={24} />
        </Pressable>
        <AppText variant="bodyLg" style={{ flex: 1, fontWeight: '700' }} numberOfLines={1}>
          {l(book.title)}
        </AppText>
        <Pressable onPress={() => setSize((s) => Math.max(0, s - 1))} hitSlop={6} style={styles.iconBtn}>
          <AppText style={{ fontSize: 13, fontWeight: '700', color: colors.primary }}>A-</AppText>
        </Pressable>
        <Pressable onPress={() => setSize((s) => Math.min(3, s + 1))} hitSlop={6} style={styles.iconBtn}>
          <AppText style={{ fontSize: 17, fontWeight: '700', color: colors.primary }}>A+</AppText>
        </Pressable>
        <Pressable onPress={() => {
            // switching script mid-recitation: stop, let the user press play again
            tts.stop();
            setPlaying(false);
            setLang((x) => (x === 'te' ? 'en' : 'te'));
          }} style={[styles.langBtn, { borderColor: colors.primaryContainer }]}>
          <AppText variant="labelSm" color="primary">
            {lang === 'te' ? 'ABC' : 'అ'}
          </AppText>
        </Pressable>
      </View>

      <View style={[styles.segment, { backgroundColor: colors.surfaceContainer }]}>
        {[false, true].map((v) => (
          <Pressable
            key={String(v)}
            onPress={() => {
              setListen(v);
              if (!v) {
                tts.stop();
                setPlaying(false);
              }
            }}
            style={[styles.segBtn, listen === v && { backgroundColor: colors.primaryContainer }]}
          >
            <Icon name={v ? 'record-voice-over' : 'menu-book'} size={16} color={listen === v ? colors.onPrimary : colors.onSurfaceVariant} />
            <AppText variant="labelSm" style={{ color: listen === v ? colors.onPrimary : colors.onSurfaceVariant }}>
              {l(v ? T.listen : T.read)}
            </AppText>
          </Pressable>
        ))}
      </View>

      <ScrollView ref={scroll} contentContainerStyle={styles.content}>
        <View style={styles.metaRow}>
          <View style={[styles.tag, { backgroundColor: colors.softSand }]}>
            <AppText variant="labelSm" color="onSurfaceVariant">
              {l(T.tradition)}: {trad ? l(trad.label) : traditionId}
            </AppText>
          </View>
          <View style={[styles.tag, { backgroundColor: colors.errorContainer }]}>
            <AppText variant="labelSm" style={{ color: colors.onErrorContainer }}>
              {l(T.draft)}
            </AppText>
          </View>
        </View>
        <AppText variant="labelSm" color="onSurfaceVariant">
          {l(book.source)}
        </AppText>

        {blocks.map((b, i) => {
          const active = listen && i === index;
          const txt = textOf(b);
          return (
            <Pressable
              key={i}
              onLayout={(e) => (ys.current[i] = e.nativeEvent.layout.y)}
              onPress={() => listen && jump(i)}
              style={[
                styles.block,
                b.kind === 'mantra' && { borderLeftWidth: 3, borderLeftColor: colors.primaryContainer, backgroundColor: colors.surfaceContainerLow },
                b.kind === 'note' && { backgroundColor: colors.softSand, borderRadius: Radius.md },
                b.kind === 'katha' && { backgroundColor: colors.surfaceContainer, borderRadius: Radius.md },
                active && { backgroundColor: colors.primaryContainer + '33', borderColor: colors.primaryContainer, borderWidth: 1.5, borderRadius: Radius.md },
              ]}
            >
              {b.kind === 'chapter' ? (
                <AppText variant="headlineMd" color="primary" style={{ fontSize: fs(22), lineHeight: fs(30), marginTop: 10 }}>
                  {txt}
                </AppText>
              ) : b.kind === 'mantra' ? (
                <>
                  <AppText style={{ fontFamily: FontFamilies.serif, fontSize: fs(19), lineHeight: fs(32), color: colors.onSurface, fontWeight: '500' }}>{txt}</AppText>
                  {b.sankalpa ? (
                    <AppText variant="labelSm" color="sacredGreen" style={{ marginTop: 4 }}>
                      ✓ {l(T.sankalpaFilled)}
                    </AppText>
                  ) : null}
                </>
              ) : (
                <AppText
                  style={{
                    fontSize: fs(16),
                    lineHeight: fs(25),
                    color: b.kind === 'note' ? colors.onSurfaceVariant : colors.onSurface,
                    fontStyle: b.kind === 'katha' ? 'italic' : 'normal',
                  }}
                >
                  {txt}
                </AppText>
              )}
            </Pressable>
          );
        })}
        <Pressable onPress={() => navigation.navigate('Chat', { id })} style={[styles.ask, { borderColor: colors.primaryContainer }]}>
          <Icon name="auto-awesome" color={colors.primary} size={18} />
          <AppText variant="bodyMd" color="primary" style={{ fontWeight: '600' }}>
            {l(T.ask)}
          </AppText>
        </Pressable>
      </ScrollView>

      {listen ? (
        <View style={[styles.player, { backgroundColor: colors.surface, borderTopColor: colors.surfaceContainerHigh }]}>
          <View style={styles.playerRow}>
            <Pressable onPress={() => jump(index - 1)} hitSlop={8} accessibilityLabel="Previous">
              <Icon name="skip-previous" color={colors.primary} size={34} />
            </Pressable>
            <Pressable onPress={togglePlay} style={[styles.playBtn, { backgroundColor: colors.primaryContainer }]} accessibilityLabel={playing ? 'Pause' : 'Play'}>
              <Icon name={playing ? 'pause' : 'play-arrow'} color={colors.onPrimary} size={34} />
            </Pressable>
            <Pressable onPress={() => jump(index + 1)} hitSlop={8} accessibilityLabel="Next">
              <Icon name="skip-next" color={colors.primary} size={34} />
            </Pressable>
            <View style={{ flex: 1, alignItems: 'flex-end' }}>
              <AppText variant="labelSm" color="onSurfaceVariant">
                {index + 1} / {blocks.length}
              </AppText>
              <Pressable onPress={() => setSpeed((s) => (s + 1) % 3)} style={[styles.speed, { borderColor: colors.outlineVariant }]}>
                <AppText variant="labelSm">
                  {l(T.speed)} {SPEED_LABEL[speed]}
                </AppText>
              </Pressable>
            </View>
          </View>
          <Pressable onPress={() => setRepeatPause((v) => !v)} style={styles.repeatRow}>
            <Icon name={repeatPause ? 'check-box' : 'check-box-outline-blank'} color={colors.primary} size={20} />
            <AppText variant="labelSm">{l(T.repeat)}</AppText>
          </Pressable>
          <View style={[styles.progress, { backgroundColor: colors.surfaceContainerHigh }]}>
            <View style={{ width: `${((index + 1) / blocks.length) * 100}%`, height: '100%', backgroundColor: colors.primaryContainer }} />
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: Spacing.marginMobile, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  iconBtn: { paddingHorizontal: 4 },
  langBtn: { borderWidth: 1, borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 4 },
  segment: { flexDirection: 'row', margin: Spacing.marginMobile, marginBottom: 0, borderRadius: Radius.full, padding: 4 },
  segBtn: { flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, borderRadius: Radius.full },
  content: { padding: Spacing.marginMobile, gap: 8, paddingBottom: 60 },
  metaRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  tag: { borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 4 },
  block: { paddingVertical: 8, paddingHorizontal: 10 },
  ask: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1.5, borderRadius: Radius.full, paddingVertical: 12, marginTop: 16 },
  player: { borderTopWidth: 1, paddingHorizontal: Spacing.marginMobile, paddingTop: 10, paddingBottom: 6, gap: 6 },
  playerRow: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  playBtn: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center' },
  speed: { borderWidth: 1, borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 3, marginTop: 4 },
  repeatRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  progress: { height: 4, borderRadius: 2, overflow: 'hidden' },
});
