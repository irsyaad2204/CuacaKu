
import React from 'react';

import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import {
  useTheme,
  useThemedStyles,
} from '../context/ThemeContext';

// ============================================
// HEADER
// ============================================

function Header({
  title,
  onAction,
  settings,
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.header}>

      <View style={styles.headerIcon}>
        <Ionicons
          name="partly-sunny"
          size={30}
          color={colors.primary}
        />
      </View>

      <Text
        numberOfLines={1}
        style={styles.headerTitle}
      >
        {title}
      </Text>

      <Pressable
        onPress={onAction}
        disabled={!onAction}
        style={styles.headerIcon}
        accessibilityLabel={
          settings ? 'Pengaturan' : 'Bagikan'
        }
      >
        <Ionicons
          name={
            settings
              ? 'settings-outline'
              : 'share-social-outline'
          }
          size={26}
          color={colors.primary}
        />
      </Pressable>

    </View>
  );
}

// ============================================
// SECTION HEADER
// ============================================

function SectionHeader({
  title,
  action,
  onPress,
}) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.sectionHeader}>

      <Text style={styles.sectionTitle}>
        {title}
      </Text>

      {!!action && (
        <Pressable
          onPress={onPress}
          disabled={!onPress}
          hitSlop={8}
        >
          <Text style={styles.sectionAction}>
            {action}
          </Text>
        </Pressable>
      )}

    </View>
  );
}

// ============================================
// API STATUS
// ============================================

function ApiStatus({ state }) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  if (!state) return null;

  const {
    loading,
    error,
    offline,
    stale,
    fromCache,
    updatedAt,
  } = state;

  const warning = Boolean(
    offline ||
    error ||
    stale ||
    fromCache
  );

  let message = '';

  if (offline) {
    message = fromCache
      ? 'Offline — menampilkan data tersimpan'
      : 'Tidak ada koneksi internet';

  } else if (loading) {
    message = 'Memperbarui informasi...';

  } else if (error) {
    message = fromCache
      ? 'Gagal memperbarui. Menampilkan data tersimpan.'
      : String(error.message || error);

  } else if (fromCache || stale) {
    message = 'Menampilkan data sebelumnya';

  } else if (updatedAt) {
    message = 'Data berhasil diperbarui';
  }

  if (!message) return null;

  const statusColor = warning
    ? colors.warning
    : colors.primary;

  const date = updatedAt
    ? new Date(updatedAt)
    : null;

  const timestamp =
    date && Number.isFinite(date.getTime())
      ? date.toLocaleString('id-ID', {
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'Asia/Jakarta',
        }) + ' WIB'
      : null;

  return (
    <View
      style={[
        styles.statusCard,
        warning && {
          backgroundColor:
            colors.warningBackground,
        },
      ]}
    >

      {loading && !offline ? (
        <ActivityIndicator
          size="small"
          color={statusColor}
        />
      ) : (
        <Ionicons
          name={
            warning
              ? 'information-circle-outline'
              : 'checkmark-circle-outline'
          }
          size={19}
          color={statusColor}
        />
      )}

      <View style={{ flex: 1 }}>

        <Text
          style={[
            styles.statusText,
            { color: statusColor },
          ]}
        >
          {message}
        </Text>

        {!!timestamp && (
          <Text style={styles.statusTime}>
            Terakhir diambil: {timestamp}
          </Text>
        )}

      </View>

    </View>
  );
}

// ============================================
// DETAIL ROW
// ============================================

function DetailRow({
  icon,
  label,
  title,
  value,
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  const heading = label || title;

  return (
    <View style={styles.detailRow}>

      {!!icon && (
        <View style={styles.detailIcon}>
          <Ionicons
            name={icon}
            size={22}
            color={colors.primary}
          />
        </View>
      )}

      <View style={{ flex: 1 }}>

        {!!heading && (
          <Text style={styles.detailLabel}>
            {heading}
          </Text>
        )}

        <Text style={styles.detailValue}>
          {value ?? '—'}
        </Text>

      </View>

    </View>
  );
}

// ============================================
// MENU ITEM
// ============================================

function MenuItem({
  icon,
  title,
  subtitle,
  onPress,
  disabled = false,
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || !onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.menuCard,
        pressed && {
          opacity: 0.8,
          transform: [{ scale: 0.99 }],
        },
        disabled && {
          opacity: 0.5,
        },
      ]}
    >

      <View style={styles.menuIcon}>
        <Ionicons
          name={icon || 'information-circle-outline'}
          size={25}
          color={colors.primary}
        />
      </View>

      <View style={styles.menuContent}>

        <Text style={styles.menuTitle}>
          {title}
        </Text>

        {!!subtitle && (
          <Text style={styles.menuSubtitle}>
            {subtitle}
          </Text>
        )}

      </View>

      <Ionicons
        name="chevron-forward"
        size={20}
        color={colors.muted}
      />

    </Pressable>
  );
}

// ============================================
// DYNAMIC STYLES
// ============================================

function createStyles(colors) {
  return StyleSheet.create({

    // HEADER

    header: {
      height: 64,
      paddingHorizontal: 18,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.background,
    },

    headerTitle: {
      flex: 1,
      fontSize: 20,
      fontWeight: '800',
      textAlign: 'center',
      color: colors.text,
    },

    headerIcon: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },

    // SECTION HEADER

    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 10,
      marginTop: 10,
      marginBottom: 5,
    },

    sectionTitle: {
      flex: 1,
      fontSize: 16,
      fontWeight: '700',
      color: colors.text,
    },

    sectionAction: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.primary,
    },

    // API STATUS

    statusCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 9,
      padding: 12,
      borderRadius: 11,
      backgroundColor: colors.surfaceSecondary,
    },

    statusText: {
      fontSize: 11,
      fontWeight: '600',
      lineHeight: 17,
    },

    statusTime: {
      color: colors.muted,
      fontSize: 10,
      marginTop: 3,
      lineHeight: 16,
    },

    // DETAIL ROW

    detailRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 10,
    },

    detailIcon: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center',
      justifyContent: 'center',
    },

    detailLabel: {
      color: colors.muted,
      fontSize: 11,
      marginBottom: 4,
    },

    detailValue: {
      color: colors.text,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 21,
    },

    // MENU ITEM

    menuCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 13,
      padding: 15,
      minHeight: 76,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },

    menuIcon: {
      width: 45,
      height: 45,
      borderRadius: 13,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center',
      justifyContent: 'center',
    },

    menuContent: {
      flex: 1,
      gap: 5,
    },

    menuTitle: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '700',
    },

    menuSubtitle: {
      color: colors.muted,
      fontSize: 11,
      lineHeight: 17,
    },

  });
}

// ============================================
// EXPORT COMPONENTS
// ============================================

export {
  SectionHeader,
  ApiStatus,
  Header,
  DetailRow,
  MenuItem,
};
