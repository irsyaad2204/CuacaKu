
import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import MapView, {
  Marker,
  Polyline,
} from 'react-native-maps';

import * as Location from 'expo-location';

import { Ionicons } from '@expo/vector-icons';

import { COLORS } from '../constants/colors';

import {
  getEpicenter,
  calculateDistance,
  formatDistance,
} from '../utils/earthquake';

// GPS timeout
function withTimeout(promise, duration) {
  let timer;

  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(
        'GPS belum mendapatkan posisi. Coba lagi.'
      ));
    }, duration);
  });

  return Promise.race([promise, timeout])
    .finally(() => clearTimeout(timer));
}

export default function EpicenterMap({
  earthquake,
}) {
  const mapRef = useRef(null);
  const mounted = useRef(true);
  const lock = useRef(false);

  const [userLocation, setUserLocation] =
    useState(null);

  const [locating, setLocating] =
    useState(false);

  const [error, setError] =
    useState('');

  const epicenter = getEpicenter(earthquake);

  const distance = calculateDistance(
    userLocation,
    epicenter
  );

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  // ==============================================
  // GET USER LOCATION
  // ==============================================

  async function detectUserLocation() {
    if (lock.current) return;

    lock.current = true;

    setLocating(true);
    setError('');

    try {
      const permission =
        await Location
          .requestForegroundPermissionsAsync();

      if (!permission.granted) {
        throw new Error(
          'Izin akses lokasi belum diberikan.'
        );
      }

      const enabled =
        await Location.hasServicesEnabledAsync();

      if (!enabled) {
        throw new Error(
          'Aktifkan GPS pada perangkat.'
        );
      }

      const position = await withTimeout(
        Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        }),
        20000
      );

      if (!mounted.current) return;

      setUserLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        timestamp: position.timestamp,
      });

    } catch (err) {
      if (mounted.current) {
        setError(
          err.message ||
          'Gagal mendeteksi lokasi.'
        );
      }

    } finally {
      lock.current = false;

      if (mounted.current) {
        setLocating(false);
      }
    }
  }

  // ==============================================
  // MAP CONTROLS
  // ==============================================

  function focusEpicenter() {
    if (!epicenter) return;

    mapRef.current?.animateToRegion({
      ...epicenter,
      latitudeDelta: 3.5,
      longitudeDelta: 3.5,
    }, 700);
  }

  function showBothLocations() {
    if (!epicenter || !userLocation) return;

    mapRef.current?.fitToCoordinates(
      [
        epicenter,
        {
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
        },
      ],
      {
        edgePadding: {
          top: 60,
          right: 60,
          bottom: 60,
          left: 60,
        },
        animated: true,
      }
    );
  }

  // ==============================================
  // INVALID COORDINATES
  // ==============================================

  if (!epicenter) {
    return (
      <View style={styles.empty}>
        <Ionicons
          name="map-outline"
          size={40}
          color={COLORS.muted}
        />

        <Text style={styles.emptyText}>
          Koordinat episentrum tidak tersedia.
        </Text>
      </View>
    );
  }

  // ==============================================
  // MAP UI
  // ==============================================

  return (
    <View style={styles.container}>

      <View style={styles.mapContainer}>
        <MapView
          key={
            `${epicenter.latitude},${epicenter.longitude}`
          }
          ref={mapRef}
          style={styles.map}
          initialRegion={{
            ...epicenter,
            latitudeDelta: 3.5,
            longitudeDelta: 3.5,
          }}
          mapType="standard"
          showsCompass
          showsMyLocationButton={false}
          toolbarEnabled={false}
          rotateEnabled={false}
          pitchEnabled={false}
        >

          {/* Earthquake marker */}

          <Marker
            coordinate={epicenter}
            title={
              `Gempa M ${earthquake?.Magnitude || '—'}`
            }
            description={
              earthquake?.Wilayah || 'Episentrum BMKG'
            }
            pinColor="#E74747"
          />

          {/* User location marker */}

          {!!userLocation && (
            <Marker
              coordinate={{
                latitude: userLocation.latitude,
                longitude: userLocation.longitude,
              }}
              title="Lokasi GPS Anda"
              pinColor="#0064D9"
            />
          )}

          {/* Distance line */}

          {!!userLocation && (
            <Polyline
              coordinates={[
                {
                  latitude: userLocation.latitude,
                  longitude: userLocation.longitude,
                },
                epicenter,
              ]}
              strokeColor="#0064D9"
              strokeWidth={2}
              geodesic
            />
          )}

        </MapView>

        {/* Magnitude overlay */}

        <View
          pointerEvents="none"
          style={styles.magnitudeBadge}
        >
          <Text style={styles.magnitudeLabel}>
            Magnitudo
          </Text>

          <Text style={styles.magnitudeValue}>
            {earthquake?.Magnitude || '—'}
          </Text>
        </View>

        {/* Focus map button */}

        <Pressable
          style={styles.focusButton}
          onPress={focusEpicenter}
          accessibilityLabel="Fokus episentrum"
        >
          <Ionicons
            name="locate-outline"
            size={23}
            color={COLORS.primary}
          />
        </Pressable>

      </View>

      {/* GPS information */}

      <View style={styles.distanceCard}>

        <View style={styles.distanceIcon}>
          <Ionicons
            name="navigate-outline"
            size={25}
            color={COLORS.primary}
          />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.distanceLabel}>
            Jarak dari lokasi Anda
          </Text>

          <Text style={styles.distanceValue}>
            {formatDistance(distance)}
          </Text>

          <Text style={styles.distanceNote}>
            Perkiraan jarak permukaan ke episentrum
          </Text>
        </View>

        <Pressable
          style={styles.gpsButton}
          onPress={detectUserLocation}
          disabled={locating}
          accessibilityLabel="Deteksi lokasi GPS"
        >
          {locating ? (
            <ActivityIndicator
              size="small"
              color="#FFFFFF"
            />
          ) : (
            <Ionicons
              name="locate"
              size={22}
              color="#FFFFFF"
            />
          )}
        </Pressable>
      </View>

      {!!userLocation && (
        <>
          <Text style={styles.source}>
            Posisi GPS diambil{' '}
            {new Date(userLocation.timestamp)
              .toLocaleTimeString('id-ID')}
          </Text>

          <Pressable
            onPress={showBothLocations}
            style={styles.viewLocationsButton}
          >
            <Ionicons
              name="map-outline"
              size={18}
              color={COLORS.primary}
            />

            <Text style={styles.viewLocationsText}>
              Tampilkan kedua lokasi
            </Text>
          </Pressable>
        </>
      )}

      {!!error && (
        <Text style={styles.error}>
          {error}
        </Text>
      )}

      <Text style={styles.source}>
        Episentrum: BMKG · Jarak merupakan perkiraan.
      </Text>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },

  mapContainer: {
    height: 250,
    borderRadius: 13,
    overflow: 'hidden',
    backgroundColor: '#B6E5F2',
  },

  map: {
    width: '100%',
    height: '100%',
  },

  magnitudeBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    paddingHorizontal: 15,
    paddingVertical: 10,
    elevation: 3,
  },

  magnitudeLabel: {
    fontSize: 10,
    color: COLORS.muted,
  },

  magnitudeValue: {
    fontSize: 29,
    color: COLORS.primary,
    fontWeight: '800',
  },

  focusButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },

  distanceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  distanceIcon: {
    width: 40,
    height: 40,
    backgroundColor: '#EAF4FF',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  distanceLabel: {
    fontSize: 10,
    color: COLORS.muted,
  },

  distanceValue: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    marginVertical: 3,
  },

  distanceNote: {
    fontSize: 9,
    color: COLORS.muted,
  },

  gpsButton: {
    width: 41,
    height: 41,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  viewLocationsButton: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 11,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  viewLocationsText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '600',
  },

  empty: {
    height: 200,
    borderRadius: 13,
    backgroundColor: '#EAF4FF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },

  emptyText: {
    fontSize: 12,
    color: COLORS.muted,
    textAlign: 'center',
  },

  source: {
    fontSize: 10,
    color: '#163C66',
    textAlign: 'center',
  },

  error: {
    backgroundColor: '#FFF0F0',
    color: '#B83939',
    fontSize: 12,
    padding: 10,
    borderRadius: 10,
  },
});
