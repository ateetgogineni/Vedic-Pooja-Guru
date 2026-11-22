import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAppTheme } from '@/lib/theme-context';
import { TabNavigator } from '@/navigation/TabNavigator';
import type { RootStackParamList } from '@/navigation/types';
import { AstrologyProfileScreen } from '@/screens/AstrologyProfileScreen';
import { AuthScreen } from '@/screens/AuthScreen';
import { BookReaderScreen } from '@/screens/BookReaderScreen';
import { ChatScreen } from '@/screens/ChatScreen';
import { ChecklistScreen } from '@/screens/ChecklistScreen';
import { DhyanaPlayerScreen } from '@/screens/DhyanaPlayerScreen';
import { HeadcountScreen } from '@/screens/HeadcountScreen';
import { HelpScreen } from '@/screens/HelpScreen';
import { LanguageScreen } from '@/screens/LanguageScreen';
import { MuhuratScreen } from '@/screens/MuhuratScreen';
import { OnboardingScreen } from '@/screens/OnboardingScreen';
import { PoojaDetailScreen } from '@/screens/PoojaDetailScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { SplashScreen } from '@/screens/SplashScreen';
import { CartScreen, OrdersScreen, ProductScreen } from '@/screens/StoreFlowScreens';
import { TraditionScreen } from '@/screens/TraditionScreen';
import { WalkthroughScreen } from '@/screens/WalkthroughScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { colors } = useAppTheme();

  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Language" component={LanguageScreen} />
      <Stack.Screen name="Tradition" component={TraditionScreen} />
      <Stack.Screen name="Auth" component={AuthScreen} />
      <Stack.Screen name="Tabs" component={TabNavigator} />
      <Stack.Screen name="PoojaDetail" component={PoojaDetailScreen} />
      <Stack.Screen name="Headcount" component={HeadcountScreen} />
      <Stack.Screen name="Checklist" component={ChecklistScreen} />
      <Stack.Screen name="Muhurat" component={MuhuratScreen} />
      <Stack.Screen name="Walkthrough" component={WalkthroughScreen} />
      <Stack.Screen name="Chat" component={ChatScreen} />
      <Stack.Screen name="Help" component={HelpScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="AstrologyProfile" component={AstrologyProfileScreen} />
      <Stack.Screen name="Reader" component={BookReaderScreen} />
      <Stack.Screen name="DhyanaPlayer" component={DhyanaPlayerScreen} options={{ presentation: 'modal' }} />
      <Stack.Screen name="Product" component={ProductScreen} />
      <Stack.Screen name="Cart" component={CartScreen} />
      <Stack.Screen name="Orders" component={OrdersScreen} />
    </Stack.Navigator>
  );
}
