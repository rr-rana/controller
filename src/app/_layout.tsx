import { DarkTheme, Stack, ThemeProvider, type ErrorBoundaryProps } from 'expo-router';
import { NavigationBar } from 'expo-navigation-bar';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { installCrashHandler, takeLastCrash } from '@/lib/crash-log';
import { C } from '@/lib/theme';

installCrashHandler();
SplashScreen.preventAutoHideAsync();

const theme = { ...DarkTheme, colors: { ...DarkTheme.colors, background: C.bg, card: C.panel, primary: C.gold } };

/** Shown instead of closing the app when a screen throws while rendering. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <View style={styles.errorRoot}>
      <Text style={styles.errorTitle}>Something went wrong</Text>
      <ScrollView style={styles.errorBox}>
        <Text style={styles.errorText} selectable>
          {error.name}: {error.message}
        </Text>
      </ScrollView>
      <Pressable style={styles.retry} onPress={() => void retry()}>
        <Text style={styles.retryText}>Try again</Text>
      </Pressable>
    </View>
  );
}

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
    const crash = takeLastCrash();
    if (crash) Alert.alert('The app closed unexpectedly last time', crash);
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar hidden style="light" />
      {/* Immersive: no system navigation bar over the controls (swipe from the edge to reveal). */}
      <NavigationBar hidden style="light" />
      <ThemeProvider value={theme}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg }, animation: 'fade' }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="settings" options={{ animation: 'slide_from_right' }} />
        </Stack>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  errorRoot: { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 14 },
  errorTitle: { color: C.text, fontSize: 18, fontWeight: '700' },
  errorBox: { maxHeight: 160, alignSelf: 'stretch', backgroundColor: C.panel, borderRadius: 10, padding: 12 },
  errorText: { color: C.dim, fontSize: 13 },
  retry: { backgroundColor: C.gold, borderRadius: 8, paddingHorizontal: 18, paddingVertical: 10 },
  retryText: { color: '#111', fontWeight: '700' },
});
