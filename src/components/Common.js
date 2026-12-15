import React from 'react';
import {
  View, Text, Pressable, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import styles from '../styles/appStyles';
import { useAppStyles } from '../styles/appStyles';

import {
  useTheme,
} from '../context/ThemeContext';
function SectionHeader({ title, action, onPress }) {
  const styles = useAppStyles();
const { colors: COLORS } = useTheme();
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>
        {title}
      </Text>

      {!!action && (
        <Pressable onPress={onPress}>
          <Text style={styles.sectionAction}>
            {action}
          </Text>
        </Pressable>
      )}
    </View>
  );
}


function ApiStatus({ state }) {
  if (state.loading) {
    return (
      <View style={styles.statusBox}>
        <ActivityIndicator
          color={COLORS.primary}
        />

        <Text style={styles.mutedText}>
          {state.offline
            ? 'Memeriksa data tersimpan...'
            : 'Memperbarui data BMKG...'}
        </Text>
      </View>
    );
  }

  if (state.fromCache || state.stale) {
    return (
      <View
        style={{
          backgroundColor: '#FFF4DF',
          padding: 13,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: '#F4DBAA',
          gap: 7,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Ionicons
            name="time-outline"
            color="#A76510"
            size={21}
          />

          <Text
            style={{
              color: '#A76510',
              fontWeight: '700',
              fontSize: 12,
            }}
          >
            Menampilkan data tersimpan
          </Text>
        </View>

        <Text
          style={{
            color: '#A76510',
            fontSize: 11,
            lineHeight: 18,
          }}
        >
          Terakhir diambil:{' '}
          {state.updatedAt
            ? new Date(state.updatedAt)
                .toLocaleString('id-ID')
            : 'Tidak diketahui'}
        </Text>

        <Text
          style={{
            color: '#A76510',
            fontSize: 11,
            lineHeight: 18,
          }}
        >
          {state.error ||
            'Informasi terbaru belum dapat diverifikasi.'}
        </Text>
      </View>
    );
  }

  if (state.error) {
    return (
      <View style={styles.errorBox}>
        <Text style={styles.errorText}>
          {state.error}
        </Text>
      </View>
    );
  }

  return null;
}

function Header({ title, onAction, settings }) {
  return (
    <View style={styles.header}>
      <View style={styles.logo}>
        <Ionicons
          name="partly-sunny"
          color={COLORS.primary}
          size={25}
        />
      </View>

      <Text style={styles.headerTitle}>
        {title}
      </Text>

      <Pressable
        onPress={onAction}
        style={styles.headerButton}
      >
        <Ionicons
          name={
            settings
              ? 'settings-outline'
              : 'share-social-outline'
          }
          size={23}
          color={COLORS.primary}
        />
      </Pressable>
    </View>
  );
}

function DetailRow({ icon, value }) {
  return (
    <View style={styles.detailRow}>
      <Ionicons
        name={icon}
        size={22}
        color={COLORS.primary}
      />

      <Text style={styles.detailText}>
        {value || '—'}
      </Text>
    </View>
  );
}

function MenuItem({ icon, title, subtitle, onPress }) {
  return (
    <Pressable
      style={styles.menuCard}
      onPress={onPress}
    >
      <View style={styles.menuIcon}>
        <Ionicons
          name={icon}
          size={24}
          color={COLORS.primary}
        />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.dailyTitle}>
          {title}
        </Text>

        <Text style={styles.dailySubtitle}>
          {subtitle}
        </Text>
      </View>

      <Ionicons
        name="chevron-forward"
        size={18}
        color={COLORS.muted}
      />
    </Pressable>
  );
}


export {
  SectionHeader,
  ApiStatus,
  Header,
  DetailRow,
  MenuItem,
};
