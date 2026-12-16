// Product detail, Cart + checkout, and Order history for the pooja store.
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Art } from '@/components/ui/art';
import { PRODUCT_ART } from '@/constants/art-map';
import { Icon } from '@/components/ui/icon';
import { TextField } from '@/components/ui/text-field';
import { TopBar } from '@/components/ui/top-bar';
import { Radius, Spacing } from '@/constants/theme';
import { FREE_DELIVERY_ABOVE, formatINR, getProduct } from '@/data/store';
import { WEEKDAY_SHORT } from '@/lib/panchangam/names';
import { addDays, useL, useToday } from '@/lib/panchangam/use-panchangam';
import { useStore, type Address } from '@/lib/store-context';
import { useAppTheme } from '@/lib/theme-context';
import { useAppNavigation, useAppRoute } from '@/navigation/hooks';

const T = {
  product: { en: 'Product', te: 'వస్తువు' },
  includes: { en: 'What’s inside', te: 'కిట్‌లో ఉన్నవి' },
  addToCart: { en: 'Add to cart', te: 'కార్ట్‌లో చేర్చండి' },
  goToCart: { en: 'Go to cart', te: 'కార్ట్‌కి వెళ్ళండి' },
  freshNote: { en: 'Fresh item — delivered the day before your pooja.', te: 'తాజా వస్తువు — పూజకు ముందు రోజు డెలివరీ.' },
  cart: { en: 'Your cart', te: 'మీ కార్ట్' },
  empty: { en: 'Your cart is empty.', te: 'కార్ట్ ఖాళీగా ఉంది.' },
  browse: { en: 'Browse the store', te: 'స్టోర్ చూడండి' },
  subtotal: { en: 'Items', te: 'వస్తువులు' },
  delivery: { en: 'Delivery', te: 'డెలివరీ' },
  free: { en: 'FREE', te: 'ఉచితం' },
  total: { en: 'Total', te: 'మొత్తం' },
  addMore: { en: 'Add {n} more for free delivery', te: 'ఉచిత డెలివరీకి మరో {n} చేర్చండి' },
  address: { en: 'Delivery address', te: 'డెలివరీ చిరునామా' },
  name: { en: 'Full name', te: 'పూర్తి పేరు' },
  phone: { en: 'Mobile number', te: 'మొబైల్ నంబర్' },
  line1: { en: 'House, street, area', te: 'ఇల్లు, వీధి, ప్రాంతం' },
  city: { en: 'City', te: 'నగరం' },
  pincode: { en: 'Pincode', te: 'పిన్‌కోడ్' },
  when: { en: 'Deliver on', te: 'డెలివరీ తేదీ' },
  payment: { en: 'Payment', te: 'చెల్లింపు' },
  cod: { en: 'Cash / UPI on delivery', te: 'డెలివరీ సమయంలో నగదు / UPI' },
  online: { en: 'Pay online — coming soon', te: 'ఆన్‌లైన్ చెల్లింపు — త్వరలో' },
  place: { en: 'Place order', te: 'ఆర్డర్ చేయండి' },
  invalid: { en: 'Please fill name, a 10-digit mobile number, address and a 6-digit pincode.', te: 'పేరు, 10 అంకెల మొబైల్, చిరునామా, 6 అంకెల పిన్‌కోడ్ నింపండి.' },
  placed: { en: 'Order placed', te: 'ఆర్డర్ చేయబడింది' },
  placedBody: { en: 'Order {id} — we will call {phone} to confirm delivery.', te: 'ఆర్డర్ {id} — డెలివరీ నిర్ధారణకు {phone} కి కాల్ చేస్తాం.' },
  orders: { en: 'My orders', te: 'నా ఆర్డర్లు' },
  noOrders: { en: 'No orders yet.', te: 'ఇంకా ఆర్డర్లు లేవు.' },
  status: { placed: { en: 'Placed', te: 'ఆర్డర్ అయింది' }, confirmed: { en: 'Confirmed', te: 'నిర్ధారించబడింది' }, delivered: { en: 'Delivered', te: 'డెలివరీ అయింది' } },
};

// ---------------------------------------------------------------- product

export function ProductScreen() {
  const { colors } = useAppTheme();
  const l = useL();
  const navigation = useAppNavigation();
  const { id } = useAppRoute<'Product'>().params;
  const p = getProduct(id);
  const { add, cart } = useStore();
  const qty = cart.find((x) => x.productId === id)?.qty ?? 0;
  if (!p) return null;
  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: colors.background }}>
      <TopBar title={l(T.product)} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.art, { backgroundColor: p.tint + '22' }]}>
          {PRODUCT_ART[p.id] ? <Art name={PRODUCT_ART[p.id]} size={180} /> : <Icon name={p.icon} color={p.tint} size={88} />}
        </View>
        <AppText variant="headlineMd">{l(p.name)}</AppText>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}>
          <AppText variant="headlineMd" color="primary">
            {formatINR(p.price)}
          </AppText>
          {p.mrp ? <AppText style={{ textDecorationLine: 'line-through', color: colors.onSurfaceVariant }}>{formatINR(p.mrp)}</AppText> : null}
          <AppText variant="labelSm" color="onSurfaceVariant">
            · {l(p.unit)}
          </AppText>
        </View>
        <AppText variant="bodyLg" color="onSurfaceVariant">
          {l(p.description)}
        </AppText>
        {p.fresh ? (
          <View style={[styles.note, { backgroundColor: colors.surfaceContainerLow }]}>
            <Icon name="eco" color={colors.sacredGreen} size={18} />
            <AppText variant="bodyMd" style={{ flex: 1 }}>
              {l(T.freshNote)}
            </AppText>
          </View>
        ) : null}
        {p.includes ? (
          <View style={[styles.box, { borderColor: colors.surfaceContainerHigh, backgroundColor: colors.surface }]}>
            <AppText variant="bodyLg" style={{ fontWeight: '700' }}>
              {l(T.includes)}
            </AppText>
            {p.includes.map((x, i) => (
              <View key={i} style={styles.incRow}>
                <Icon name="check" color={colors.sacredGreen} size={18} />
                <AppText variant="bodyMd" style={{ flex: 1 }}>
                  {l(x)}
                </AppText>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>
      <View style={[styles.footer, { borderTopColor: colors.surfaceContainer }]}>
        <Button label={qty ? `${l(T.goToCart)} (${qty})` : l(T.addToCart)} icon={qty ? 'shopping-cart' : 'add-shopping-cart'} onPress={() => (qty ? navigation.navigate('Cart') : add(p.id))} />
      </View>
    </SafeAreaView>
  );
}

// ------------------------------------------------------------ cart/checkout

export function CartScreen() {
  const { colors } = useAppTheme();
  const l = useL();
  const navigation = useAppNavigation();
  const s = useStore();
  const today = useToday();
  const dates = [1, 2, 3, 4].map((n) => addDays(today, n));
  const [when, setWhen] = useState(0);
  const [addr, setAddr] = useState<Address>(s.savedAddress ?? { name: '', phone: '', line1: '', city: 'Hyderabad', pincode: '' });
  const [busy, setBusy] = useState(false);
  const set = (k: keyof Address) => (v: string) => setAddr((a) => ({ ...a, [k]: v }));

  const place = async () => {
    const ok = addr.name.trim() && /^[6-9]\d{9}$/.test(addr.phone.replace(/\D/g, '').slice(-10)) && addr.line1.trim() && /^\d{6}$/.test(addr.pincode);
    if (!ok) return Alert.alert(l(T.address), l(T.invalid));
    setBusy(true);
    const d = dates[when];
    const order = await s.placeOrder(addr, `${d.y}-${String(d.m + 1).padStart(2, '0')}-${String(d.d).padStart(2, '0')}`);
    setBusy(false);
    Alert.alert(l(T.placed), l(T.placedBody).replace('{id}', order.id).replace('{phone}', addr.phone));
    navigation.navigate('Orders');
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: colors.background }}>
      <TopBar title={l(T.cart)} />
      {s.cart.length === 0 ? (
        <View style={styles.empty}>
          <Art name="empty-cart" size={160} />
          <AppText variant="bodyLg" color="onSurfaceVariant">
            {l(T.empty)}
          </AppText>
          <Button label={l(T.browse)} variant="secondary" fullWidth={false} onPress={() => navigation.navigate('Store')} />
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            {s.cart.map((line) => {
              const p = getProduct(line.productId);
              if (!p) return null;
              return (
                <View key={line.productId} style={[styles.line, { borderColor: colors.surfaceContainerHigh, backgroundColor: colors.surface }]}>
                  <View style={[styles.lineArt, { backgroundColor: p.tint + '22' }]}>
                    {PRODUCT_ART[p.id] ? <Art name={PRODUCT_ART[p.id]} size={34} /> : <Icon name={p.icon} color={p.tint} size={22} />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <AppText variant="bodyMd" style={{ fontWeight: '600' }} numberOfLines={2}>
                      {l(p.name)}
                    </AppText>
                    <AppText variant="labelSm" color="onSurfaceVariant">
                      {formatINR(p.price)} · {l(p.unit)}
                    </AppText>
                  </View>
                  <View style={[styles.stepper, { borderColor: colors.outlineVariant }]}>
                    <Pressable onPress={() => s.setQty(p.id, line.qty - 1)} hitSlop={6} accessibilityLabel="Decrease">
                      <Icon name="remove" color={colors.primary} size={18} />
                    </Pressable>
                    <AppText variant="bodyMd" style={{ fontWeight: '700', minWidth: 18, textAlign: 'center' }}>
                      {line.qty}
                    </AppText>
                    <Pressable onPress={() => s.setQty(p.id, line.qty + 1)} hitSlop={6} accessibilityLabel="Increase">
                      <Icon name="add" color={colors.primary} size={18} />
                    </Pressable>
                  </View>
                </View>
              );
            })}

            <View style={[styles.box, { borderColor: colors.surfaceContainerHigh, backgroundColor: colors.surface }]}>
              <Row k={l(T.subtotal)} v={formatINR(s.subtotal)} />
              <Row k={l(T.delivery)} v={s.delivery ? formatINR(s.delivery) : l(T.free)} />
              {s.delivery ? (
                <AppText variant="labelSm" color="sacredGreen">
                  {l(T.addMore).replace('{n}', formatINR(FREE_DELIVERY_ABOVE - s.subtotal))}
                </AppText>
              ) : null}
              <Row k={l(T.total)} v={formatINR(s.total)} bold />
            </View>

            <AppText variant="bodyLg" style={{ fontWeight: '700' }}>
              {l(T.when)}
            </AppText>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {dates.map((d, i) => (
                <Pressable
                  key={i}
                  onPress={() => setWhen(i)}
                  style={[styles.dateChip, { borderColor: colors.outlineVariant }, when === i && { backgroundColor: colors.primaryContainer, borderColor: colors.primaryContainer }]}
                >
                  <AppText variant="bodyLg" style={{ fontWeight: '700', color: when === i ? colors.onPrimary : colors.onSurface }}>
                    {d.d}
                  </AppText>
                  <AppText style={{ fontSize: 11, color: when === i ? colors.onPrimary : colors.onSurfaceVariant }}>
                    {l(WEEKDAY_SHORT[new Date(Date.UTC(d.y, d.m, d.d)).getUTCDay()])}
                  </AppText>
                </Pressable>
              ))}
            </View>

            <AppText variant="bodyLg" style={{ fontWeight: '700' }}>
              {l(T.address)}
            </AppText>
            <TextField label={l(T.name)} value={addr.name} onChangeText={set('name')} autoComplete="name" />
            <TextField label={l(T.phone)} value={addr.phone} onChangeText={set('phone')} keyboardType="phone-pad" autoComplete="tel" maxLength={13} />
            <TextField label={l(T.line1)} value={addr.line1} onChangeText={set('line1')} autoComplete="street-address" />
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <TextField label={l(T.city)} value={addr.city} onChangeText={set('city')} />
              </View>
              <View style={{ flex: 1 }}>
                <TextField label={l(T.pincode)} value={addr.pincode} onChangeText={set('pincode')} keyboardType="number-pad" maxLength={6} autoComplete="postal-code" />
              </View>
            </View>

            <AppText variant="bodyLg" style={{ fontWeight: '700' }}>
              {l(T.payment)}
            </AppText>
            <View style={[styles.pay, { borderColor: colors.primaryContainer, backgroundColor: colors.surfaceContainerLow }]}>
              <Icon name="radio-button-checked" color={colors.primary} size={20} />
              <AppText variant="bodyMd">{l(T.cod)}</AppText>
            </View>
            <View style={[styles.pay, { borderColor: colors.surfaceContainerHigh, opacity: 0.5 }]}>
              <Icon name="radio-button-unchecked" color={colors.onSurfaceVariant} size={20} />
              <AppText variant="bodyMd">{l(T.online)}</AppText>
            </View>
          </ScrollView>
          <View style={[styles.footer, { borderTopColor: colors.surfaceContainer }]}>
            <Button label={`${l(T.place)} · ${formatINR(s.total)}`} icon="check-circle" onPress={place} loading={busy} />
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

export function OrdersScreen() {
  const { colors } = useAppTheme();
  const l = useL();
  const { orders } = useStore();
  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: colors.background }}>
      <TopBar title={l(T.orders)} />
      <ScrollView contentContainerStyle={styles.content}>
        {orders.length === 0 ? (
          <View style={{ alignItems: 'center', marginTop: 40, gap: 12 }}>
            <Art name="empty-orders" size={160} />
            <AppText variant="bodyLg" color="onSurfaceVariant" center>
              {l(T.noOrders)}
            </AppText>
          </View>
        ) : null}
        {orders.map((o) => (
          <View key={o.id} style={[styles.box, { borderColor: colors.surfaceContainerHigh, backgroundColor: colors.surface }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <AppText variant="bodyMd" style={{ fontWeight: '700' }}>
                {o.id}
              </AppText>
              <View style={[styles.status, { backgroundColor: colors.surfaceContainerLow }]}>
                <AppText variant="labelSm" color="sacredGreen">
                  {l(T.status[o.status])}
                </AppText>
              </View>
            </View>
            <AppText variant="labelSm" color="onSurfaceVariant">
              {l(T.when)}: {o.deliveryDate} · {o.address.city} {o.address.pincode}
            </AppText>
            {o.lines.map((ln) => (
              <AppText key={ln.productId} variant="bodyMd">
                {ln.qty} × {getProduct(ln.productId) ? l(getProduct(ln.productId)!.name) : ln.productId}
              </AppText>
            ))}
            <Row k={l(T.total)} v={formatINR(o.total)} bold />
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ k, v, bold }: { k: string; v: string; bold?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 }}>
      <AppText variant="bodyMd" color={bold ? 'onSurface' : 'onSurfaceVariant'} style={bold ? { fontWeight: '700' } : undefined}>
        {k}
      </AppText>
      <AppText variant="bodyMd" style={{ fontWeight: bold ? '700' : '600' }}>
        {v}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.marginMobile, gap: Spacing.gutter, paddingBottom: 40 },
  art: { height: 200, borderRadius: Radius.xl, alignItems: 'center', justifyContent: 'center' },
  note: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: Radius.lg },
  box: { borderWidth: 1, borderRadius: Radius.lg, padding: Spacing.gutter, gap: 6 },
  incRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  footer: { padding: Spacing.marginMobile, borderTopWidth: StyleSheet.hairlineWidth },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: Radius.lg, padding: 10 },
  lineArt: { width: 44, height: 44, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: Radius.full, paddingHorizontal: 8, paddingVertical: 4 },
  dateChip: { flex: 1, alignItems: 'center', borderWidth: 1, borderRadius: Radius.lg, paddingVertical: 8 },
  pay: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderRadius: Radius.lg, padding: 12 },
  status: { borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 2 },
});
