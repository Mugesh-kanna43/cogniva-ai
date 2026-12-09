import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useMobileWorkspace } from '../../context/MobileWorkspaceContext';
import { SurfaceCard } from '../../components/MobilePrimitives';

export default function MobileLoginScreen() {
  const { palette, signInDemo } = useMobileWorkspace();
  const router = useRouter();
  const [email, setEmail] = useState('mugesh@cogniva.local');
  const [password, setPassword] = useState('preview123');
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError(null);
    await signInDemo(email.trim());
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.center}
      >
        <View style={styles.brandRow}>
          <View style={[styles.logoBox, { backgroundColor: palette.primary }]}>
            <Ionicons name="sparkles" size={20} color="#FFFFFF" />
          </View>
          <Text style={[styles.brandText, { color: palette.textPrimary }]}>
            Cogniva AI
          </Text>
        </View>

        <SurfaceCard style={styles.card}>
          <Text style={[styles.title, { color: palette.textPrimary }]}>
            Sign in to Workspace
          </Text>
          <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
            Session token is stored securely via Expo Secure Store.
          </Text>

          <Text style={[styles.label, { color: palette.textSecondary }]}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            style={[
              styles.input,
              {
                backgroundColor: palette.secondaryCard,
                borderColor: palette.border,
                color: palette.textPrimary,
              },
            ]}
          />

          <Text style={[styles.label, { color: palette.textSecondary }]}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={[
              styles.input,
              {
                backgroundColor: palette.secondaryCard,
                borderColor: palette.border,
                color: palette.textPrimary,
              },
            ]}
          />

          {error && <Text style={[styles.error, { color: palette.error }]}>{error}</Text>}

          <Pressable
            onPress={() => void handleLogin()}
            style={[styles.primaryBtn, { backgroundColor: palette.primary }]}
          >
            <Text style={styles.primaryBtnText}>Sign In</Text>
          </Pressable>

          <Pressable onPress={() => router.back()} style={styles.backLink}>
            <Text style={{ color: palette.textSecondary, fontSize: 12 }}>
              Back to workspace
            </Text>
          </Pressable>
        </SurfaceCard>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', padding: 20 },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 20,
  },
  logoBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: { fontSize: 20, fontWeight: '700' },
  card: { padding: 20 },
  title: { fontSize: 18, fontWeight: '700' },
  subtitle: { fontSize: 12, marginTop: 4, marginBottom: 16 },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 6, marginTop: 10 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  error: { fontSize: 12, marginTop: 10 },
  primaryBtn: {
    marginTop: 18,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  backLink: { marginTop: 14, alignItems: 'center' },
});
