import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { Art } from '@/components/ui/art';
import { Icon } from '@/components/ui/icon';
import { TRACK_ART } from '@/constants/art-map';
import { Radius, Spacing } from '@/constants/theme';
import { DHYANA_TRACKS, type DhyanaTrack } from '@/data/dhyana';
import { useDhyana } from '@/lib/dhyana-context';
import { useL } from '@/lib/panchangam/use-panchangam';
import { useAppTheme } from '@/lib/theme-context';
import { useAppNavigation } from '@/navigation/hooks';

const T = {
  title: { en: 'Dhyana', te: 'ధ్యానం' },
  subtitle: { en: 'Continuous mantra loops for japa & meditation', te: 'జపం & ధ్యానం కోసం నిరంతర మంత్ర నాదాలు' },
  pranava: { en: 'Pranava', te: 'ప్రణవం' },
  mantras: { en: 'Deity mantras', te: 'దేవతా మంత్రాలు' },
  ambient: { en: 'Ambience', te: 'వాతావరణ నాదాలు' },
  nowPlaying: { en: 'Now playing', te: 'ప్రస్తుతం' },
  loops: { en: 'Loops continuously', te: 'నిరంతరం' },
};

export function DhyanaScreen() {
  const { colors } = useAppTheme();
  const l = useL();
  const navigation = useAppNavigation();
  const { track, playing, toggle } = useDhyana();
  const open = (t: DhyanaTrack) => navigation.navigate('DhyanaPlayer', { id: t.id });
  const om = DHYANA_TRACKS.filter((t) => t.category === 'om');
  const mantras = DHYANA_TRACKS.filter((t) => t.category === 'mantra');
  const ambient = DHYANA_TRACKS.filter((t) => t.category === 'ambient');

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={styles.content}>
        <View>
          <AppText variant="headlineLgMobile">{l(T.title)}</AppText>
          <AppText variant="bodyMd" color="onSurfaceVariant">
            {l(T.subtitle)}
          </AppText>
        </View>

        {track ? (
          <Pressable onPress={() => open(track)} style={[styles.now, { backgroundColor: colors.inverseSurface }]}>
            <View style={[styles.nowIcon, { backgroundColor: track.tint }]}>
              {TRACK_ART[track.id] ? <Art name={TRACK_ART[track.id]} size={40} /> : <Icon name={track.icon} color="#fff" size={22} />}
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="labelSm" style={{ color: colors.inverseOnSurface, opacity: 0.8 }}>
                {l(T.nowPlaying)}
              </AppText>
              <AppText variant="bodyLg" style={{ color: colors.inverseOnSurface, fontWeight: '700' }} numberOfLines={1}>
                {l(track.title)}
              </AppText>
            </View>
            <Pressable onPress={toggle} hitSlop={10} accessibilityLabel={playing ? 'Pause' : 'Play'}>
              <Icon name={playing ? 'pause-circle-filled' : 'play-circle-filled'} color={colors.inversePrimary} size={44} />
            </Pressable>
          </Pressable>
        ) : null}

        {/* Om hero */}
        {om.map((t) => (
          <Pressable key={t.id} onPress={() => open(t)} style={[styles.omCard, { backgroundColor: '#1C1A24' }]}>
            <AppText style={styles.omGlyph}>ॐ</AppText>
            <View style={{ flex: 1, gap: 4 }}>
              <AppText variant="labelSm" style={{ color: '#F2C14E' }}>
                {l(T.pranava).toUpperCase()}
              </AppText>
              <AppText variant="headlineMd" style={{ color: '#fff' }}>
                {l(t.title)}
              </AppText>
              <AppText variant="bodyMd" style={{ color: '#ffffffb0' }}>
                {l(t.voice)} · {l(T.loops)}
              </AppText>
            </View>
            <Icon name="play-circle-filled" color="#E9862E" size={48} />
          </Pressable>
        ))}

        <AppText variant="headlineMd">{l(T.mantras)}</AppText>
        <View style={styles.grid}>
          {mantras.map((t) => (
            <Pressable
              key={t.id}
              onPress={() => open(t)}
              style={[styles.tile, { backgroundColor: colors.surface, borderColor: track?.id === t.id ? t.tint : colors.surfaceContainerHigh }]}
            >
              <View style={[styles.tileIcon, { backgroundColor: t.tint }]}>
                {TRACK_ART[t.id] ? <Art name={TRACK_ART[t.id]} size={34} /> : <Icon name={t.icon} color="#fff" size={20} />}
              </View>
              <AppText variant="labelSm" color="onSurfaceVariant" numberOfLines={1}>
                {l(t.deity)}
              </AppText>
              <AppText variant="bodyMd" style={{ fontWeight: '700' }} numberOfLines={2}>
                {l(t.title)}
              </AppText>
            </Pressable>
          ))}
        </View>

        <AppText variant="headlineMd">{l(T.ambient)}</AppText>
        {ambient.map((t) => (
          <Pressable key={t.id} onPress={() => open(t)} style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.surfaceContainerHigh }]}>
            <View style={[styles.tileIcon, { backgroundColor: t.tint }]}>
              {TRACK_ART[t.id] ? <Art name={TRACK_ART[t.id]} size={34} /> : <Icon name={t.icon} color="#fff" size={20} />}
            </View>
            <AppText variant="bodyLg" style={{ flex: 1, fontWeight: '600' }}>
              {l(t.title)}
            </AppText>
            <Icon name="chevron-right" color={colors.onSurfaceVariant} size={22} />
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.marginMobile, gap: Spacing.gutter, paddingBottom: 56 },
  now: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: Radius.xl, padding: 12 },
  nowIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  omCard: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: Radius.xl, padding: 18 },
  omGlyph: { fontSize: 64, lineHeight: 76, color: '#E9862E' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { width: '47.5%', borderRadius: Radius.lg, borderWidth: 1.5, padding: 12, gap: 6 },
  tileIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: Radius.lg, borderWidth: 1, padding: 12 },
});
