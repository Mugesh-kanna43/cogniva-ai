import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  PillBadge,
  SurfaceCard,
  ThemeToggleButton,
} from '../../components/MobilePrimitives';
import { useMobileWorkspace } from '../../context/MobileWorkspaceContext';

export default function MobileHomeScreen() {
  const { palette, user, documents, collections, conversations, reports } =
    useMobileWorkspace();
  const router = useRouter();

  const indexedCount = documents.filter((d) => d.status === 'Indexed').length;

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: palette.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Bar */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: palette.textSecondary }]}>
              Hello, {user.name.split(' ')[0]}
            </Text>
            <Text style={[styles.brand, { color: palette.textPrimary }]}>
              Cogniva AI
            </Text>
          </View>
          <ThemeToggleButton />
        </View>

        {/* Featured Knowledge Card (Mobile Ref 2 Inspired) */}
        <View style={[styles.heroCard, { backgroundColor: palette.primary }]}>
          <View style={styles.heroIconWrap}>
            <Ionicons name="sparkles" size={18} color="#FFFFFF" />
          </View>
          <Text style={styles.heroTitle}>Enterprise Knowledge Intelligence</Text>
          <Text style={styles.heroSubtitle}>
            {indexedCount} of {documents.length} documents indexed across{' '}
            {collections.length} collections.
          </Text>
          <View style={styles.heroActions}>
            <Pressable
              onPress={() => router.push('/(tabs)/chat')}
              style={styles.heroPrimaryBtn}
            >
              <Text style={[styles.heroPrimaryText, { color: palette.primary }]}>
                Ask AI
              </Text>
            </Pressable>
            <Pressable
              onPress={() => router.push('/(tabs)/documents')}
              style={styles.heroSecondaryBtn}
            >
              <Text style={styles.heroSecondaryText}>Upload Doc</Text>
            </Pressable>
          </View>
        </View>

        {/* 2x2 KPI Summary */}
        <View style={styles.kpiGrid}>
          <SurfaceCard style={styles.kpiCard}>
            <Text style={[styles.kpiLabel, { color: palette.textSecondary }]}>
              Documents
            </Text>
            <Text style={[styles.kpiValue, { color: palette.textPrimary }]}>
              {documents.length}
            </Text>
          </SurfaceCard>
          <SurfaceCard style={styles.kpiCard}>
            <Text style={[styles.kpiLabel, { color: palette.textSecondary }]}>
              Collections
            </Text>
            <Text style={[styles.kpiValue, { color: palette.textPrimary }]}>
              {collections.length}
            </Text>
          </SurfaceCard>
          <SurfaceCard style={styles.kpiCard}>
            <Text style={[styles.kpiLabel, { color: palette.textSecondary }]}>
              AI Threads
            </Text>
            <Text style={[styles.kpiValue, { color: palette.textPrimary }]}>
              {conversations.length}
            </Text>
          </SurfaceCard>
          <SurfaceCard style={styles.kpiCard}>
            <Text style={[styles.kpiLabel, { color: palette.textSecondary }]}>
              Reports
            </Text>
            <Text style={[styles.kpiValue, { color: palette.textPrimary }]}>
              {reports.length}
            </Text>
          </SurfaceCard>
        </View>

        {/* Recent Documents */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
            Recent Documents
          </Text>
          <Pressable onPress={() => router.push('/(tabs)/documents')}>
            <Text style={{ color: palette.primary, fontSize: 12, fontWeight: '600' }}>
              See all
            </Text>
          </Pressable>
        </View>

        <View style={styles.listGap}>
          {documents.slice(0, 3).map((doc) => (
            <Pressable
              key={doc.id}
              onPress={() => router.push('/(tabs)/documents')}
            >
              <SurfaceCard style={styles.docRow}>
                <View style={styles.docLeft}>
                  <View
                    style={[
                      styles.docTypePill,
                      { backgroundColor: palette.primarySoft },
                    ]}
                  >
                    <Text style={[styles.docTypeText, { color: palette.primary }]}>
                      {doc.fileType}
                    </Text>
                  </View>
                  <View style={styles.docMeta}>
                    <Text
                      numberOfLines={1}
                      style={[styles.docName, { color: palette.textPrimary }]}
                    >
                      {doc.name}
                    </Text>
                    <Text style={[styles.docSub, { color: palette.textSecondary }]}>
                      {doc.collection} • {doc.sizeLabel}
                    </Text>
                  </View>
                </View>
                <PillBadge
                  label={doc.status}
                  tone={doc.status === 'Indexed' ? 'success' : 'warning'}
                />
              </SurfaceCard>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 18, paddingBottom: 32, gap: 18 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greeting: { fontSize: 13, fontWeight: '500' },
  brand: { fontSize: 22, fontWeight: '700', marginTop: 2 },
  heroCard: {
    borderRadius: 20,
    padding: 20,
  },
  heroIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  heroTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 13,
    marginTop: 6,
    lineHeight: 19,
  },
  heroActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  heroPrimaryBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  heroPrimaryText: { fontSize: 13, fontWeight: '700' },
  heroSecondaryBtn: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  heroSecondaryText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  kpiCard: { width: '48%', padding: 14 },
  kpiLabel: { fontSize: 12, fontWeight: '500' },
  kpiValue: { fontSize: 22, fontWeight: '700', marginTop: 6 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  listGap: { gap: 10 },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: 14,
  },
  docLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  docTypePill: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  docTypeText: { fontSize: 10, fontWeight: '700' },
  docMeta: { flex: 1 },
  docName: { fontSize: 13, fontWeight: '600' },
  docSub: { fontSize: 11, marginTop: 2 },
});
