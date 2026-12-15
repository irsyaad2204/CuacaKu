
import React from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import {
  SectionHeader,
  ApiStatus,
} from '../components/Common';

import {
  EarthquakeCard,
  ReportButton,
} from '../components/EarthquakeCard';

import EpicenterLocation from
  '../components/EpicenterLocation';

import {
  useTheme,
  useThemedStyles,
} from '../context/ThemeContext';

const MODES = [
  {
    id: 'latest',
    label: 'Terkini',
  },
  {
    id: 'major',
    label: 'M ≥ 5.0',
  },
  {
    id: 'felt',
    label: 'Dirasakan',
  },
];

// ==============================================
// EARTHQUAKE SCREEN
// ==============================================

export default function EarthquakeScreen({
  earthquake,
  earthquakes = [],
  state,
  mode,
  setMode,
  onRefresh,
  onSelect,
}) {
  const { colors } = useTheme();

  const styles = useThemedStyles(createStyles);

  return (
    <>
      {/* EARTHQUAKE FILTER */}

      <View style={styles.filterContainer}>

        <View style={styles.tabs}>
          {MODES.map(item => {
            const active = mode === item.id;

            return (
              <Pressable
                key={item.id}
                onPress={() => setMode(item.id)}
                style={[
                  styles.tab,
                  active && styles.activeTab,
                ]}
              >
                <Text
                  style={[
                    styles.tabText,
                    active && styles.activeTabText,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          style={styles.refreshButton}
          onPress={onRefresh}
          disabled={state?.loading}
          accessibilityLabel="Perbarui data gempa"
        >
          <Ionicons
            name="refresh-outline"
            size={23}
            color={colors.primary}
          />
        </Pressable>

      </View>

      {/* API STATUS */}

      {state && <ApiStatus state={state} />}

      {/* EARTHQUAKE INFORMATION */}

      {!!earthquake ? (
        <>
          <EarthquakeCard
            earthquake={earthquake}
            interactive={true}
          />

          {/* EARTHQUAKE DETAILS */}

          <SectionHeader
            title="Informasi Gempa Bumi"
          />

          <View style={styles.detailCard}>

            <InformationRow
              icon="location-outline"
              label="Wilayah"
              value={earthquake.Wilayah}
            />

            <View style={styles.separator} />

            <EpicenterLocation
              earthquake={earthquake}
            />

            <View style={styles.separator} />

            <InformationRow
              icon="water-outline"
              label="Potensi Tsunami"
              value={
                earthquake.Potensi ||
                'Informasi potensi tsunami tidak tersedia.'
              }
            />

            {!!earthquake.Dirasakan && (
              <>
                <View style={styles.separator} />

                <InformationRow
                  icon="pulse-outline"
                  label="Dirasakan"
                  value={earthquake.Dirasakan}
                />
              </>
            )}

          </View>

          {/* REPORT BUTTON */}

          <ReportButton
            earthquake={earthquake}
          />

        </>
      ) : (
        !state?.loading && (
          <View style={styles.emptyCard}>
            <Ionicons
              name="information-circle-outline"
              size={45}
              color={colors.muted}
            />

            <Text style={styles.emptyTitle}>
              Data gempa belum tersedia
            </Text>

            <Text style={styles.emptyText}>
              Perbarui data untuk mengambil
              informasi terbaru dari BMKG.
            </Text>

            <Pressable
              style={styles.retryButton}
              onPress={onRefresh}
            >
              <Text style={styles.retryText}>
                Perbarui Data
              </Text>
            </Pressable>
          </View>
        )
      )}

      {/* EARTHQUAKE HISTORY */}

      {mode !== 'latest' &&
        earthquakes.length > 0 && (
          <>
            <SectionHeader
              title="Riwayat Gempa Bumi"
            />

            {earthquakes.map((item, index) => {
              const selected =
                item === earthquake ||
                (
                  !!item.DateTime &&
                  item.DateTime === earthquake?.DateTime &&
                  item.Coordinates === earthquake?.Coordinates
                );

              return (
                <Pressable
                  key={
                    `${item.DateTime || item.Tanggal}-${index}`
                  }
                  onPress={() => onSelect(item)}
                  style={[
                    styles.historyCard,
                    selected &&
                      styles.selectedHistoryCard,
                  ]}
                >
                  <View style={styles.magnitudeBox}>

                    <Text style={styles.magnitudeLabel}>
                      Magnitudo
                    </Text>

                    <Text style={styles.magnitudeValue}>
                      {item.Magnitude || '—'}
                    </Text>

                  </View>

                  <View style={styles.historyContent}>

                    <Text style={styles.historyTitle}>
                      {item.Wilayah ||
                        'Wilayah tidak tersedia'}
                    </Text>

                    <Text style={styles.historyDate}>
                      {item.Tanggal || ''}
                      {' · '}
                      {item.Jam || ''}
                    </Text>

                    <Text style={styles.historyDate}>
                      Kedalaman: {item.Kedalaman || '—'}
                    </Text>

                  </View>

                  <Ionicons
                    name={
                      selected
                        ? 'checkmark-circle'
                        : 'chevron-forward'
                    }
                    size={21}
                    color={colors.primary}
                  />

                </Pressable>
              );
            })}
          </>
        )}

      {/* DATA SOURCE */}

      <Text style={styles.source}>
        Sumber: Badan Meteorologi, Klimatologi,
        dan Geofisika (BMKG).
        Informasi ini bukan pengganti sistem
        peringatan darurat resmi.
      </Text>

    </>
  );
}

// ==============================================
// INFORMATION ROW
// ==============================================

function InformationRow({
  icon,
  label,
  value,
}) {
  const { colors } = useTheme();

  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.informationRow}>

      <View style={styles.iconBox}>
        <Ionicons
          name={icon}
          size={24}
          color={colors.primary}
        />
      </View>

      <View style={{ flex: 1 }}>

        <Text style={styles.informationLabel}>
          {label}
        </Text>

        <Text style={styles.informationValue}>
          {value || 'Tidak tersedia'}
        </Text>

      </View>

    </View>
  );
}

// ==============================================
// DYNAMIC STYLES
// ==============================================

function createStyles(colors) {
  return StyleSheet.create({
    filterContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 9,
    },

    tabs: {
      flex: 1,
      flexDirection: 'row',
      backgroundColor: colors.surface,
      borderRadius: 13,
      padding: 4,
      gap: 4,
      borderWidth: 1,
      borderColor: colors.border,
    },

    tab: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      borderRadius: 9,
    },

    activeTab: {
      backgroundColor: colors.activeTab,
    },

    tabText: {
      color: colors.muted,
      fontSize: 12,
      fontWeight: '600',
    },

    activeTabText: {
      color: '#FFFFFF',
    },

    refreshButton: {
      width: 43,
      height: 43,
      borderRadius: 11,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center',
      justifyContent: 'center',
    },

    detailCard: {
      backgroundColor: colors.surface,
      borderRadius: 15,
      padding: 16,
      gap: 15,
      borderWidth: 1,
      borderColor: colors.border,
    },

    informationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },

    iconBox: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center',
      justifyContent: 'center',
    },

    informationLabel: {
      color: colors.muted,
      fontSize: 11,
      marginBottom: 5,
    },

    informationValue: {
      color: colors.text,
      fontSize: 13,
      fontWeight: '600',
      lineHeight: 21,
    },

    separator: {
      height: 1,
      backgroundColor: colors.border,
    },

    historyCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      padding: 13,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 11,
    },

    selectedHistoryCard: {
      borderColor: colors.primary,
      backgroundColor: colors.surfaceSecondary,
    },

    magnitudeBox: {
      minWidth: 67,
      minHeight: 67,
      borderRadius: 12,
      backgroundColor: colors.surfaceSecondary,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 8,
    },

    magnitudeLabel: {
      color: colors.muted,
      fontSize: 9,
    },

    magnitudeValue: {
      color: colors.primary,
      fontSize: 25,
      fontWeight: '800',
      marginTop: 3,
    },

    historyContent: {
      flex: 1,
      gap: 5,
    },

    historyTitle: {
      color: colors.text,
      fontSize: 12,
      fontWeight: '700',
      lineHeight: 18,
    },

    historyDate: {
      color: colors.muted,
      fontSize: 10,
      lineHeight: 15,
    },

    emptyCard: {
      backgroundColor: colors.surface,
      borderRadius: 15,
      padding: 25,
      alignItems: 'center',
      gap: 12,
    },

    emptyTitle: {
      color: colors.text,
      fontWeight: '700',
      fontSize: 15,
    },

    emptyText: {
      color: colors.muted,
      fontSize: 12,
      lineHeight: 19,
      textAlign: 'center',
    },

    retryButton: {
      backgroundColor: colors.activeTab,
      borderRadius: 10,
      paddingHorizontal: 20,
      paddingVertical: 12,
    },

    retryText: {
      color: '#FFFFFF',
      fontWeight: '700',
      fontSize: 12,
    },

    source: {
      color: colors.muted,
      fontSize: 10,
      lineHeight: 17,
      textAlign: 'center',
      marginVertical: 10,
    },
  });
}
