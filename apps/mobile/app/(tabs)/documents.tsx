import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  PillBadge,
  SurfaceCard,
  ThemeToggleButton,
} from '../../components/MobilePrimitives';
import { useMobileWorkspace } from '../../context/MobileWorkspaceContext';
import type { DocumentFileType, MobileDocumentItem } from '../../types/mobile';

const FILE_TYPES: Array<'ALL' | DocumentFileType> = ['ALL', 'PDF', 'DOCX', 'TXT'];

export default function MobileDocumentsScreen() {
  const {
    palette,
    documents,
    uploadProgress,
    pickAndUploadDocument,
    deleteDocument,
  } = useMobileWorkspace();
  const router = useRouter();

  const [query, setQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'ALL' | DocumentFileType>('ALL');
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null
  );
  const [previewDoc, setPreviewDoc] = useState<MobileDocumentItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents.filter((doc) => {
      const matchesType = selectedType === 'ALL' || doc.fileType === selectedType;
      const matchesQuery =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.collection.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [documents, query, selectedType]);

  const handleUploadPress = async () => {
    const res = await pickAndUploadDocument();
    if (res.cancelled) return;
    if (res.ok && res.fileName) {
      setNotice({ tone: 'success', text: `Uploaded "${res.fileName}".` });
    } else if (res.error) {
      setNotice({ tone: 'error', text: res.error });
    }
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
              Documents
            </Text>
            <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
              {documents.length} files in workspace
            </Text>
          </View>
          <View style={styles.headerRight}>
            <ThemeToggleButton />
            <Pressable
              onPress={() => void handleUploadPress()}
              style={[styles.uploadBtn, { backgroundColor: palette.primary }]}
            >
              <Ionicons name="cloud-upload-outline" size={16} color="#FFFFFF" />
              <Text style={styles.uploadBtnText}>Upload</Text>
            </Pressable>
          </View>
        </View>

        {uploadProgress !== null && (
          <SurfaceCard style={styles.progressCard}>
            <Text style={[styles.progressText, { color: palette.textPrimary }]}>
              Preparing document... {uploadProgress}%
            </Text>
            <View
              style={[styles.progressTrack, { backgroundColor: palette.secondaryCard }]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor: palette.primary,
                    width: `${uploadProgress}%`,
                  },
                ]}
              />
            </View>
          </SurfaceCard>
        )}

        {notice && (
          <SurfaceCard style={styles.noticeCard}>
            <Text
              style={{
                color: notice.tone === 'success' ? palette.success : palette.error,
                fontSize: 12,
                fontWeight: '600',
              }}
            >
              {notice.text}
            </Text>
          </SurfaceCard>
        )}

        {/* Search + Type Filter */}
        <View
          style={[
            styles.searchBox,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <Ionicons name="search-outline" size={16} color={palette.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search documents..."
            placeholderTextColor={palette.textMuted}
            style={[styles.searchInput, { color: palette.textPrimary }]}
          />
        </View>

        <View style={styles.filterRow}>
          {FILE_TYPES.map((type) => {
            const active = selectedType === type;
            return (
              <Pressable
                key={type}
                onPress={() => setSelectedType(type)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active ? palette.primary : palette.card,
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
                  {type === 'ALL' ? 'All' : type}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Document List */}
        <View style={styles.listGap}>
          {filtered.map((doc) => (
            <Pressable key={doc.id} onPress={() => setPreviewDoc(doc)}>
              <SurfaceCard style={styles.docCard}>
                <View style={styles.docTop}>
                  <View
                    style={[
                      styles.fileTag,
                      { backgroundColor: palette.primarySoft },
                    ]}
                  >
                    <Text style={{ color: palette.primary, fontSize: 10, fontWeight: '700' }}>
                      {doc.fileType}
                    </Text>
                  </View>
                  <PillBadge
                    label={doc.status}
                    tone={doc.status === 'Indexed' ? 'success' : 'warning'}
                  />
                </View>
                <Text style={[styles.docTitle, { color: palette.textPrimary }]}>
                  {doc.name}
                </Text>
                <Text style={[styles.docMeta, { color: palette.textSecondary }]}>
                  {doc.collection} • {doc.pages} pages • {doc.sizeLabel}
                </Text>
              </SurfaceCard>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      {/* Document Preview Modal */}
      <Modal
        visible={Boolean(previewDoc)}
        animationType="slide"
        transparent
        onRequestClose={() => setPreviewDoc(null)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalSheet,
              {
                backgroundColor: palette.card,
                borderColor: palette.border,
              },
            ]}
          >
            {previewDoc && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.modalHeader}>
                  <PillBadge label={`${previewDoc.fileType} Document`} tone="primary" />
                  <Pressable onPress={() => setPreviewDoc(null)}>
                    <Ionicons name="close" size={22} color={palette.textSecondary} />
                  </Pressable>
                </View>

                <Text style={[styles.modalTitle, { color: palette.textPrimary }]}>
                  {previewDoc.name}
                </Text>
                <Text style={[styles.modalSub, { color: palette.textSecondary }]}>
                  {previewDoc.collection} • {previewDoc.pages} pages • {previewDoc.sizeLabel}
                </Text>

                <Text style={[styles.sectionLabel, { color: palette.textMuted }]}>
                  SUMMARY
                </Text>
                <Text style={[styles.bodyText, { color: palette.textPrimary }]}>
                  {previewDoc.summary}
                </Text>

                <Text style={[styles.sectionLabel, { color: palette.textMuted }]}>
                  EXCERPT
                </Text>
                <View
                  style={[
                    styles.excerptBox,
                    {
                      backgroundColor: palette.secondaryCard,
                      borderColor: palette.border,
                    },
                  ]}
                >
                  <Text style={{ color: palette.textSecondary, fontSize: 12, lineHeight: 18 }}>
                    {previewDoc.previewExcerpt}
                  </Text>
                </View>

                <View style={styles.modalActions}>
                  <Pressable
                    onPress={() => {
                      setPreviewDoc(null);
                      router.push('/(tabs)/chat');
                    }}
                    style={[styles.modalPrimaryBtn, { backgroundColor: palette.primary }]}
                  >
                    <Text style={styles.modalPrimaryText}>Ask AI</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      deleteDocument(previewDoc.id);
                      setPreviewDoc(null);
                    }}
                    style={[
                      styles.modalDeleteBtn,
                      { borderColor: palette.error },
                    ]}
                  >
                    <Text style={{ color: palette.error, fontSize: 13, fontWeight: '600' }}>
                      Delete
                    </Text>
                  </Pressable>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 18, paddingBottom: 32, gap: 14 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontSize: 22, fontWeight: '700' },
  subtitle: { fontSize: 12, marginTop: 2 },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  uploadBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  progressCard: { padding: 12 },
  progressText: { fontSize: 12, fontWeight: '600', marginBottom: 8 },
  progressTrack: { height: 6, borderRadius: 999, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 999 },
  noticeCard: { padding: 12 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchInput: { flex: 1, fontSize: 13 },
  filterRow: { flexDirection: 'row', gap: 8 },
  filterChip: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  listGap: { gap: 10 },
  docCard: { padding: 14, gap: 6 },
  docTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fileTag: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  docTitle: { fontSize: 14, fontWeight: '600', marginTop: 2 },
  docMeta: { fontSize: 12 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    padding: 20,
    maxHeight: '82%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: { fontSize: 16, fontWeight: '700', marginTop: 12 },
  modalSub: { fontSize: 12, marginTop: 4 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 6,
  },
  bodyText: { fontSize: 13, lineHeight: 20 },
  excerptBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 20 },
  modalPrimaryBtn: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalPrimaryText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  modalDeleteBtn: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 12,
    alignItems: 'center',
  },
});
