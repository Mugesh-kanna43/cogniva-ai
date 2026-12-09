import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  PillBadge,
  SurfaceCard,
  ThemeToggleButton,
} from '../../components/MobilePrimitives';
import { useMobileWorkspace } from '../../context/MobileWorkspaceContext';

export default function MobileAIChatScreen() {
  const {
    palette,
    collections,
    conversations,
    activeConversationId,
    createNewConversation,
    askQuestion,
    setMessageFeedback,
  } = useMobileWorkspace();

  const [prompt, setPrompt] = useState('');
  const [focusCollection, setFocusCollection] = useState('All');
  const [expandedCitationId, setExpandedCitationId] = useState<string | null>(null);

  const activeConversation = useMemo(
    () =>
      conversations.find((c) => c.id === activeConversationId) ?? conversations[0],
    [conversations, activeConversationId]
  );

  const handleSend = () => {
    if (!prompt.trim()) return;
    askQuestion(prompt, focusCollection);
    setPrompt('');
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: palette.background }]}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        {/* Top Bar */}
        <View style={[styles.header, { borderBottomColor: palette.border }]}>
          <View>
            <Text style={[styles.title, { color: palette.textPrimary }]}>
              AI Assistant
            </Text>
            <Text style={{ color: palette.success, fontSize: 11, fontWeight: '600' }}>
              ● Grounded RAG Citations
            </Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              onPress={createNewConversation}
              style={[
                styles.newChatBtn,
                { backgroundColor: palette.card, borderColor: palette.border },
              ]}
            >
              <Ionicons name="add" size={16} color={palette.primary} />
              <Text style={{ color: palette.textPrimary, fontSize: 12, fontWeight: '600' }}>
                New
              </Text>
            </Pressable>
            <ThemeToggleButton />
          </View>
        </View>

        {/* Collection Scope Strip */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scopeRow}
          style={styles.scopeScroll}
        >
          {['All', ...collections].map((col) => {
            const active = focusCollection === col;
            return (
              <Pressable
                key={col}
                onPress={() => setFocusCollection(col)}
                style={[
                  styles.scopeChip,
                  {
                    backgroundColor: active ? palette.primary : palette.card,
                    borderColor: active ? palette.primary : palette.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: active ? '#FFFFFF' : palette.textSecondary,
                    fontSize: 11,
                    fontWeight: '600',
                  }}
                >
                  {col}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Chat Thread */}
        <ScrollView
          contentContainerStyle={styles.chatList}
          showsVerticalScrollIndicator={false}
        >
          {!activeConversation || activeConversation.messages.length === 0 ? (
            <SurfaceCard style={styles.emptyCard}>
              <Ionicons name="sparkles-outline" size={26} color={palette.primary} />
              <Text style={[styles.emptyTitle, { color: palette.textPrimary }]}>
                Ask your documents anything
              </Text>
              <Text style={[styles.emptySub, { color: palette.textSecondary }]}>
                Answers show source filenames, page numbers, and quoted passages.
              </Text>
            </SurfaceCard>
          ) : (
            activeConversation.messages.map((msg) =>
              msg.role === 'user' ? (
                <View key={msg.id} style={styles.userRow}>
                  <View
                    style={[styles.userBubble, { backgroundColor: palette.primary }]}
                  >
                    <Text style={styles.userText}>{msg.content}</Text>
                  </View>
                </View>
              ) : (
                <SurfaceCard key={msg.id} style={styles.aiCard}>
                  <View style={styles.aiHeader}>
                    <Text style={[styles.aiLabel, { color: palette.textPrimary }]}>
                      AI Answer
                    </Text>
                    {msg.isGroundedMatch === false ? (
                      <PillBadge label="No Grounded Match" tone="warning" />
                    ) : (
                      <PillBadge
                        label={`${msg.confidence ?? 90}% confidence`}
                        tone="success"
                      />
                    )}
                  </View>

                  <Text style={[styles.aiContent, { color: palette.textPrimary }]}>
                    {msg.content}
                  </Text>

                  {msg.keyPoints && msg.keyPoints.length > 0 && (
                    <View style={styles.pointsWrap}>
                      {msg.keyPoints.map((pt) => (
                        <Text
                          key={pt}
                          style={[styles.pointText, { color: palette.textSecondary }]}
                        >
                          • {pt}
                        </Text>
                      ))}
                    </View>
                  )}

                  {msg.citations && msg.citations.length > 0 && (
                    <View
                      style={[
                        styles.citationsWrap,
                        { borderTopColor: palette.border },
                      ]}
                    >
                      <Text style={[styles.citationsTitle, { color: palette.textMuted }]}>
                        SOURCES ({msg.citations.length})
                      </Text>
                      {msg.citations.map((cit, idx) => {
                        const expanded = expandedCitationId === cit.id;
                        return (
                          <Pressable
                            key={cit.id}
                            onPress={() =>
                              setExpandedCitationId(expanded ? null : cit.id)
                            }
                            style={[
                              styles.citationCard,
                              {
                                backgroundColor: palette.secondaryCard,
                                borderColor: palette.border,
                              },
                            ]}
                          >
                            <View style={styles.citationTop}>
                              <Text
                                numberOfLines={1}
                                style={[
                                  styles.citationName,
                                  { color: palette.textPrimary },
                                ]}
                              >
                                [{idx + 1}] {cit.documentName}
                              </Text>
                              <Text style={{ color: palette.primary, fontSize: 11, fontWeight: '700' }}>
                                Page {cit.pageNumber}
                              </Text>
                            </View>
                            <Text
                              numberOfLines={expanded ? undefined : 2}
                              style={[
                                styles.citationExcerpt,
                                { color: palette.textSecondary },
                              ]}
                            >
                              “{cit.excerpt}”
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  )}

                  <View style={styles.feedbackRow}>
                    <Pressable
                      onPress={() =>
                        activeConversation &&
                        setMessageFeedback(activeConversation.id, msg.id, 'up')
                      }
                      style={[
                        styles.fbBtn,
                        msg.feedback === 'up' && { backgroundColor: 'rgba(16,185,129,0.14)' },
                      ]}
                    >
                      <Ionicons
                        name="thumbs-up-outline"
                        size={14}
                        color={msg.feedback === 'up' ? palette.success : palette.textSecondary}
                      />
                      <Text
                        style={{
                          fontSize: 11,
                          color:
                            msg.feedback === 'up' ? palette.success : palette.textSecondary,
                        }}
                      >
                        Helpful
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() =>
                        activeConversation &&
                        setMessageFeedback(activeConversation.id, msg.id, 'down')
                      }
                      style={[
                        styles.fbBtn,
                        msg.feedback === 'down' && { backgroundColor: 'rgba(239,68,68,0.14)' },
                      ]}
                    >
                      <Ionicons
                        name="thumbs-down-outline"
                        size={14}
                        color={msg.feedback === 'down' ? palette.error : palette.textSecondary}
                      />
                    </Pressable>
                  </View>
                </SurfaceCard>
              )
            )
          )}
        </ScrollView>

        {/* Bottom Floating Prompt Input */}
        <View
          style={[
            styles.inputDock,
            { backgroundColor: palette.card, borderTopColor: palette.border },
          ]}
        >
          <View
            style={[
              styles.inputPill,
              { backgroundColor: palette.secondaryCard, borderColor: palette.border },
            ]}
          >
            <TextInput
              value={prompt}
              onChangeText={setPrompt}
              placeholder="Ask a question about your documents..."
              placeholderTextColor={palette.textMuted}
              onSubmitEditing={handleSend}
              returnKeyType="send"
              style={[styles.inputField, { color: palette.textPrimary }]}
            />
            <Pressable
              onPress={handleSend}
              accessibilityLabel="Send question"
              style={[styles.sendBtn, { backgroundColor: palette.primary }]}
            >
              <Ionicons name="arrow-up" size={16} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  header: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontSize: 18, fontWeight: '700' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  newChatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  scopeScroll: { maxHeight: 46 },
  scopeRow: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    gap: 8,
    alignItems: 'center',
  },
  scopeChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  chatList: { padding: 18, gap: 14, paddingBottom: 24 },
  emptyCard: { alignItems: 'center', paddingVertical: 32, gap: 8 },
  emptyTitle: { fontSize: 15, fontWeight: '700' },
  emptySub: { fontSize: 12, textAlign: 'center', lineHeight: 18 },
  userRow: { alignItems: 'flex-end' },
  userBubble: {
    maxWidth: '84%',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  userText: { color: '#FFFFFF', fontSize: 13, lineHeight: 19 },
  aiCard: { gap: 10 },
  aiHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  aiLabel: { fontSize: 13, fontWeight: '700' },
  aiContent: { fontSize: 13, lineHeight: 20 },
  pointsWrap: { gap: 4 },
  pointText: { fontSize: 12, lineHeight: 18 },
  citationsWrap: { borderTopWidth: 1, paddingTop: 10, gap: 8 },
  citationsTitle: { fontSize: 10, fontWeight: '700' },
  citationCard: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    gap: 4,
  },
  citationTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  citationName: { fontSize: 12, fontWeight: '600', flex: 1 },
  citationExcerpt: { fontSize: 11, lineHeight: 16 },
  feedbackRow: { flexDirection: 'row', gap: 10, marginTop: 2 },
  fbBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  inputDock: {
    borderTopWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  inputPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 6,
    gap: 8,
  },
  inputField: { flex: 1, fontSize: 13, paddingVertical: 4 },
  sendBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
