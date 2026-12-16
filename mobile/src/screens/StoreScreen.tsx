import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { Art } from '@/components/ui/art';
import { Icon } from '@/components/ui/icon';
import { CATEGORY_ART, PRODUCT_ART } from '@/constants/art-map';
import { Radius, Spacing } from '@/constants/theme';
import { CATEGORIES, formatINR, PRODUCTS, type Product, type StoreCategory } from '@/data/store';
import { useL } from '@/lib/panchangam/use-panchangam';
import { useStore } from '@/lib/store-context';
import { useAppTheme } from '@/lib/theme-context';
import { useAppNavigation } from '@/navigation/hooks';

export const STORE_T = {
  title: { en: 'Pooja Store', te: 'పూజా సామగ్రి' },
  subtitle: { en: 'Samagri delivered to your door', te: 'సామగ్రి మీ ఇంటికే' },
  all: { en: 'All', te: 'అన్నీ' },
  add: { en: 'Add', te: 'చేర్చు' },
  fresh: { en: 'Fresh', te: 'తాజా' },
  orders: { en: 'My orders', te: 'నా ఆర్డర్లు' },
  cart: { en: 'Cart', te: 'కార్ట్' },
  freeDelivery: { en: 'Free delivery above ₹999', te: '₹999 పైన ఉచిత డెలివరీ' },
};

export function StoreScreen() {
  const { colors } = useAppTheme();
  const l = useL();
  const navigation = useAppNavigation();
  const { count, add, cart } = useStore();
  const [cat, setCat] = useState<StoreCategory | 'all'>('all');
  const list = useMemo(() => (cat === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === cat)), [cat]);
  const kits = PRODUCTS.filter((p) => p.category === 'kits');

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.surfaceContainer }]}>
        <View style={{ flex: 1 }}>
          <AppText variant="headlineMd" color="primary">
            {l(STORE_T.title)}
          </AppText>
          <AppText variant="labelSm" color="onSurfaceVariant">
            {l(STORE_T.freeDelivery)}
          </AppText>
        </View>
        <Pressable onPress={() => navigation.navigate('Orders')} hitSlop={8} style={styles.headBtn} accessibilityLabel={l(STORE_T.orders)}>
          <Icon name="receipt-long" color={colors.primary} size={24} />
        </Pressable>
        <Pressable onPress={() => navigation.navigate('Cart')} hitSlop={8} style={styles.headBtn} accessibilityLabel={l(STORE_T.cart)}>
          <Icon name="shopping-cart" color={colors.primary} size={24} />
          {count ? (
            <View style={[styles.badge, { backgroundColor: colors.secondary }]}>
              <AppText style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>{count}</AppText>
            </View>
          ) : null}
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
          {kits.map((k) => (
            <Pressable key={k.id} onPress={() => navigation.navigate('Product', { id: k.id })} style={[styles.kit, { backgroundColor: k.tint }]}>
              {PRODUCT_ART[k.id] ? <Art name={PRODUCT_ART[k.id]} size={64} /> : <Icon name="inventory-2" color="#fff" size={28} />}
              <AppText variant="bodyLg" style={{ color: '#fff', fontWeight: '700' }} numberOfLines={2}>
                {l(k.name)}
              </AppText>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                <AppText variant="bodyLg" style={{ color: '#fff', fontWeight: '700' }}>
                  {formatINR(k.price)}
                </AppText>
                {k.mrp ? <AppText style={{ color: '#ffffffb0', textDecorationLine: 'line-through', fontSize: 12 }}>{formatINR(k.mrp)}</AppText> : null}
              </View>
            </Pressable>
          ))}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {[{ id: 'all' as const, label: STORE_T.all, icon: 'apps' }, ...CATEGORIES].map((c) => (
            <Pressable
              key={c.id}
              onPress={() => setCat(c.id)}
              style={[styles.chip, { borderColor: colors.outlineVariant }, cat === c.id && { backgroundColor: colors.primaryContainer, borderColor: colors.primaryContainer }]}
            >
              {CATEGORY_ART[c.id] ? (
                <Art name={CATEGORY_ART[c.id]} size={22} />
              ) : (
                <Icon name={c.icon} color={cat === c.id ? colors.onPrimary : colors.primary} size={16} />
              )}
              <AppText variant="labelSm" style={{ color: cat === c.id ? colors.onPrimary : colors.onSurface }}>
                {l(c.label)}
              </AppText>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.grid}>
          {list.map((p) => (
            <ProductTile key={p.id} p={p} inCart={cart.find((x) => x.productId === p.id)?.qty ?? 0} onAdd={() => add(p.id)} onOpen={() => navigation.navigate('Product', { id: p.id })} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ProductTile({ p, inCart, onAdd, onOpen }: { p: Product; inCart: number; onAdd: () => void; onOpen: () => void }) {
  const { colors } = useAppTheme();
  const l = useL();
  return (
    <Pressable onPress={onOpen} style={[styles.tile, { backgroundColor: colors.surface, borderColor: colors.surfaceContainerHigh }]}>
      <View style={[styles.tileArt, { backgroundColor: p.tint + '22' }]}>
        {PRODUCT_ART[p.id] ? <Art name={PRODUCT_ART[p.id]} size={72} /> : <Icon name={p.icon} color={p.tint} size={36} />}
        {p.fresh ? (
          <View style={[styles.fresh, { backgroundColor: colors.sacredGreen }]}>
            <AppText style={{ color: '#fff', fontSize: 9, fontWeight: '700' }}>{l(STORE_T.fresh).toUpperCase()}</AppText>
          </View>
        ) : null}
      </View>
      <AppText variant="bodyMd" style={{ fontWeight: '600' }} numberOfLines={2}>
        {l(p.name)}
      </AppText>
      <View style={styles.tileFoot}>
        <AppText variant="bodyMd" style={{ fontWeight: '700' }}>
          {formatINR(p.price)}
        </AppText>
        <Pressable onPress={onAdd} hitSlop={6} style={[styles.addBtn, { backgroundColor: inCart ? colors.sacredGreen : colors.primaryContainer }]} accessibilityLabel={`${l(STORE_T.add)} ${l(p.name)}`}>
          {inCart ? (
            <AppText style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>{inCart}</AppText>
          ) : (
            <Icon name="add" color="#fff" size={18} />
          )}
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: Spacing.marginMobile, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  headBtn: { padding: 6 },
  badge: { position: 'absolute', top: 0, right: 0, minWidth: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  content: { padding: Spacing.marginMobile, gap: Spacing.gutter, paddingBottom: 56 },
  kit: { width: 230, borderRadius: Radius.xl, padding: 16, gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: Radius.full, paddingHorizontal: 12, paddingVertical: 7 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { width: '47.5%', borderRadius: Radius.lg, borderWidth: 1, padding: 10, gap: 6 },
  tileArt: { height: 90, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  fresh: { position: 'absolute', top: 6, left: 6, borderRadius: 4, paddingHorizontal: 5, paddingVertical: 2 },
  tileFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  addBtn: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
});
