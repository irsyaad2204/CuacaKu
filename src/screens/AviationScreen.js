
import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  View,
  Text,
  Modal,
  ScrollView,
  TextInput,
  Pressable,
  ActivityIndicator,
  StatusBar,
  StyleSheet,
} from 'react-native';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import {
  useTheme,
  useThemedStyles,
} from '../context/ThemeContext';

import {
  AIRPORTS,
  DEFAULT_AIRPORT,
} from '../constants/airports';

import {
  requestAviation,
  displayValue,
  formatUTC,
  formatWindDirection,
  getMetarStatus,
  getTafStatus,
} from '../api/aviationApi';

import { openURL } from '../utils/links';

const EMPTY_RESULT = {
  metar: null,
  taf: null,
  metarError: '',
  tafError: '',
  fetchedAt: null,
};

// ============================================
// AVIATION SCREEN
// ============================================

export default function AviationScreen({ onClose }) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  const [airport, setAirport] =
    useState(DEFAULT_AIRPORT);

  const [picker, setPicker] = useState(false);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('metar');
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [message, setMessage] = useState('');

  const [result, setResult] =
    useState(EMPTY_RESULT);

  const controllerRef = useRef(null);
  const lastRequest = useRef(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 60000);

    return () => {
      clearInterval(timer);

      const current = controllerRef.current;
      controllerRef.current = null;
      current?.abort();
    };
  }, []);

  // ==========================================
  // LOAD DATA
  // ==========================================

  async function loadData(selected = airport) {
    if (controllerRef.current) return;

    if (Date.now() - lastRequest.current < 3000) {
      setMessage('Beri jeda sebelum memperbarui.');
      return;
    }

    lastRequest.current = Date.now();

    const controller = new AbortController();

    controllerRef.current = controller;

    setLoading(true);
    setMessage('');
    setAirport(selected);
    setPicker(false);
    setResult(EMPTY_RESULT);

    const timeout = setTimeout(() => {
      controller.abort();
    }, 30000);

    async function fetchReport(type) {
      try {
        const data = await requestAviation(
          type,
          selected.icao,
          controller.signal
        );

        return { data, error: '' };

      } catch (error) {
        return {
          data: null,
          error: controller.signal.aborted
            ? 'Permintaan dihentikan atau timeout.'
            : error.message ||
              'Gagal mengambil data.',
        };
      }
    }

    try {
      const metar = await fetchReport('metar');
      const taf = await fetchReport('taf');

      if (controllerRef.current !== controller) {
        return;
      }

      setResult({
        metar: metar.data,
        taf: taf.data,
        metarError: metar.error,
        tafError: taf.error,
        fetchedAt: Date.now(),
      });

      setNow(Date.now());

    } finally {
      clearTimeout(timeout);

      if (controllerRef.current === controller) {
        controllerRef.current = null;
        setLoading(false);
      }
    }
  }

  // ==========================================
  // AIRPORT SEARCH
  // ==========================================

  const filtered = AIRPORTS.filter(item =>
    `${item.name} ${item.city} ${item.icao} ${item.iata}`
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  );

  const manualCode = query.trim().toUpperCase();

  const canSearchManual =
    /^[A-Z]{4}$/.test(manualCode) &&
    !AIRPORTS.some(
      item => item.icao === manualCode
    );

  function selectManual() {
    loadData({
      icao: manualCode,
      iata: '',
      name: `Bandara ${manualCode}`,
      city: '',
    });
  }

  function handleBack() {
    if (picker) {
      setPicker(false);
      setMessage('');
    } else {
      onClose();
    }
  }

  const metar = result.metar;
  const taf = result.taf;

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <Modal
      visible
      animationType="slide"
      onRequestClose={handleBack}
    >
      <SafeAreaView style={styles.container}>

        <StatusBar barStyle={colors.statusBar} />

        <View style={styles.header}>
          <Pressable onPress={handleBack}>
            <Ionicons
              name="arrow-back"
              size={25}
              color={colors.text}
            />
          </Pressable>

          <Text style={styles.headerTitle}>
            {picker
              ? 'Pilih Bandara'
              : 'Cuaca Penerbangan'}
          </Text>

          <Pressable
            disabled={loading}
            onPress={() => loadData()}
          >
            <Ionicons
              name="refresh-outline"
              size={24}
              color={colors.primary}
            />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
        >

          {picker ? (
            <>
              {/* SEARCH AIRPORT */}

              <View style={styles.searchBox}>
                <Ionicons
                  name="search-outline"
                  size={22}
                  color={colors.muted}
                />

                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Nama, kota, ICAO, IATA..."
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                />
              </View>

              {filtered.map(item => (
                <Pressable
                  key={item.icao}
                  style={styles.airportCard}
                  onPress={() => loadData(item)}
                >
                  <View style={styles.iconBox}>
                    <Ionicons
                      name="airplane-outline"
                      color={colors.primary}
                      size={24}
                    />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.title}>
                      {item.name}
                    </Text>

                    <Text style={styles.muted}>
                      {item.city}
                    </Text>

                    <Text style={styles.link}>
                      {item.icao} · {item.iata}
                    </Text>
                  </View>

                  <Ionicons
                    name="chevron-forward"
                    color={colors.muted}
                    size={20}
                  />
                </Pressable>
              ))}

              {canSearchManual && (
                <Pressable
                  style={styles.primaryButton}
                  onPress={selectManual}
                >
                  <Text style={styles.buttonText}>
                    Cari ICAO {manualCode}
                  </Text>
                </Pressable>
              )}

              {!filtered.length &&
                !canSearchManual && (
                  <Text style={styles.muted}>
                    Bandara tidak ditemukan.
                    Masukkan kode ICAO empat huruf.
                  </Text>
                )}
            </>
          ) : (
            <>
              {/* AIRPORT BANNER */}

              <LinearGradient
                colors={colors.weatherGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.banner}
              >
                <Ionicons
                  name="airplane-outline"
                  color="#FFFFFF"
                  size={42}
                />

                <Text style={styles.bannerLabel}>
                  Airport Weather
                </Text>

                <Text style={styles.bannerTitle}>
                  {airport.name}
                </Text>

                <Text style={styles.bannerText}>
                  {[
                    airport.city,
                    airport.icao,
                    airport.iata,
                  ].filter(Boolean).join(' · ')}
                </Text>

                <Text style={styles.bannerText}>
                  Sumber distribusi: NOAA / AWC
                </Text>

                <Pressable
                  disabled={loading}
                  style={styles.selectButton}
                  onPress={() => {
                    setQuery('');
                    setPicker(true);
                  }}
                >
                  <Text style={styles.buttonText}>
                    Ganti Bandara
                  </Text>

                  <Ionicons
                    name="chevron-down"
                    color="#FFFFFF"
                    size={18}
                  />
                </Pressable>
              </LinearGradient>

              {/* METAR / TAF TABS */}

              <View style={styles.tabs}>
                {['metar', 'taf'].map(item => (
                  <Pressable
                    key={item}
                    onPress={() => setTab(item)}
                    style={[
                      styles.tab,
                      tab === item &&
                        styles.activeTab,
                    ]}
                  >
                    <Text style={[
                      styles.title,
                      tab === item && {
                        color: '#FFFFFF',
                      },
                    ]}>
                      {item.toUpperCase()}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {!result.fetchedAt && !loading && (
                <Pressable
                  style={styles.primaryButton}
                  onPress={() => loadData()}
                >
                  <Text style={styles.buttonText}>
                    Ambil Data Cuaca Bandara
                  </Text>
                </Pressable>
              )}

              {loading && (
                <View style={styles.loading}>
                  <ActivityIndicator
                    color={colors.primary}
                  />

                  <Text style={styles.muted}>
                    Mengambil METAR dan TAF...
                  </Text>
                </View>
              )}

              {!!result.fetchedAt && (
                <Text style={styles.muted}>
                  Permintaan terakhir:
                  {' '}{formatUTC(result.fetchedAt)}
                </Text>
              )}

              {/* METAR */}

              {tab === 'metar' && !!metar && (
                <>
                  <Text style={styles.sectionTitle}>
                    Pengamatan Cuaca Bandara
                  </Text>

                  <View style={styles.notice}>
                    <Text style={styles.noticeText}>
                      {getMetarStatus(metar, now)}
                    </Text>

                    <Text style={styles.muted}>
                      Observasi:
                      {' '}{formatUTC(metar.obsTime)}
                    </Text>
                  </View>

                  <View style={styles.metrics}>
                    <Metric
                      icon="thermometer-outline"
                      title="Suhu udara"
                      value={displayValue(
                        metar.temp, '°C'
                      )}
                    />

                    <Metric
                      icon="water-outline"
                      title="Titik embun"
                      value={displayValue(
                        metar.dewp, '°C'
                      )}
                    />

                    <Metric
                      icon="speedometer-outline"
                      title="Kecepatan angin"
                      value={displayValue(
                        metar.wspd, ' knot'
                      )}
                    />

                    <Metric
                      icon="compass-outline"
                      title="Angin dari"
                      value={formatWindDirection(
                        metar.wdir,
                        metar.wspd
                      )}
                    />

                    <Metric
                      icon="eye-outline"
                      title="Jarak pandang"
                      value={displayValue(
                        metar.visib, ' SM'
                      )}
                    />

                    <Metric
                      icon="speedometer-outline"
                      title="Hembusan angin"
                      value={displayValue(
                        metar.wgst, ' knot'
                      )}
                    />
                  </View>

                  <Text style={styles.muted}>
                    SM = statute mile. Tanda — berarti
                    parameter tidak tersedia.
                  </Text>

                  <RawReport
                    title="Raw METAR"
                    value={metar.rawOb}
                  />
                </>
              )}

              {/* TAF */}

              {tab === 'taf' && !!taf && (
                <>
                  <Text style={styles.sectionTitle}>
                    Prakiraan Cuaca Bandara
                  </Text>

                  <View style={styles.card}>
                    <Text style={styles.title}>
                      {getTafStatus(taf, now)}
                    </Text>

                    <Text style={styles.muted}>
                      Diterbitkan:
                      {' '}{formatUTC(taf.issueTime)}
                    </Text>

                    <Text style={styles.muted}>
                      Mulai berlaku:
                      {' '}{formatUTC(taf.validTimeFrom)}
                    </Text>

                    <Text style={styles.muted}>
                      Berakhir:
                      {' '}{formatUTC(taf.validTimeTo)}
                    </Text>
                  </View>

                  <RawReport
                    title="Raw TAF"
                    value={taf.rawTAF || taf.rawTaf}
                  />
                </>
              )}

              {/* ERROR STATE */}

              {!!result.fetchedAt &&
                !loading &&
                !result[tab] && (
                  <View style={styles.notice}>
                    <Text style={styles.noticeText}>
                      {result[`${tab}Error`] ||
                        `Laporan ${tab.toUpperCase()} tidak tersedia.`}
                    </Text>

                    <Text style={styles.muted}>
                      Kondisi cuaca belum dapat
                      dipastikan.
                    </Text>
                  </View>
                )}

              {/* OFFICIAL LINKS */}

              <Text style={styles.sectionTitle}>
                Sumber Resmi
              </Text>

              <OfficialLink
                icon="cloud-outline"
                title="METAR / SPECI BMKG"
                subtitle="Pengamatan cuaca penerbangan"
                url="https://web-aviation.bmkg.go.id/web/metar_speci.php"
              />

              <OfficialLink
                icon="partly-sunny-outline"
                title="TAF BMKG"
                subtitle="Prakiraan cuaca penerbangan"
                url="https://web-aviation.bmkg.go.id/web/taf.php"
              />
            </>
          )}

          {!!message && (
            <Text style={styles.noticeText}>
              {message}
            </Text>
          )}

          <Text style={styles.footer}>
            Data untuk informasi umum.
            Tidak digunakan sebagai dasar keputusan
            operasional penerbangan.
          </Text>

        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

// ============================================
// METRIC COMPONENT
// ============================================

function Metric({ icon, title, value }) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.metricCard}>
      <View style={styles.iconBox}>
        <Ionicons
          name={icon}
          color={colors.primary}
          size={24}
        />
      </View>

      <Text style={styles.metricValue}>
        {value}
      </Text>

      <Text style={styles.muted}>
        {title}
      </Text>
    </View>
  );
}

// ============================================
// RAW REPORT
// ============================================

function RawReport({ title, value }) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.rawCard}>
      <Text style={styles.rawTitle}>
        {title}
      </Text>

      <Text selectable style={styles.rawText}>
        {typeof value === 'string' && value
          ? value
          : 'Pesan asli tidak tersedia.'}
      </Text>
    </View>
  );
}

// ============================================
// OFFICIAL LINK
// ============================================

function OfficialLink({
  icon,
  title,
  subtitle,
  url,
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <Pressable
      style={styles.airportCard}
      onPress={() => openURL(url)}
    >
      <View style={styles.iconBox}>
        <Ionicons
          name={icon}
          size={24}
          color={colors.primary}
        />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.title}>
          {title}
        </Text>

        <Text style={styles.muted}>
          {subtitle}
        </Text>
      </View>

      <Ionicons
        name="open-outline"
        size={20}
        color={colors.primary}
      />
    </Pressable>
  );
}

// ============================================
// DYNAMIC STYLES
// ============================================

function createStyles(colors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    header: {
      height: 64,
      paddingHorizontal: 20,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },

    headerTitle: {
      color: colors.text,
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
      borderRadius: 18,
      padding: 22,
      gap: 10,
    },

    bannerLabel: {
      color: '#DDF5FF',
      fontSize: 12,
    },

    bannerTitle: {
      fontSize: 25,
      fontWeight: '800',
      color: '#FFFFFF',
    },

    bannerText: {
      color: '#EAF7FF',
      fontSize: 12,
      lineHeight: 19,
    },

    selectButton: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 13,
      borderRadius: 11,
      backgroundColor: 'rgba(255,255,255,0.20)',
      marginTop: 5,
    },

    buttonText: {
      color: '#FFFFFF',
      fontSize: 13,
      fontWeight: '700',
    },

    tabs: {
      flexDirection: 'row',
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 5,
      gap: 5,
      borderWidth: 1,
      borderColor: colors.border,
    },

    tab: {
      flex: 1,
      borderRadius: 9,
      paddingVertical: 13,
      alignItems: 'center',
    },

    activeTab: {
      backgroundColor: colors.activeTab,
    },

    primaryButton: {
      borderRadius: 12,
      backgroundColor: colors.activeTab,
      padding: 16,
      alignItems: 'center',
    },

    sectionTitle: {
      color: colors.text,
      fontSize: 15,
      fontWeight: '700',
      marginTop: 5,
    },

    title: {
      color: colors.text,
      fontSize: 13,
      fontWeight: '700',
      lineHeight: 20,
    },

    muted: {
      color: colors.muted,
      fontSize: 11,
      lineHeight: 18,
    },

    link: {
      color: colors.primary,
      fontSize: 11,
      fontWeight: '600',
      marginTop: 3,
    },

    metrics: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      gap: 10,
    },

    metricCard: {
      width: '48%',
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 15,
      gap: 9,
      borderWidth: 1,
      borderColor: colors.border,
    },

    metricValue: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.text,
    },

    iconBox: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center',
      justifyContent: 'center',
    },

    airportCard: {
      backgroundColor: colors.surface,
      borderRadius: 13,
      padding: 14,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 11,
      borderWidth: 1,
      borderColor: colors.border,
    },

    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 14,
      borderRadius: 12,
      backgroundColor: colors.input,
      gap: 10,
    },

    input: {
      flex: 1,
      fontSize: 13,
      color: colors.text,
      paddingVertical: 15,
    },

    card: {
      padding: 16,
      backgroundColor: colors.surface,
      borderRadius: 13,
      gap: 10,
      borderWidth: 1,
      borderColor: colors.border,
    },

    notice: {
      backgroundColor: colors.warningBackground,
      borderRadius: 12,
      padding: 14,
      gap: 7,
    },

    noticeText: {
      fontSize: 12,
      color: colors.warning,
      lineHeight: 19,
    },

    rawCard: {
      backgroundColor: '#10223B',
      padding: 17,
      borderRadius: 13,
      gap: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },

    rawTitle: {
      color: '#FFFFFF',
      fontSize: 13,
      fontWeight: '700',
    },

    rawText: {
      color: '#BEE7FF',
      fontSize: 12,
      fontFamily: 'monospace',
      lineHeight: 22,
    },

    loading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 15,
      gap: 10,
    },

    footer: {
      fontSize: 10,
      color: colors.muted,
      textAlign: 'center',
      lineHeight: 17,
    },
  });
}
