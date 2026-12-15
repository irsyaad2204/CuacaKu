
import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  View,
  Text,
  Modal,
  TextInput,
  Pressable,
  FlatList,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';

import { COLORS } from '../constants/colors';

import {
  getProvinces,
  getRegencies,
  getDistricts,
  getVillages,
  searchRegions,
} from '../api/regionApi';

import {
  getCurrentLocation,
  resolveGPSRegion,
} from '../services/locationService';

// ==================================================
// CONFIGURATION
// ==================================================

const LEVELS = [
  'Provinsi',
  'Kabupaten/Kota',
  'Kecamatan',
  'Desa/Kelurahan',
];

const SHORT_LEVELS = [
  'Provinsi',
  'Kota',
  'Kecamatan',
  'Kelurahan',
];

// ==================================================
// COMPONENT
// ==================================================

export default function LocationPicker({
  onClose,
  onSelect,
}) {
  // Region state
  const [selected, setSelected] = useState([]);
  const [regions, setRegions] = useState([]);
  const [query, setQuery] = useState('');

  // API state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  // GPS state
  const [gpsBusy, setGpsBusy] = useState(false);
  const [gpsAddress, setGpsAddress] = useState('');
  const [gpsMessage, setGpsMessage] = useState('');
  const [suggestion, setSuggestion] = useState(null);

  const mounted = useRef(true);
  const gpsLock = useRef(false);

  const level = selected.length;

  const parentCode =
    selected[level - 1]?.code;

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  // ================================================
  // LOAD REGION DATA
  // ================================================

  useEffect(() => {
    let active = true;

    async function loadRegions() {
      setLoading(true);
      setError('');
      setRegions([]);

      try {
        let result = [];

        switch (level) {
          case 0:
            result = await getProvinces();
            break;

          case 1:
            result = await getRegencies(parentCode);
            break;

          case 2:
            result = await getDistricts(parentCode);
            break;

          case 3:
            result = await getVillages(parentCode);
            break;
        }

        if (active) {
          setRegions(result);
        }

      } catch (err) {
        if (active) {
          setError(
            err.message ||
            'Gagal memuat wilayah.'
          );
        }

      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadRegions();

    return () => {
      active = false;
    };

  }, [level, parentCode, retry]);

  // ================================================
  // GPS HANDLER
  // ================================================

  async function detectLocation() {
    if (gpsLock.current) return;

    gpsLock.current = true;

    setGpsBusy(true);
    setGpsMessage('');
    setGpsAddress('');
    setSuggestion(null);

    try {
      const result = await getCurrentLocation();

      if (!mounted.current) return;

      const address = result.address;

      const addressParts = [
        address.district,
        address.city,
        address.subregion,
        address.region,
      ].filter(Boolean);

      setGpsAddress(
        [...new Set(addressParts)].join(', ')
      );

      const match = await resolveGPSRegion(address);

      if (!mounted.current) return;

      const path = match.path.slice(0, 3);

      setRegions([]);
      setLoading(true);
      setError('');
      setQuery('');
      setSelected(path);

      setSuggestion(
        match.suggestedVillage || null
      );

      setRetry(value => value + 1);

      if (match.warning) {
        setGpsMessage(
          match.warning +
          ' Silakan lanjutkan pemilihan secara manual.'
        );

      } else if (match.suggestedVillage) {
        setGpsMessage(
          'Wilayah ditemukan. Konfirmasi kelurahan yang disarankan.'
        );

      } else {
        setGpsMessage(
          'GPS berhasil dibaca. Lengkapi wilayah yang belum terdeteksi.'
        );
      }

    } catch (err) {
      if (mounted.current) {
        setGpsMessage(
          err.message ||
          'Lokasi GPS tidak dapat ditemukan.'
        );
      }

    } finally {
      gpsLock.current = false;

      if (mounted.current) {
        setGpsBusy(false);
      }
    }
  }

  // ================================================
  // REGION SELECTION
  // ================================================

  function chooseRegion(region) {
    if (loading || gpsBusy) return;

    if (level === 3) {
      if (
        !/^\d{2}\.\d{2}\.\d{2}\.\d{4}$/
          .test(region.code)
      ) {
        setError('Kode wilayah tidak valid.');
        return;
      }

      onSelect({
        code: region.code,
        name: region.name,
        district: selected[2].name,
        city: selected[1].name,
        province: selected[0].name,
      });

      return;
    }

    setLoading(true);
    setRegions([]);
    setQuery('');
    setSuggestion(null);

    setSelected(previous => [
      ...previous,
      region,
    ]);
  }

  function goBack() {
    if (level === 0 || gpsBusy) {
      onClose();
      return;
    }

    setLoading(true);
    setRegions([]);
    setQuery('');
    setSuggestion(null);

    setSelected(previous =>
      previous.slice(0, -1)
    );
  }

  const filtered = searchRegions(
    regions,
    query
  );

  const sortedRegions = [...filtered].sort((a, b) => {
    if (a.code === suggestion?.code) return -1;
    if (b.code === suggestion?.code) return 1;

    return a.name.localeCompare(b.name, 'id');
  });

  // ================================================
  // REGION ITEM
  // ================================================

  function renderRegion({ item }) {
    const recommended =
      item.code === suggestion?.code;

    return (
      <Pressable
        style={[
          styles.regionItem,
          recommended && styles.recommendedItem,
        ]}
        onPress={() => chooseRegion(item)}
      >
        <View style={styles.regionIcon}>
          <Ionicons
            name="location-outline"
            color={COLORS.primary}
            size={22}
          />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.regionName}>
            {item.name}
          </Text>

          <Text style={styles.regionCode}>
            {item.code}
          </Text>

          {recommended && (
            <Text style={styles.recommendedText}>
              Saran lokasi GPS
            </Text>
          )}
        </View>

        <Ionicons
          name="chevron-forward"
          size={18}
          color={COLORS.muted}
        />
      </Pressable>
    );
  }

  // ================================================
  // MAIN UI
  // ================================================

  return (
    <Modal
      visible
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={goBack}
    >
      <SafeAreaView style={styles.container}>

        {/* HEADER */}

        <View style={styles.header}>
          <Pressable
            onPress={goBack}
            style={styles.headerButton}
          >
            <Ionicons
              name="arrow-back"
              size={24}
              color={COLORS.text}
            />
          </Pressable>

          <Text style={styles.title}>
            Pilih Lokasi
          </Text>

          <Pressable
            onPress={onClose}
            style={styles.headerButton}
          >
            <Ionicons
              name="close"
              size={25}
              color={COLORS.text}
            />
          </Pressable>
        </View>

        {/* GPS BUTTON */}

        <Pressable
          style={[
            styles.gpsButton,
            gpsBusy && { opacity: 0.7 },
          ]}
          onPress={detectLocation}
          disabled={gpsBusy}
        >
          <View style={styles.gpsIcon}>
            {gpsBusy ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Ionicons
                name="locate-outline"
                size={26}
                color="#FFFFFF"
              />
            )}
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.gpsTitle}>
              {gpsBusy
                ? 'Mendeteksi lokasi...'
                : 'Gunakan Lokasi Saya'}
            </Text>

            <Text style={styles.gpsSubtitle}>
              Deteksi lokasi menggunakan GPS
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={20}
            color="#FFFFFF"
          />
        </Pressable>

        {/* GPS RESULT */}

        {!!gpsMessage && (
          <View style={styles.gpsResult}>
            <Ionicons
              name="information-circle-outline"
              size={22}
              color={COLORS.primary}
            />

            <View style={{ flex: 1, gap: 5 }}>
              {!!gpsAddress && (
                <Text style={styles.regionName}>
                  {gpsAddress}
                </Text>
              )}

              <Text style={styles.gpsResultText}>
                {gpsMessage}
              </Text>
            </View>
          </View>
        )}

        {/* STEPS */}

        <View style={styles.steps}>
          {SHORT_LEVELS.map((label, index) => {
            const active = index === level;
            const completed = index < level;

            return (
              <View key={label} style={styles.step}>
                <View
                  style={[
                    styles.stepCircle,
                    (active || completed) &&
                      styles.activeStep,
                  ]}
                >
                  {completed ? (
                    <Ionicons
                      name="checkmark"
                      size={18}
                      color="#FFFFFF"
                    />
                  ) : (
                    <Text
                      style={[
                        styles.stepNumber,
                        active && {
                          color: '#FFFFFF',
                        },
                      ]}
                    >
                      {index + 1}
                    </Text>
                  )}
                </View>

                <Text style={styles.stepLabel}>
                  {label}
                </Text>
              </View>
            );
          })}
        </View>

        {/* SELECTED REGION */}

        {selected.length > 0 && (
          <View style={styles.selectedBox}>
            <Ionicons
              name="location"
              color={COLORS.primary}
              size={20}
            />

            <Text style={styles.selectedText}>
              {selected.map(item => item.name).join(' / ')}
            </Text>
          </View>
        )}

        {/* SEARCH */}

        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={22}
            color={COLORS.muted}
          />

          <TextInput
            style={styles.input}
            placeholder={
              `Cari ${LEVELS[level].toLowerCase()}...`
            }
            placeholderTextColor={COLORS.muted}
            value={query}
            editable={!gpsBusy}
            onChangeText={setQuery}
            autoCorrect={false}
          />

          {!!query && (
            <Pressable onPress={() => setQuery('')}>
              <Ionicons
                name="close-circle"
                size={21}
                color={COLORS.muted}
              />
            </Pressable>
          )}
        </View>

        {/* LIST TITLE */}

        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>
            Daftar {LEVELS[level]}
          </Text>

          {!loading && !gpsBusy && !error && (
            <Text style={styles.regionCode}>
              {filtered.length} wilayah
            </Text>
          )}
        </View>

        {/* LOADING */}

        {(loading || gpsBusy) && (
          <View style={styles.center}>
            <ActivityIndicator
              size="large"
              color={COLORS.primary}
            />

            <Text style={styles.muted}>
              {gpsBusy
                ? 'Mencocokkan lokasi GPS...'
                : 'Memuat data wilayah...'}
            </Text>
          </View>
        )}

        {/* ERROR */}

        {!loading && !gpsBusy && !!error && (
          <View style={styles.center}>
            <Ionicons
              name="alert-circle-outline"
              size={40}
              color="#D9534F"
            />

            <Text style={styles.error}>
              {error}
            </Text>

            <Pressable
              style={styles.retryButton}
              onPress={() =>
                setRetry(value => value + 1)
              }
            >
              <Text style={styles.retryText}>
                Coba Lagi
              </Text>
            </Pressable>
          </View>
        )}

        {/* REGION LIST */}

        {!loading && !gpsBusy && !error && (
          <FlatList
            data={sortedRegions}
            keyExtractor={item => item.code}
            renderItem={renderRegion}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingBottom: 25,
            }}
            ListEmptyComponent={
              <View style={styles.center}>
                <Text style={styles.muted}>
                  Wilayah tidak ditemukan.
                </Text>
              </View>
            }
          />
        )}

      </SafeAreaView>
    </Modal>
  );
}

// ==================================================
// STYLES
// ==================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 20,
  },

  header: {
    height: 65,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  headerButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    fontSize: 19,
    fontWeight: '700',
    color: COLORS.text,
  },

  gpsButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  gpsIcon: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  gpsTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  gpsSubtitle: {
    color: '#D5EEFF',
    fontSize: 11,
    marginTop: 5,
  },

  gpsResult: {
    backgroundColor: '#EAF4FF',
    borderRadius: 12,
    padding: 13,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },

  gpsResultText: {
    color: '#3976AD',
    fontSize: 12,
    lineHeight: 18,
  },

  steps: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 20,
  },

  step: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },

  stepCircle: {
    width: 33,
    height: 33,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E6EBF1',
  },

  activeStep: {
    backgroundColor: COLORS.primary,
  },

  stepNumber: {
    color: COLORS.muted,
    fontWeight: '700',
    fontSize: 13,
  },

  stepLabel: {
    fontSize: 10,
    color: COLORS.muted,
  },

  selectedBox: {
    backgroundColor: '#EAF4FF',
    borderRadius: 12,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },

  selectedText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
    lineHeight: 18,
  },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EAF0F6',
    borderRadius: 13,
    paddingHorizontal: 15,
    gap: 10,
  },

  input: {
    flex: 1,
    paddingVertical: 15,
    color: COLORS.text,
    fontSize: 14,
  },

  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 12,
  },

  listTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },

  regionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    padding: 13,
    marginBottom: 9,
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'transparent',
  },

  recommendedItem: {
    borderColor: COLORS.primary,
    backgroundColor: '#F0F7FF',
  },

  recommendedText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 5,
  },

  regionIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EAF4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  regionName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },

  regionCode: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 5,
  },

  center: {
    paddingVertical: 30,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 13,
  },

  muted: {
    color: COLORS.muted,
    fontSize: 13,
    textAlign: 'center',
  },

  error: {
    color: '#B83939',
    fontSize: 13,
    textAlign: 'center',
  },

  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },

  retryText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
