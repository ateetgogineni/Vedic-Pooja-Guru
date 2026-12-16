import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet, View, type ColorValue } from 'react-native';

import { Art } from '@/components/ui/art';
import { Icon } from '@/components/ui/icon';
import type { ArtName } from '@/constants/art';
import { Type } from '@/constants/theme';
import { useTranslation } from '@/lib/i18n';
import { useAppTheme } from '@/lib/theme-context';
import type { TabParamList } from '@/navigation/types';
import { DhyanaScreen } from '@/screens/DhyanaScreen';
import { HomeScreen } from '@/screens/HomeScreen';
import { LibraryScreen } from '@/screens/LibraryScreen';
import { PanchangamScreen } from '@/screens/PanchangamScreen';
import { StoreScreen } from '@/screens/StoreScreen';

const Tab = createBottomTabNavigator<TabParamList>();

function TabIcon({ name, art, color, focused }: { name: string; art?: ArtName; color: ColorValue; focused: boolean }) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.iconWrap, focused && { backgroundColor: colors.primaryContainer }]}>
      {art ? <Art name={art} size={26} style={{ opacity: focused ? 1 : 0.75 }} /> : <Icon name={name} color={(focused ? colors.onPrimary : color) as string} size={22} />}
    </View>
  );
}

export function TabNavigator() {
  const { colors } = useAppTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.onSurfaceVariant,
        // Room for the 28px icon pill + label, above the gesture/nav bar.
        tabBarStyle: {
          backgroundColor: colors.surfaceContainer,
          borderTopWidth: 0,
          height: 64 + insets.bottom,
          paddingBottom: insets.bottom + 6,
        },
        tabBarLabelStyle: { fontFamily: Type.labelSm.fontFamily, fontSize: 11 },
        tabBarItemStyle: { paddingTop: 4 },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: t('tabs.home'), tabBarIcon: ({ color, focused }) => <TabIcon name="home" art="tab-home" color={color} focused={focused} /> }}
      />
      <Tab.Screen
        name="Panchangam"
        component={PanchangamScreen}
        options={{
          title: t('tabs.panchangam'),
          tabBarIcon: ({ color, focused }) => <TabIcon name="calendar-today" art="tab-panchangam" color={color} focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Library"
        component={LibraryScreen}
        options={{
          title: t('tabs.library'),
          tabBarIcon: ({ color, focused }) => <TabIcon name="menu-book" art="tab-poojas" color={color} focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Dhyana"
        component={DhyanaScreen}
        options={{
          title: t('tabs.dhyana'),
          tabBarIcon: ({ color, focused }) => <TabIcon name="self-improvement" art="tab-dhyana" color={color} focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Store"
        component={StoreScreen}
        options={{
          title: t('tabs.store'),
          tabBarIcon: ({ color, focused }) => <TabIcon name="storefront" art="tab-store" color={color} focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  // Fixed size on purpose: @react-navigation/bottom-tabs' TabBarIcon renders
  // this inside an absolutely-positioned box pinned to a fixed 24x24
  // "Material" icon slot (see node_modules/@react-navigation/bottom-tabs/
  // lib/module/views/TabBarIcon.js). Padding-based (content-driven) sizing
  // gets squeezed by that 24px-wide ancestor before it reaches the icon
  // glyph itself; an explicit width/height escapes that squeeze instead.
  iconWrap: {
    width: 44,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
  },
});
