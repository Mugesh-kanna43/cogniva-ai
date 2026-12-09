import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const AUTH_TOKEN_KEY = 'cogniva_auth_token';
const THEME_KEY = 'cogniva_theme_mode';

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      globalThis.localStorage?.setItem(key, value);
    } catch {
      // Ignore web storage restrictions
    }
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    try {
      return globalThis.localStorage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }
  return SecureStore.getItemAsync(key);
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
      // Ignore web storage restrictions
    }
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export async function saveAuthToken(token: string): Promise<void> {
  await setItem(AUTH_TOKEN_KEY, token);
}

export async function getAuthToken(): Promise<string | null> {
  return getItem(AUTH_TOKEN_KEY);
}

export async function clearAuthToken(): Promise<void> {
  await deleteItem(AUTH_TOKEN_KEY);
}

export async function saveThemePreference(theme: 'light' | 'dark'): Promise<void> {
  await setItem(THEME_KEY, theme);
}

export async function getThemePreference(): Promise<'light' | 'dark' | null> {
  const value = await getItem(THEME_KEY);
  return value === 'dark' || value === 'light' ? value : null;
}
