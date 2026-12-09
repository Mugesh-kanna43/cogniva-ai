import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { PillBadge, SurfaceCard } from '../../components/MobilePrimitives';
import { useMobileWorkspace } from '../../context/MobileWorkspaceContext';

export default function MobileProfileScreen() {
  const { palette, theme, setTheme, user, hasSecureToken, signOutDemo } =
    useMobileWorkspace();
  const router = useRouter();

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: palette.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: palette.textPrimary }]}>Profile</Text>

        {/* User Info */}
        <SurfaceCard style={styles.userCard}>
          <View style={[styles.avatar, { backgroundColor: palette.primarySoft }]}>
            <Text style={{ color: palette.primary, fontSize: 16, fontWeight: '700' }}>
              {user.initials}
            </Text>
          </View>
          <View style={styles.userMeta}>
            <Text style={[styles.userName, { color: palette.textPrimary }]}>
              {user.name}
            </Text>
            <Text style={{ color: palette.textSecondary, fontSize: 12 }}>
              {user.email}
            </Text>
          </View>
          <PillBadge label="Phase 2" tone="primary" />
        </SurfaceCard>

        {/* Appearance */}
        <SurfaceCard style={styles.sectionCard}>
          <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>
            Appearance
          </Text>
          <View style={styles.themeRow}>
            {(['light', 'dark'] as const).map((mode) => {
              const active = theme === mode;
              return (
                <Pressable
                  key={mode}
                  onPress={() => setTheme(mode)}
                  style={[
                    styles.themeOption,
                    {
                      backgroundColor: active ? palette.primarySoft : palette.secondaryCard,
                      borderColor: active ? palette.primary : palette.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={mode === 'light' ? 'sunny-outline' : 'moon-outline'}
                    size={16}
                    color={active ? palette.primary : palette.textSecondary}
                  />
                  <Text
                    style={{
                      color: active ? palette.primary : palette.textSecondary,
                      fontSize: 13,
                      fontWeight: '600',
                    }}
                  >
                    {mode === 'light' ? 'Light Mode' : 'Dark Mode'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </SurfaceCard>

        {/* Security & Backend Readiness */}
        <SurfaceCard style={styles.sectionCard}>
          <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>
            Security &amp; Sync
          </Text>
          <View style={styles.rowBetween}>
            <Text style={{ color: palette.textSecondary, fontSize: 13 }}>
              Expo Secure Store Token
            </Text>
            <PillBadge
              label={hasSecureToken ? 'Stored' : 'Not Signed In'}
              tone={hasSecureToken ? 'success' : 'neutral'}
            />
          </View>
          <View style={styles.rowBetween}>
            <Text style={{ color: palette.textSecondary, fontSize: 13 }}>
              Target AI Hardware
            </Text>
            <PillBadge label="RTX 3050 • 4 GB" tone="primary" />
          </View>
        </SurfaceCard>

        {/* Session Actions */}
        {hasSecureToken ? (
          <Pressable
            onPress={() => void signOutDemo()}
            style={[styles.outlineBtn, { borderColor: palette.error }]}
          >
            <Text style={{ color: palette.error, fontSize: 13, fontWeight: '700' }}>
              Clear Session Token
            </Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={() => router.push('/(auth)/login')}
            style={[styles.primaryBtn, { backgroundColor: palette.primary }]}
          >
            <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '700' }}>
              Sign In &amp; Store Token
            </Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 18, paddingBottom: 32, gap: 16 },
  title: { fontSize: 22, fontWeight: '700' },
  userCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userMeta: { flex: 1 },
  userName: { fontSize: 15, fontWeight: '700' },
  sectionCard: { gap: 12 },
  cardTitle: { fontSize: 14, fontWeight: '700' },
  themeRow: { flexDirection: 'row', gap: 10 },
  themeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  primaryBtn: {
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  outlineBtn: {
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 13,
    alignItems: 'center',
  },
});
