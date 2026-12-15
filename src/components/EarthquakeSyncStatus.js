
import React, { useState } from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import {
  useTheme,
  useThemedStyles,
} from '../context/ThemeContext';

import OfficialInfoScreen from
  '../screens/OfficialInfoScreen';

export default function EarthquakeSyncStatus({
  state,
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  const [visible, setVisible] = useState(false);

  const unavailable = Boolean(
    state?.offline ||
    state?.error ||
    state?.stale
  );

  const color = unavailable
    ? colors.warning
    : colors.primary;

  const status = state?.offline
    ? 'Offline'
    : state?.loading
      ? 'Memperbarui data'
      : unavailable
        ? 'Data belum diperbarui'
        : state?.updatedAt
          ? 'Data BMKG berhasil diambil'
          : 'Data belum tersedia';

  const updated = state?.updatedAt
    ? new Date(state.updatedAt).toLocaleString(
        'id-ID',
        {
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          timeZone: 'Asia/Jakarta',
        }
      ) + ' WIB'
    : 'Belum tersedia';

  return (
    <>
      <View style={styles.container}>

        <View style={styles.statusRow}>
          {state?.loading && !state?.offline ? (
            <ActivityIndicator
              size="small"
              color={color}
            />
          ) : (
            <Ionicons
              name={
                unavailable
                  ? 'information-circle-outline'
                  : 'sync-outline'
              }
              size={20}
              color={color}
            />
          )}

          <Text style={[
            styles.status,
            { color },
          ]}>
            {status}
          </Text>
        </View>

        <Text style={styles.timestamp}>
          Terakhir diambil: {updated}
        </Text>

        <Text style={styles.timestamp}>
          Pembaruan otomatis setiap 60 detik
          saat aplikasi aktif.
        </Text>

        <Pressable
          style={styles.button}
          onPress={() => setVisible(true)}
        >
          <Ionicons
            name="pulse-outline"
            size={22}
            color={colors.primary}
          />

          <Text style={styles.buttonText}>
            Lihat Katalog Gempa Real-time
          </Text>

          <Ionicons
            name="chevron-forward"
            size={18}
            color={colors.primary}
          />
        </Pressable>

      </View>

      {visible && (
        <OfficialInfoScreen
          type="earthquake"
          onClose={() => setVisible(false)}
        />
      )}
    </>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    container: {
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 15,
      gap: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },

    statusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },

    status: {
      flex: 1,
      fontSize: 12,
      fontWeight: '700',
    },

    timestamp: {
      color: colors.muted,
      fontSize: 11,
      lineHeight: 18,
    },

    button: {
      backgroundColor: colors.surfaceSecondary,
      padding: 12,
      borderRadius: 10,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 5,
    },

    buttonText: {
      flex: 1,
      color: colors.primary,
      fontSize: 12,
      fontWeight: '600',
    },
  });
}
