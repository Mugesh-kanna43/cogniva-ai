import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  PillBadge,
  SurfaceCard,
  ThemeToggleButton,
} from '../../components/MobilePrimitives';
import { useMobileWorkspace } from '../../context/MobileWorkspaceContext';

export default function MobileResearchScreen() {
  const { palette, documents, reports, generateReport } = useMobileWorkspace();

  const [topic, setTopic] = useState('');
  const [mode, setMode] = useState<'comparison' | 'synthesis'>('comparison');
  const [selectedIds, setSelectedIds] = useState<string[]>(
    documents.slice(0, 2).map((d) => d.id)
  );
  const [error, setError] = useState<string | null>(null);

  const toggleDoc = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleGenerate = () => {
    const res = generateReport(topic, selectedIds, mode);
    if (!res.ok) {
      setError(res.error ?? 'Unable to generate report.');
      return;
    }
    setError(null);
    setTopic('');
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: palette.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: palette.textPrimary }]}>
              Research
            </Text>
            <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
              Compare files &amp; generate structured reports
            </Text>
          </View>
          <ThemeToggleButton />
        </View>

        <SurfaceCard style={styles.builder}>
          <View style={styles.modeRow}>
            {(['comparison', 'synthesis'] as const).map((m) => {
              const active = mode === m;
              return (
                <Pressable
                  key={m}
                  onPress={() => setMode(m)}
                  style={[
                    styles.modeBtn,
                    {
                      backgroundColor: active ? palette.primary : palette.secondaryCard,
                      borderColor: active ? palette.primary : palette.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: active ? '#FFFFFF' : palette.textSecondary,
                      fontSize: 12,
                      fontWeight: '600',
                    }}
                  >
                    {m === 'comparison' ? 'Compare Docs' : 'Synthesize'}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <TextInput
            value={topic}
            onChangeText={setTopic}
            placeholder="Enter research topic..."
            placeholderTextColor={palette.textMuted}
            style={[
              styles.input,
              {
                backgroundColor: palette.secondaryCard,
                borderColor: palette.border,
                color: palette.textPrimary,
              },
            ]}
          />

          <Text style={[styles.label, { color: palette.textSecondary }]}>
            Select documents ({selectedIds.length})
          </Text>
          <View style={styles.docChips}>
            {documents.map((doc) => {
              const checked = selectedIds.includes(doc.id);
              return (
                <Pressable
                  key={doc.id}
                  onPress={() => toggleDoc(doc.id)}
                  style={[
                    styles.docChip,
                    {
                      backgroundColor: checked ? palette.primarySoft : palette.secondaryCard,
                      borderColor: checked ? palette.primary : palette.border,
                    },
                  ]}
                >
                  <Text
                    numberOfLines={1}
                    style={{
                      color: checked ? palette.primary : palette.textSecondary,
                      fontSize: 11,
                      fontWeight: '600',
                    }}
                  >
                    {checked ? '✓ ' : ''}
                    {doc.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {error && <Text style={{ color: palette.error, fontSize: 12 }}>{error}</Text>}

          <Pressable
            onPress={handleGenerate}
            style={[styles.generateBtn, { backgroundColor: palette.primary }]}
          >
            <Text style={styles.generateText}>Generate Report</Text>
          </Pressable>
        </SurfaceCard>

        {/* Reports List */}
        <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
          Research Reports ({reports.length})
        </Text>

        <View style={styles.listGap}>
          {reports.map((rep) => (
            <SurfaceCard key={rep.id} style={styles.reportCard}>
              <View style={styles.reportTop}>
                <PillBadge
                  label={rep.mode === 'comparison' ? 'Comparison' : 'Synthesis'}
                  tone={rep.mode === 'comparison' ? 'primary' : 'success'}
                />
                <Text style={{ color: palette.textMuted, fontSize: 11 }}>
                  {rep.createdAt}
                </Text>
              </View>
              <Text style={[styles.reportTopic, { color: palette.textPrimary }]}>
                {rep.topic}
              </Text>
              <Text style={[styles.reportSummary, { color: palette.textSecondary }]}>
                {rep.executiveSummary}
              </Text>
              <View style={styles.findingsWrap}>
                {rep.findings.map((f) => (
                  <Text key={f} style={{ color: palette.textSecondary, fontSize: 12 }}>
                    • {f}
                  </Text>
                ))}
              </View>
            </SurfaceCard>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 18, paddingBottom: 32, gap: 16 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { fontSize: 22, fontWeight: '700' },
  subtitle: { fontSize: 12, marginTop: 2 },
  builder: { gap: 12 },
  modeRow: { flexDirection: 'row', gap: 8 },
  modeBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: 'center',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
  },
  label: { fontSize: 12, fontWeight: '600' },
  docChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  docChip: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    maxWidth: '100%',
  },
  generateBtn: {
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  generateText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  listGap: { gap: 12 },
  reportCard: { gap: 8 },
  reportTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reportTopic: { fontSize: 15, fontWeight: '700' },
  reportSummary: { fontSize: 12, lineHeight: 18 },
  findingsWrap: { gap: 4, marginTop: 4 },
});
