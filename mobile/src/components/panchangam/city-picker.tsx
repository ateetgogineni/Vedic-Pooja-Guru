import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { Radius, Spacing } from '@/constants/theme';
import { CITIES } from '@/lib/panchangam/cities';
import { useCity } from '@/lib/panchangam/use-panchangam';
import { usePrefs } from '@/lib/prefs-context';
import { useAppTheme } from '@/lib/theme-context';

/** Chip showing the current Panchangam city; tap to change it. */
export function CityChip() {
  const { colors } = useAppTheme();
  const { languageCode, setCityId } = usePrefs();
  const city = useCity();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? CITIES.filter((c) => `${c.name} ${c.te ?? ''} ${c.state}`.toLowerCase().includes(s)) : CITIES;
  }, [q]);

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        style={[styles.chip, { backgroundColor: colors.softSand, borderColor: colors.outlineVariant }]}
        accessibilityLabel="Change location"
      >
        <Icon name="place" color={colors.primary} size={16} />
        <AppText variant="labelSm" numberOfLines={1}>
          {languageCode === 'te' && city.te ? city.te : city.name}
        </AppText>
        <Icon name="expand-more" color={colors.onSurfaceVariant} size={16} />
      </Pressable>
      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
          <View style={[styles.head, { borderBottomColor: colors.surfaceContainer }]}>
            <Pressable onPress={() => setOpen(false)} hitSlop={8}>
              <Icon name="close" color={colors.primary} size={24} />
            </Pressable>
            <AppText variant="headlineMd">{languageCode === 'te' ? 'ప్రాంతం ఎంచుకోండి' : 'Choose location'}</AppText>
            <View style={{ width: 24 }} />
          </View>
          <View style={[styles.search, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}>
            <Icon name="search" color={colors.onSurfaceVariant} size={20} />
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder={languageCode === 'te' ? 'నగరం వెతకండి' : 'Search city'}
              placeholderTextColor={colors.onSurfaceVariant}
              style={{ flex: 1, color: colors.onSurface, paddingVertical: 10 }}
            />
          </View>
          <FlatList
            data={list}
            keyExtractor={(c) => c.id}
            contentContainerStyle={{ paddingHorizontal: Spacing.marginMobile, paddingBottom: 40 }}
            renderItem={({ item }) => {
              const active = item.id === city.id;
              return (
                <Pressable
                  onPress={() => {
                    setCityId(item.id);
                    setOpen(false);
                  }}
                  style={[styles.row, { borderBottomColor: colors.surfaceContainer }]}
                >
                  <View style={{ flex: 1 }}>
                    <AppText variant="bodyLg" style={{ fontWeight: active ? '700' : '400' }}>
                      {item.name}
                      {item.te ? `  ·  ${item.te}` : ''}
                    </AppText>
                    <AppText variant="labelSm" color="onSurfaceVariant">
                      {item.state}
                    </AppText>
                  </View>
                  {active ? <Icon name="check-circle" color={colors.sacredGreen} size={22} /> : null}
                </Pressable>
              );
            }}
          />
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: Radius.full, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 6, maxWidth: 170 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.marginMobile, borderBottomWidth: StyleSheet.hairlineWidth },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, margin: Spacing.marginMobile, borderRadius: Radius.lg, borderWidth: 1, paddingHorizontal: 12 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
});
