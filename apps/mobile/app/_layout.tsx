import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  MobileWorkspaceProvider,
  useMobileWorkspace,
} from '../context/MobileWorkspaceContext';

function RootNavigator() {
  const { theme, palette } = useMobileWorkspace();
  return (
    <>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.background },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)/login" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <MobileWorkspaceProvider>
        <RootNavigator />
      </MobileWorkspaceProvider>
    </SafeAreaProvider>
  );
}
