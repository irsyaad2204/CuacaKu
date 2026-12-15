
import React, { useState } from 'react';
import EarthquakeReport from './EarthquakeReport';
import {
  View,
  Text,
  Image,
  Pressable,
  Alert,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { WeatherMetric } from './WeatherCard';

import EpicenterMap from './EpicenterMap';

import { openURL } from '../utils/links';

import { COLORS } from '../constants/colors';

import styles from '../styles/appStyles';
import { useAppStyles } from '../styles/appStyles';

// ================================================
// OFFICIAL BMKG SHAKEMAP
// ================================================

export function EarthquakeMap({ file }) {
  const styles = useAppStyles();

  const [failed, setFailed] = useState(false);

  const valid =
    typeof file === 'string' &&
    /^[\w.-]+\.(jpg|jpeg|png)$/i.test(file);

  if (!valid || failed) {
    return (
      <View style={styles.mapEmpty}>
        <Ionicons
          name="map-outline"
          size={42}
          color="#E6F9FF"
        />

        <Text style={styles.mapEmptyText}>
          Peta guncangan belum tersedia
        </Text>
      </View>
    );
  }

  return (
    <Image
      source={{
        uri: `https://cdn.bmkg.go.id/${file}`,
      }}
      style={styles.mapImage}
      resizeMode="contain"
      onError={() => setFailed(true)}
    />
  );
}

// ================================================
// EARTHQUAKE CARD
// ================================================

export function EarthquakeCard({
  earthquake,
  interactive = false,
}) {
  const styles = useAppStyles();

  const [mapMode, setMapMode] =
    useState('interactive');

  const showInteractive =
    interactive && mapMode === 'interactive';

  return (
    <View style={styles.earthquakeCard}>

      {/* MAP SELECTOR */}

      {interactive && (
        <View style={localStyles.mapSelector}>
          <Pressable
            onPress={() =>
              setMapMode('interactive')
            }
            style={[
              localStyles.mapTab,
              mapMode === 'interactive' &&
                localStyles.mapTabActive,
            ]}
          >
            <Ionicons
              name="map-outline"
              size={17}
              color={
                mapMode === 'interactive'
                  ? '#FFFFFF'
                  : COLORS.primary
              }
            />

            <Text
              style={[
                localStyles.mapTabText,
                mapMode === 'interactive' &&
                  localStyles.mapTabTextActive,
              ]}
            >
              Peta Interaktif
            </Text>
          </Pressable>

          <Pressable
            onPress={() =>
              setMapMode('shakemap')
            }
            style={[
              localStyles.mapTab,
              mapMode === 'shakemap' &&
                localStyles.mapTabActive,
            ]}
          >
            <Ionicons
              name="pulse-outline"
              size={17}
              color={
                mapMode === 'shakemap'
                  ? '#FFFFFF'
                  : COLORS.primary
              }
            />

            <Text
              style={[
                localStyles.mapTabText,
                mapMode === 'shakemap' &&
                  localStyles.mapTabTextActive,
              ]}
            >
              ShakeMap
            </Text>
          </Pressable>
        </View>
      )}

      {/* MAP CONTENT */}

      {showInteractive ? (
        <EpicenterMap
          earthquake={earthquake}
        />
      ) : (
        <>
          <EarthquakeMap
            key={
              earthquake?.Shakemap || 'empty'
            }
            file={earthquake?.Shakemap}
          />

          <Text style={localStyles.mapSource}>
            Peta guncangan resmi BMKG
          </Text>
        </>
      )}

      {/* EARTHQUAKE METRICS */}

      <View style={styles.earthquakeMetrics}>
        <WeatherMetric
          icon="time-outline"
          value={earthquake?.Tanggal || '—'}
          label={earthquake?.Jam || 'Waktu'}
          color="#FFE58B"
        />

        <WeatherMetric
          icon="pulse-outline"
          value={earthquake?.Magnitude || '—'}
          label="Magnitudo"
          color="#FF9A9A"
        />

        <WeatherMetric
          icon="locate-outline"
          value={earthquake?.Kedalaman || '—'}
          label="Kedalaman"
          color="#C1FFC7"
        />
      </View>

    </View>
  );
}

// ================================================
// EARTHQUAKE REPORT BUTTON
// ================================================

export function ReportButton({ earthquake }) {
  const styles = useAppStyles();

  const [visible, setVisible] = useState(false);
  const [reportEvent, setReportEvent] = useState(null);

  function openReport() {
    setReportEvent(
      earthquake ? { ...earthquake } : null
    );

    setVisible(true);
  }

  return (
    <>
      <Pressable
        style={styles.orangeButton}
        onPress={openReport}
      >
        <Text style={styles.orangeButtonText}>
          Saya juga merasakannya
        </Text>
      </Pressable>

      {visible && (
        <EarthquakeReport
          earthquake={reportEvent}
          onClose={() => setVisible(false)}
        />
      )}
    </>
  );
}

// ================================================
// LOCAL STYLES
// ================================================

const localStyles = StyleSheet.create({
  mapSelector: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 11,
    padding: 4,
    gap: 4,
  },

  mapTab: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },

  mapTabActive: {
    backgroundColor: COLORS.primary,
  },

  mapTabText: {
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: '600',
  },

  mapTabTextActive: {
    color: '#FFFFFF',
  },

  mapSource: {
    fontSize: 10,
    textAlign: 'center',
    color: '#163C66',
  },
});
