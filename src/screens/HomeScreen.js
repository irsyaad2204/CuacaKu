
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
  WeatherCard,
} from '../components/WeatherCard';

import {
  EarthquakeCard,
  ReportButton,
} from '../components/EarthquakeCard';

import EarthquakeSyncStatus from
  '../components/EarthquakeSyncStatus';

import LoadingSkeleton from
  '../components/LoadingSkeleton';

import {
  useTheme,
  useThemedStyles,
} from '../context/ThemeContext';

// ============================================
// HOME SCREEN
// ============================================

export default function HomeScreen({
  weather,
  earthquake,
  location,
  weatherState,
  earthquakeState,
  onWeather,
  onEarthquake,
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  const weatherLoading =
    weatherState?.loading &&
    weatherState?.data == null;

  const earthquakeLoading =
    earthquakeState?.loading &&
    !earthquake;

  return (
    <>
      {/* WEATHER INFORMATION */}

      {weatherLoading ? (
        <LoadingSkeleton type="weather" />
      ) : (
        <>
          {weatherState && (
            <ApiStatus state={weatherState} />
          )}

          <Pressable onPress={onWeather}>
            <WeatherCard
              weather={weather}
              location={location}
            />
          </Pressable>
        </>
      )}

      {/* WEATHER DETAIL */}

      <Pressable
        style={styles.detailButton}
        onPress={onWeather}
      >
        <Ionicons
          name="partly-sunny-outline"
          size={21}
          color={colors.primary}
        />

        <Text style={styles.detailButtonText}>
          Lihat Prakiraan Cuaca
        </Text>

        <Ionicons
          name="chevron-forward"
          size={19}
          color={colors.primary}
        />
      </Pressable>

      {/* EARTHQUAKE SECTION */}

      <SectionHeader
        title="Gempa Bumi Terkini"
        action="Selengkapnya"
        onPress={onEarthquake}
      />

      {earthquakeState && (
        <ApiStatus state={earthquakeState} />
      )}

      <EarthquakeSyncStatus
        state={earthquakeState}
      />

      {/* EARTHQUAKE INFORMATION */}

      {earthquakeLoading ? (
        <LoadingSkeleton type="earthquake" />
      ) : earthquake ? (
        <>
          <Pressable onPress={onEarthquake}>
            <EarthquakeCard
              earthquake={earthquake}
              interactive={false}
            />
          </Pressable>

          <View style={styles.locationCard}>
            <View style={styles.iconBox}>
              <Ionicons
                name="location-outline"
                size={25}
                color={colors.primary}
              />
            </View>

            <View style={styles.locationContent}>
              <Text style={styles.locationLabel}>
                Lokasi Gempa Bumi
              </Text>

              <Text style={styles.locationText}>
                {earthquake.Wilayah ||
                  'Lokasi tidak tersedia'}
              </Text>
            </View>
          </View>

          {!!earthquake.Dirasakan && (
            <View style={styles.locationCard}>
              <View style={styles.iconBox}>
                <Ionicons
                  name="pulse-outline"
                  size={24}
                  color={colors.primary}
                />
              </View>

              <View style={styles.locationContent}>
                <Text style={styles.locationLabel}>
                  Dirasakan
                </Text>

                <Text style={styles.locationText}>
                  {earthquake.Dirasakan}
                </Text>
              </View>
            </View>
          )}

          <ReportButton
            earthquake={earthquake}
          />
        </>
      ) : (
        <View style={styles.emptyCard}>
          <Ionicons
            name="pulse-outline"
            size={43}
            color={colors.muted}
          />

          <Text style={styles.emptyTitle}>
            Informasi gempa belum tersedia
          </Text>

          <Text style={styles.emptyDescription}>
            Data terbaru belum berhasil diperoleh.
            Periksa koneksi internet dan perbarui
            informasi dari BMKG.
          </Text>

          <Pressable
            style={styles.detailButton}
            onPress={onEarthquake}
          >
            <Text style={styles.detailButtonText}>
              Buka Halaman Gempa
            </Text>

            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.primary}
            />
          </Pressable>
        </View>
      )}

      {/* SOURCE INFORMATION */}

      <View style={styles.sourceContainer}>
        <Ionicons
          name="shield-checkmark-outline"
          size={19}
          color={colors.muted}
        />

        <Text style={styles.sourceText}>
          Informasi cuaca dan gempa bersumber dari
          Badan Meteorologi, Klimatologi, dan
          Geofisika (BMKG).
        </Text>
      </View>

      <Text style={styles.disclaimer}>
        CuacaKu bukan pengganti layanan
        peringatan darurat resmi.
      </Text>
    </>
  );
}

// ============================================
// DYNAMIC STYLES
// ============================================

function createStyles(colors) {
  return StyleSheet.create({
    detailButton: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: 12,
      padding: 14,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
    },

    detailButtonText: {
      flex: 1,
      color: colors.primary,
      fontWeight: '600',
      fontSize: 13,
    },

    locationCard: {
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 14,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },

    iconBox: {
      width: 44,
      height: 44,
      backgroundColor: colors.surfaceSecondary,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },

    locationContent: {
      flex: 1,
      gap: 5,
    },

    locationLabel: {
      fontSize: 11,
      color: colors.muted,
    },

    locationText: {
      color: colors.text,
      fontSize: 13,
      fontWeight: '600',
      lineHeight: 21,
    },

    emptyCard: {
      backgroundColor: colors.surface,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      padding: 25,
      gap: 13,
    },

    emptyTitle: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '700',
      textAlign: 'center',
    },

    emptyDescription: {
      color: colors.muted,
      fontSize: 12,
      lineHeight: 20,
      textAlign: 'center',
    },

    sourceContainer: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'center',
      gap: 8,
      paddingHorizontal: 10,
      marginTop: 10,
    },

    sourceText: {
      flex: 1,
      color: colors.muted,
      fontSize: 10,
      lineHeight: 17,
    },

    disclaimer: {
      color: colors.muted,
      fontSize: 10,
      lineHeight: 17,
      textAlign: 'center',
      marginBottom: 10,
    },
  });
}
