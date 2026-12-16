import 'react-native-gesture-handler';

import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AstrologyProvider } from '@/lib/astrology-context';
import { AuthProvider } from '@/lib/auth-context';
import { DhyanaProvider } from '@/lib/dhyana-context';
import { PrefsProvider } from '@/lib/prefs-context';
import { StoreProvider } from '@/lib/store-context';
import { AppThemeProvider } from '@/lib/theme-context';
import { RootNavigator } from '@/navigation/RootNavigator';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppThemeProvider>
          <AuthProvider>
            <StoreProvider>
              <DhyanaProvider>
                <PrefsProvider>
                  <AstrologyProvider>
                    <NavigationContainer>
                      <RootNavigator />
                    </NavigationContainer>
                  </AstrologyProvider>
                </PrefsProvider>
              </DhyanaProvider>
            </StoreProvider>
          </AuthProvider>
        </AppThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
