import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMobileWorkspace } from '../context/MobileWorkspaceContext';

interface SurfaceCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export const SurfaceCard: React.FC<SurfaceCardProps> = ({ children, style }) => {
  const { palette } = useMobileWorkspace();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.card,
          borderColor: palette.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

type BadgeTone = 'primary' | 'success' | 'warning' | 'error' | 'neutral';

export const PillBadge: React.FC<{ label: string; tone?: BadgeTone }> = ({
  label,
  tone = 'neutral',
}) => {
  const { palette } = useMobileWorkspace();

  const toneColors: Record<BadgeTone, { bg: string; fg: string }> = {
    primary: { bg: palette.primarySoft, fg: palette.primary },
    success: { bg: 'rgba(16, 185, 129, 0.14)', fg: palette.success },
    warning: { bg: 'rgba(245, 158, 11, 0.14)', fg: palette.warning },
    error: { bg: 'rgba(239, 68, 68, 0.14)', fg: palette.error },
    neutral: { bg: palette.secondaryCard, fg: palette.textSecondary },
  };

  return (
    <View style={[styles.badge, { backgroundColor: toneColors[tone].bg }]}>
      <Text style={[styles.badgeText, { color: toneColors[tone].fg }]}>{label}</Text>
    </View>
  );
};

export const ThemeToggleButton: React.FC = () => {
  const { theme, toggleTheme, palette } = useMobileWorkspace();
  return (
    <Pressable
      onPress={toggleTheme}
      accessibilityLabel="Toggle color theme"
      style={[
        styles.themeBtn,
        {
          backgroundColor: palette.card,
          borderColor: palette.border,
        },
      ]}
    >
      <Ionicons
        name={theme === 'light' ? 'moon-outline' : 'sunny-outline'}
        size={18}
        color={palette.textPrimary}
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  themeBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
