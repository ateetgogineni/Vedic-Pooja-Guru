import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { Radius, Spacing } from '@/constants/theme';
import { getTrack } from '@/data/dhyana';
import { useDhyana } from '@/lib/dhyana-context';
import { useL } from '@/lib/panchangam/use-panchangam';
import { usePrefs } from '@/lib/prefs-context';
import { useAppNavigation, useAppRoute } from '@/navigation/hooks';

const T = {
  sleep: { en: 'Sleep timer', te: 'నిద్ర టైమర్' },
  off: { en: 'Off', te: 'ఆఫ్' },
  stopsIn: { en: 'Stops in', te: 'ఆగిపోయే సమయం' },
  japa: { en: 'Japa counter', te: 'జప సంఖ్య' },
  tap: { en: 'Tap the bead with every chant', te: 'ప్రతి జపానికి పూసను తాకండి' },
  mala: { en: 'Malas', te: 'మాలలు' },
  reset: { en: 'Reset', te: 'రీసెట్' },
  placeholder: {
    en: 'Preview voice — the final app ships a recorded chant by a priest.',
    te: 'నమూనా స్వరం — తుది యాప్‌లో పురోహితుల గాత్రం ఉంటుంది.',
  },
};

const SLEEP = [null, 10, 20, 30, 60];
const BG = '#14121B';
const GOLD = '#F2C14E';

export function DhyanaPlayerScreen() {
  const l = useL();
  const { languageCode } = usePrefs();
  const navigation = useAppNavigation();
  const { id } = useAppRoute<'DhyanaPlayer'>().params;
  const track = getTrack(id)!;
  const d = useDhyana();
  const isThis = d.track?.id === id;
  const playing = isThis && d.playing;

  // Start this track as soon as the screen opens.
  useEffect(() => {
    if (!isThis) d.play(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Breathing mandala: ~4s in, ~4s out while playing.
  const breath = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!playing) {
      breath.stopAnimation();
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, { toValue: 1, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(breath, { toValue: 0, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [playing, breath]);
  const scale = breath.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1.06] });
  const glow = breath.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.6] });

  // Countdown label for the sleep timer.
  const [, tick] = useState(0);
  useEffect(() => {
    if (!d.stopAt) return;
    const h = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(h);
  }, [d.stopAt]);

  // Which chip is selected — kept locally since `stopAt` is an absolute
  // timestamp, not the minute value the user picked.
  const [sleepMin, setSleepMin] = useState<number | null>(null);
  useEffect(() => {
    if (!d.stopAt) setSleepMin(null);
  }, [d.stopAt]);
  const remaining = d.stopAt ? Math.max(0, d.stopAt - Date.now()) : 0;
  const mm = Math.floor(remaining / 60000);
  const ss = Math.floor((remaining % 60000) / 1000);

  const malas = Math.floor(d.japa / 108);
  const bead = d.japa % 108;
  const script = languageCode === 'te' ? track.mantra.te : track.mantra.sa;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG }}>
      <View style={styles.top}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10} accessibilityLabel="Back">
          <Icon name="keyboard-arrow-down" color="#fff" size={32} />
        </Pressable>
        <AppText variant="labelSm" style={{ color: '#ffffffa0' }}>
          {l(track.deity).toUpperCase()}
        </AppText>
        <Pressable onPress={d.stop} hitSlop={10} accessibilityLabel="Stop">
          <Icon name="stop-circle" color="#ffffffa0" size={26} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.mandalaWrap}>
          <Animated.View style={[styles.glow, { backgroundColor: track.tint, opacity: glow, transform: [{ scale }] }]} />
          <Animated.View style={[styles.ring, { borderColor: GOLD, transform: [{ scale }] }]}>
            {Array.from({ length: 12 }).map((_, i) => (
              <View key={i} style={[styles.petal, { borderColor: track.tint, transform: [{ rotate: `${i * 30}deg` }, { translateY: -78 }] }]} />
            ))}
            <AppText style={[styles.glyph, { color: GOLD }]}>{track.category === 'om' ? 'ॐ' : track.mantra.sa.slice(0, 1)}</AppText>
          </Animated.View>
        </View>

        <AppText variant="headlineMd" center style={{ color: '#fff' }}>
          {l(track.title)}
        </AppText>
        <AppText variant="mantraDisplay" center style={{ color: GOLD, fontSize: 22, lineHeight: 34 }}>
          {script}
        </AppText>
        <AppText variant="bodyMd" center style={{ color: '#ffffff90' }}>
          {track.mantra.latin}
        </AppText>

        <Pressable
          onPress={() => (isThis ? d.toggle() : d.play(id))}
          style={[styles.playBtn, { backgroundColor: track.tint }]}
          accessibilityLabel={playing ? 'Pause' : 'Play'}
        >
          <Icon name={playing ? 'pause' : 'play-arrow'} color="#fff" size={44} />
        </Pressable>
        <View style={styles.loopRow}>
          <Icon name="repeat-one" color="#ffffff90" size={16} />
          <AppText variant="labelSm" style={{ color: '#ffffff90' }}>
            {l(track.voice)}
          </AppText>
        </View>
        {track.placeholder ? (
          <AppText variant="labelSm" center style={{ color: '#ffffff60' }}>
            {l(T.placeholder)}
          </AppText>
        ) : null}

        {/* Sleep timer */}
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <Icon name="bedtime" color={GOLD} size={18} />
            <AppText variant="bodyMd" style={{ color: '#fff', fontWeight: '700', flex: 1 }}>
              {l(T.sleep)}
            </AppText>
            {d.stopAt ? (
              <AppText variant="labelSm" style={{ color: GOLD }}>
                {l(T.stopsIn)} {mm}:{ss < 10 ? `0${ss}` : ss}
              </AppText>
            ) : null}
          </View>
          <View style={styles.chips}>
            {SLEEP.map((m) => {
              const active = sleepMin === m;
              return (
                <Pressable
                  key={String(m)}
                  onPress={() => {
                    d.setSleepMinutes(m);
                    setSleepMin(m);
                  }}
                  style={[styles.chip, active && { backgroundColor: '#ffffff22' }]}
                >
                  <AppText variant="labelSm" style={{ color: '#fff' }}>
                    {m === null ? l(T.off) : `${m} min`}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Japa mala */}
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <Icon name="radio-button-checked" color={GOLD} size={18} />
            <AppText variant="bodyMd" style={{ color: '#fff', fontWeight: '700', flex: 1 }}>
              {l(T.japa)}
            </AppText>
            <Pressable onPress={d.resetJapa} hitSlop={8}>
              <AppText variant="labelSm" style={{ color: GOLD }}>
                {l(T.reset)}
              </AppText>
            </Pressable>
          </View>
          <Pressable onPress={d.countJapa} style={styles.bead} accessibilityLabel="Count one chant">
            <AppText style={{ fontSize: 40, fontWeight: '700', color: '#fff' }}>{bead}</AppText>
            <AppText variant="labelSm" style={{ color: '#ffffffa0' }}>
              / 108
            </AppText>
          </Pressable>
          <View style={[styles.progress]}>
            <View style={{ width: `${(bead / 108) * 100}%`, height: '100%', backgroundColor: GOLD, borderRadius: 3 }} />
          </View>
          <AppText variant="labelSm" center style={{ color: '#ffffffa0' }}>
            {l(T.tap)} · {l(T.mala)}: {malas}
          </AppText>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.marginMobile, paddingVertical: 8 },
  content: { padding: Spacing.marginMobile, gap: 14, paddingBottom: 56, alignItems: 'stretch' },
  mandalaWrap: { height: 240, alignItems: 'center', justifyContent: 'center' },
  glow: { position: 'absolute', width: 220, height: 220, borderRadius: 110 },
  ring: { width: 170, height: 170, borderRadius: 85, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  petal: { position: 'absolute', width: 26, height: 44, borderRadius: 13, borderWidth: 2 },
  glyph: { fontSize: 72, lineHeight: 92 },
  playBtn: { alignSelf: 'center', width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  loopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  card: { backgroundColor: '#ffffff10', borderRadius: Radius.xl, padding: Spacing.gutter, gap: 10 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  chips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: { borderWidth: 1, borderColor: '#ffffff40', borderRadius: Radius.full, paddingHorizontal: 14, paddingVertical: 7 },
  bead: { alignSelf: 'center', width: 120, height: 120, borderRadius: 60, borderWidth: 3, borderColor: GOLD, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff08' },
  progress: { height: 6, borderRadius: 3, backgroundColor: '#ffffff20', overflow: 'hidden' },
});
