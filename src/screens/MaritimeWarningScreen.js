
import React, {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  View,
  Text,
  Modal,
  ScrollView,
  Pressable,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
} from 'react-native';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';

import { LinearGradient } from 'expo-linear-gradient';

import { COLORS } from '../constants/colors';
import useApi from '../hooks/useApi';

import { openURL } from '../utils/links';

import {
  MARITIME_WARNINGS,
  WARNING_LINKS,
  WAVE_CATEGORIES,
  parseWaveWarnings,
  parseRobWarnings,
  getWaveValidity,
  groupRobAreas,
  matchesSearch,
  formatLocalDate,
} from '../api/maritimeWarningApi';

// ==============================================
// MAIN SCREEN
// ==============================================

export default function MaritimeWarningScreen({
  onClose,
  initialTab = 'wave',
}) {
  const [tab, setTab] = useState(
    initialTab === 'rob' ? 'rob' : 'wave'
  );

  const [query, setQuery] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [selectedDate, setSelectedDate] =
    useState(null);

  const [expanded, setExpanded] = useState(null);
  const [now, setNow] = useState(Date.now());

  const state = useApi(
    MARITIME_WARNINGS[tab],
    refresh
  );

  // Update warning validity.
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  // Parse official BMKG response.
  const result = useMemo(() => {
    if (
      !state.data ||
      state.offline ||
      state.stale ||
      state.error
    ) {
      return { data: null, error: '' };
    }

    try {
      return {
        data:
          tab === 'wave'
            ? parseWaveWarnings(state.data)
            : parseRobWarnings(state.data),
        error: '',
      };

    } catch (error) {
      return {
        data: null,
        error: error.message,
      };
    }

  }, [
    state.data,
    state.offline,
    state.stale,
    state.error,
    tab,
  ]);

  const data = result.data;
  const error = state.error || result.error;

  function changeTab(value) {
    setTab(value);
    setQuery('');
    setExpanded(null);
    setSelectedDate(null);
  }

  function refreshData() {
    setNow(Date.now());
    setRefresh(value => value + 1);
  }

  // Wave region search.
  const waveRegions = (
    tab === 'wave' ? data?.regions || [] : []
  ).filter(region => {
    const names = region.categories
      .flatMap(item =>
        item.areas.map(area => area.name)
      )
      .join(' ');

    return matchesSearch(
      `${region.name} ${names}`,
      query
    );
  });

  // Coastal flood date selection.
  const forecasts =
    tab === 'rob'
      ? data?.forecasts || []
      : [];

  const activeForecast =
    forecasts.find(
      item => item.date === selectedDate
    ) || forecasts[0];

  const robGroups = groupRobAreas(
    activeForecast?.areas || []
  ).filter(group =>
    matchesSearch(
      `${group.province} ${group.areas
        .map(item =>
          `${item.district} ${item.city}`
        ).join(' ')}`,
      query
    )
  );

  function toggleExpanded(id) {
    setExpanded(previous =>
      previous === id ? null : id
    );
  }

  return (
    <Modal
      visible
      animationType="slide"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>

        {/* HEADER */}

        <View style={styles.header}>
          <Pressable
            style={styles.headerButton}
            onPress={onClose}
          >
            <Ionicons
              name="arrow-back"
              size={25}
              color={COLORS.text}
            />
          </Pressable>

          <Text style={styles.headerTitle}>
            Peringatan Maritim
          </Text>

          <Pressable
            style={styles.headerButton}
            disabled={state.loading}
            onPress={refreshData}
          >
            <Ionicons
              name="refresh-outline"
              size={24}
              color={COLORS.primary}
            />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={state.loading}
              onRefresh={refreshData}
              colors={[COLORS.primary]}
            />
          }
        >

          {/* BANNER */}

          <LinearGradient
            colors={['#0054CC', '#00BCE6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.banner}
          >
            <Ionicons
              name="boat-outline"
              size={40}
              color="#FFFFFF"
            />

            <Text style={styles.bannerTitle}>
              Waspada Cuaca Laut
            </Text>

            <Text style={styles.bannerText}>
              Peringatan gelombang tinggi dan
              potensi banjir pesisir Indonesia.
            </Text>

            <Text style={styles.bannerText}>
              Sumber resmi: BMKG
            </Text>
          </LinearGradient>

          {/* TABS */}

          <View style={styles.tabs}>
            {[
              ['wave', 'Gelombang Tinggi'],
              ['rob', 'Banjir Rob'],
            ].map(([id, label]) => {
              const active = tab === id;

              return (
                <Pressable
                  key={id}
                  onPress={() => changeTab(id)}
                  style={[
                    styles.tab,
                    active && styles.activeTab,
                  ]}
                >
                  <Text style={[
                    styles.tabText,
                    active && { color: '#FFFFFF' },
                  ]}>
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* SEARCH */}

          <View style={styles.searchBox}>
            <Ionicons
              name="search-outline"
              size={22}
              color={COLORS.muted}
            />

            <TextInput
              value={query}
              onChangeText={setQuery}
              style={styles.input}
              placeholder={
                tab === 'wave'
                  ? 'Cari wilayah perairan...'
                  : 'Cari provinsi atau kecamatan...'
              }
              placeholderTextColor={COLORS.muted}
            />

            {!!query && (
              <Pressable
                onPress={() => setQuery('')}
              >
                <Ionicons
                  name="close-circle"
                  size={20}
                  color={COLORS.muted}
                />
              </Pressable>
            )}
          </View>

          {/* LOADING */}

          {state.loading && !state.offline && (
            <View style={styles.loading}>
              <ActivityIndicator
                color={COLORS.primary}
              />

              <Text style={styles.muted}>
                Mengambil peringatan BMKG...
              </Text>
            </View>
          )}

          {/* ERROR / OFFLINE */}

          {(!!error ||
            state.offline ||
            state.stale) && (
            <View style={styles.errorBox}>
              <Ionicons
                name="alert-circle-outline"
                size={26}
                color="#B91C1C"
              />

              <Text style={styles.errorText}>
                Informasi terbaru tidak tersedia.
              </Text>

              <Text style={styles.errorText}>
                {state.offline
                  ? 'Perangkat tidak terhubung ke internet.'
                  : error ||
                    'Data belum berhasil diperbarui.'}
              </Text>

              <Text style={styles.errorText}>
                Status peringatan belum diketahui.
                Periksa sumber resmi BMKG.
              </Text>

              <Pressable onPress={refreshData}>
                <Text style={styles.link}>
                  Coba Lagi
                </Text>
              </Pressable>
            </View>
          )}

          {!!data && (
            <Text style={styles.muted}>
              Data diambil:{' '}
              {state.updatedAt
                ? new Date(state.updatedAt)
                    .toLocaleString('id-ID')
                : 'Tidak diketahui'}
            </Text>
          )}

          {/* WAVE WARNING */}

          {tab === 'wave' && !!data && (
            <>
              {!!data.title && (
                <Text style={styles.sectionTitle}>
                  {data.title}
                </Text>
              )}

              {!!data.description && (
                <Text style={styles.description}>
                  {data.description}
                </Text>
              )}

              <Text style={styles.sectionTitle}>
                Kategori Gelombang
              </Text>

              <View style={styles.categoryGrid}>
                {WAVE_CATEGORIES.map(item => (
                  <View
                    key={item.key}
                    style={[
                      styles.categoryCard,
                      {
                        backgroundColor:
                          item.background,
                      },
                    ]}
                  >
                    <Ionicons
                      name="water-outline"
                      size={26}
                      color={item.color}
                    />

                    <Text style={[
                      styles.categoryTitle,
                      { color: item.color },
                    ]}>
                      {item.label}
                    </Text>

                    <Text style={{
                      color: item.color,
                      fontSize: 12,
                    }}>
                      {item.range}
                    </Text>
                  </View>
                ))}
              </View>

              <Text style={styles.sectionTitle}>
                Wilayah Perairan
              </Text>

              {waveRegions.map(region => (
                <WaveCard
                  key={region.id}
                  region={region}
                  now={now}
                  expanded={expanded === region.id}
                  onPress={() =>
                    toggleExpanded(region.id)
                  }
                />
              ))}

              {waveRegions.length === 0 && (
                <Text style={styles.emptyText}>
                  Tidak ditemukan entri peringatan.
                  Hal ini bukan jaminan kondisi laut aman.
                </Text>
              )}
            </>
          )}

          {/* COASTAL FLOOD */}

          {tab === 'rob' && !!data && (
            <>
              <View style={styles.infoBox}>
                <Text style={styles.cardTitle}>
                  Periode Peringatan
                </Text>

                <Text style={styles.description}>
                  {formatLocalDate(data.validFrom)}
                  {' sampai '}
                  {formatLocalDate(data.validUntil)}
                </Text>

                <Text style={styles.muted}>
                  Periksa tanggal yang berlaku sebelum
                  menggunakan informasi ini.
                </Text>
              </View>

              {!!data.condition && (
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>
                    Kondisi Umum
                  </Text>

                  <Text style={styles.description}>
                    {data.condition}
                  </Text>
                </View>
              )}

              <Text style={styles.sectionTitle}>
                Tanggal Prakiraan
              </Text>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.dateList}
              >
                {forecasts.map(item => {
                  const active =
                    item.date === activeForecast?.date;

                  return (
                    <Pressable
                      key={item.date}
                      onPress={() => {
                        setSelectedDate(item.date);
                        setExpanded(null);
                      }}
                      style={[
                        styles.dateButton,
                        active && styles.activeTab,
                      ]}
                    >
                      <Text style={[
                        styles.tabText,
                        active && { color: '#FFFFFF' },
                      ]}>
                        {item.date}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <Text style={styles.sectionTitle}>
                Wilayah Berpotensi Terdampak
              </Text>

              {robGroups.map(group => (
                <RobCard
                  key={group.province}
                  group={group}
                  expanded={
                    expanded === group.province
                  }
                  onPress={() =>
                    toggleExpanded(group.province)
                  }
                />
              ))}

              {robGroups.length === 0 && (
                <Text style={styles.emptyText}>
                  Tidak ditemukan wilayah pada
                  hasil pencarian dan tanggal pilihan.
                  Ini bukan jaminan bebas banjir rob.
                </Text>
              )}

              {!!data.recommendation && (
                <View style={styles.recommendation}>
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={28}
                    color="#B7791F"
                  />

                  <Text style={styles.cardTitle}>
                    Rekomendasi BMKG
                  </Text>

                  <Text style={styles.description}>
                    {data.recommendation}
                  </Text>
                </View>
              )}
            </>
          )}

          {/* OFFICIAL SOURCE */}

          <Pressable
            style={styles.officialButton}
            onPress={() =>
              openURL(WARNING_LINKS[tab])
            }
          >
            <Ionicons
              name="open-outline"
              color={COLORS.primary}
              size={21}
            />

            <Text style={styles.link}>
              Buka Informasi Resmi BMKG
            </Text>
          </Pressable>

          <Text style={styles.footer}>
            Sumber: Badan Meteorologi, Klimatologi,
            dan Geofisika (BMKG).
            CuacaKu bukan pengganti peringatan
            resmi dan bukan alat navigasi pelayaran.
          </Text>

        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

// ==============================================
// WAVE CARD
// ==============================================

function WaveCard({
  region,
  expanded,
  now,
  onPress,
}) {
  const validity = getWaveValidity(region, now);

  return (
    <View style={styles.card}>

      <Pressable
        style={styles.cardHeader}
        onPress={onPress}
        accessibilityState={{ expanded }}
      >
        <View style={styles.iconBox}>
          <Ionicons
            name="water-outline"
            size={25}
            color={COLORS.primary}
          />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>
            {region.name}
          </Text>

          <Text style={styles.muted}>
            {validity}
          </Text>
        </View>

        <Ionicons
          name={
            expanded
              ? 'chevron-up'
              : 'chevron-down'
          }
          color={COLORS.primary}
          size={21}
        />
      </Pressable>

      <View style={styles.badges}>
        {region.categories
          .filter(item => item.areas.length > 0)
          .map(item => (
            <View
              key={item.key}
              style={[
                styles.badge,
                { backgroundColor: item.background },
              ]}
            >
              <Text style={{
                color: item.color,
                fontSize: 11,
                fontWeight: '600',
              }}>
                {item.label} · {item.areas.length}
              </Text>
            </View>
          ))}
      </View>

      {expanded && (
        <>
          <View style={styles.separator} />

          <Text style={styles.cardTitle}>
            Masa Berlaku
          </Text>

          <Text style={styles.description}>
            {formatLocalDate(region.validFrom)}
            {' – '}
            {formatLocalDate(region.validUntil)}
            {' '}
            {region.timezone}
          </Text>

          <Text style={styles.cardTitle}>
            Kondisi Sinoptik
          </Text>

          <Text style={styles.description}>
            {region.synoptic ||
              'Informasi belum tersedia.'}
          </Text>

          {region.categories
            .filter(item => item.areas.length > 0)
            .map(item => (
              <View
                key={item.key}
                style={[
                  styles.areaGroup,
                  { backgroundColor: item.background },
                ]}
              >
                <Text style={[
                  styles.categoryTitle,
                  { color: item.color },
                ]}>
                  {item.label} · {item.range}
                </Text>

                {item.areas.map((area, index) => (
                  <Text
                    key={`${area.code}-${index}`}
                    style={styles.areaText}
                  >
                    • {area.name}
                  </Text>
                ))}
              </View>
            ))}

          {region.categories.every(
            item => item.areas.length === 0
          ) && (
            <Text style={styles.muted}>
              Tidak ada perairan tercantum dalam
              kategori tersebut. Periksa sumber resmi.
            </Text>
          )}
        </>
      )}
    </View>
  );
}

// ==============================================
// COASTAL FLOOD CARD
// ==============================================

function RobCard({
  group,
  expanded,
  onPress,
}) {
  return (
    <View style={styles.card}>

      <Pressable
        style={styles.cardHeader}
        onPress={onPress}
        accessibilityState={{ expanded }}
      >
        <View style={[
          styles.iconBox,
          { backgroundColor: '#FFF4DF' },
        ]}>
          <Ionicons
            name="warning-outline"
            size={25}
            color="#D97706"
          />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>
            {group.province}
          </Text>

          <Text style={styles.muted}>
            {group.areas.length} kecamatan tercantum
          </Text>
        </View>

        <Ionicons
          name={
            expanded
              ? 'chevron-up'
              : 'chevron-down'
          }
          color={COLORS.primary}
          size={21}
        />
      </Pressable>

      {expanded && (
        <>
          <View style={styles.separator} />

          {group.areas.map((item, index) => (
            <View
              key={`${item.code}-${index}`}
              style={styles.areaRow}
            >
              <Ionicons
                name="location-outline"
                size={20}
                color={COLORS.primary}
              />

              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>
                  {item.district}
                </Text>

                <Text style={styles.muted}>
                  {item.city}
                </Text>
              </View>
            </View>
          ))}
        </>
      )}
    </View>
  );
}

// ==============================================
// STYLES
// ==============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    height: 64,
    paddingHorizontal: 20,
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

  headerTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '700',
  },

  content: {
    padding: 20,
    paddingTop: 10,
    paddingBottom: 30,
    gap: 14,
  },

  banner: {
    borderRadius: 17,
    padding: 22,
    gap: 10,
  },

  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '800',
  },

  bannerText: {
    color: '#DDF5FF',
    fontSize: 12,
    lineHeight: 20,
  },

  tabs: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    padding: 5,
    gap: 5,
  },

  tab: {
    flex: 1,
    paddingVertical: 13,
    alignItems: 'center',
    borderRadius: 10,
  },

  activeTab: {
    backgroundColor: COLORS.primary,
  },

  tabText: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '600',
  },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EAF0F6',
    borderRadius: 13,
    paddingHorizontal: 14,
    gap: 10,
  },

  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 13,
    color: COLORS.text,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 5,
  },

  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },

  categoryCard: {
    width: '48%',
    padding: 16,
    borderRadius: 13,
    gap: 8,
  },

  categoryTitle: {
    fontSize: 13,
    fontWeight: '700',
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 15,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },

  iconBox: {
    width: 43,
    height: 43,
    borderRadius: 12,
    backgroundColor: '#EAF4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  cardTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 20,
  },

  muted: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 18,
  },

  description: {
    color: '#526174',
    fontSize: 13,
    lineHeight: 21,
  },

  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },

  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },

  separator: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  areaGroup: {
    borderRadius: 12,
    padding: 13,
    gap: 8,
  },

  areaText: {
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.text,
  },

  areaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 11,
    borderRadius: 10,
    backgroundColor: '#F7F9FC',
    gap: 10,
  },

  dateList: {
    gap: 8,
  },

  dateButton: {
    padding: 13,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
  },

  infoBox: {
    padding: 15,
    borderRadius: 12,
    backgroundColor: '#EAF4FF',
    gap: 8,
  },

  recommendation: {
    padding: 16,
    borderRadius: 13,
    backgroundColor: '#FFF4DF',
    gap: 10,
  },

  loading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    gap: 10,
  },

  errorBox: {
    padding: 15,
    backgroundColor: '#FEE2E2',
    borderRadius: 13,
    gap: 10,
  },

  errorText: {
    color: '#B91C1C',
    fontSize: 12,
    lineHeight: 19,
  },

  emptyText: {
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 20,
    padding: 15,
    color: COLORS.muted,
  },

  officialButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
    borderRadius: 12,
    backgroundColor: '#EAF4FF',
    gap: 9,
  },

  link: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 12,
  },

  footer: {
    fontSize: 10,
    color: COLORS.muted,
    lineHeight: 17,
    textAlign: 'center',
  },
});
