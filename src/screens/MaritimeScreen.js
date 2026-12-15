
import React, {
  useEffect,
  useMemo,
  useState,
} from 'react';
import MaritimeWarningScreen from './MaritimeWarningScreen';
import {
  View,
  Text,
  Modal,
  FlatList,
  ScrollView,
  TextInput,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import { Ionicons, Feather } from '@expo/vector-icons';

import { LinearGradient } from 'expo-linear-gradient';

import { API } from '../api/config';

import useApi from '../hooks/useApi';

import { COLORS } from '../constants/colors';

import { openURL } from '../utils/links';

import {
  valueWithUnit,
} from '../utils/weather';

import {
  SectionHeader,
  MenuItem,
} from '../components/Common';

import {
  DEFAULT_MARITIME,
  getMaritimeURL,
  getMaritimeRegions,
  searchMaritimeRegions,
  getMaritimeForecast,
  getForecastDays,
  getMaritimeValidity,
  getCurrentMaritime,
  formatMaritimeDate,
  getWaveColor,
} from '../api/maritimeApi';

// ==============================================
// MAIN SCREEN
// ==============================================

export default function MaritimeScreen() {
  const [warningTab, setWarningTab] = useState(null);
  const [region, setRegion] =
    useState(DEFAULT_MARITIME);

  const [pickerVisible, setPickerVisible] =
    useState(false);

  const [refresh, setRefresh] = useState(0);

  const [selectedDate, setSelectedDate] =
    useState(null);

  const [selectedTime, setSelectedTime] =
    useState(null);

  const [now, setNow] = useState(Date.now());

  const state = useApi(
    getMaritimeURL(region.code),
    refresh
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  // Prevent showing another region's forecast.
  const data =
    state.data?.code === region.code
      ? state.data
      : null;

  const forecast = useMemo(
    () => getMaritimeForecast(data),
    [data]
  );

  const days = useMemo(
    () => getForecastDays(forecast),
    [forecast]
  );

  const validity = getMaritimeValidity(
    data,
    now
  );

  const current =
    validity === 'valid'
      ? getCurrentMaritime(forecast, now)
      : null;

  const activeDate =
    days.some(([date]) => date === selectedDate)
      ? selectedDate
      : current?.local_datetime.slice(0, 10)
        || days[0]?.[0];

  const dailyForecast =
    days.find(([date]) =>
      date === activeDate
    )?.[1] || [];

  const selectedForecast =
    dailyForecast.find(item =>
      item.local_datetime === selectedTime
    );

  const activeForecast =
    selectedForecast ||
    dailyForecast.find(item =>
      item.local_datetime === current?.local_datetime
    ) ||
    dailyForecast[0] ||
    null;

  function selectRegion(item) {
    setRegion(item);
    setSelectedDate(null);
    setSelectedTime(null);
    setPickerVisible(false);
    setNow(Date.now());
  }

  function refreshData() {
    setNow(Date.now());
    setRefresh(value => value + 1);
  }

  const invalidResponse =
    !state.loading &&
    !state.error &&
    !!state.data &&
    (!data || forecast.length === 0);

  return (
    <>
      {/* REGION SELECTOR */}

      <Pressable
        style={styles.regionSelector}
        onPress={() => setPickerVisible(true)}
      >
        <View style={styles.regionIcon}>
          <Ionicons
            name="location-outline"
            size={25}
            color={COLORS.primary}
          />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.muted}>
            Wilayah perairan
          </Text>

          <Text style={styles.regionName}>
            {region.name}
          </Text>

          <Text style={styles.muted}>
            {region.province || region.code}
          </Text>
        </View>

        <Ionicons
          name="chevron-down"
          size={21}
          color={COLORS.primary}
        />
      </Pressable>

      {/* REFRESH */}

      <View style={styles.updateRow}>
        <Text style={[styles.muted, { flex: 1 }]}>
          {state.updatedAt
            ? 'Diambil: ' +
              new Date(state.updatedAt)
                .toLocaleString('id-ID')
            : 'Sumber data: BMKG'}
        </Text>

        <Pressable
          onPress={refreshData}
          disabled={state.loading}
          style={styles.refreshButton}
          accessibilityLabel="Perbarui prakiraan"
        >
          {state.loading ? (
            <ActivityIndicator
              color={COLORS.primary}
            />
          ) : (
            <Ionicons
              name="refresh-outline"
              size={22}
              color={COLORS.primary}
            />
          )}
        </Pressable>
      </View>

      {/* LOADING */}

      {state.loading && (
        <Notice text="Memuat prakiraan cuaca maritim..." />
      )}

      {/* ERROR */}

      {!!state.error && (
        <Notice
          error
          text={
            state.error +
            (state.stale
              ? ' Data lama ditampilkan. Pembaruan belum berhasil.'
              : '')
          }
        />
      )}

      {invalidResponse && (
        <Notice
          error
          text="Format respons prakiraan BMKG tidak dikenali atau data kosong."
        />
      )}

      {/* VALIDITY */}

      {!!data && validity === 'expired' && (
        <Notice
          error
          text="Prakiraan telah kedaluwarsa. Jangan gunakan data ini sebagai informasi kondisi laut terkini."
        />
      )}

      {!!data && validity === 'future' && (
        <Notice
          text="Prakiraan belum memasuki masa berlaku."
        />
      )}

      {!!data && validity === 'unknown' && (
        <Notice
          error
          text="Masa berlaku prakiraan belum dapat diverifikasi."
        />
      )}

      {/* MAIN FORECAST */}

      {!!activeForecast && (
        <>
          <MaritimeHero
            region={region}
            forecast={activeForecast}
            timezone={data?.time_zone}
          />

          <SectionHeader title="Kondisi Perairan" />

          <View style={styles.metrics}>
            <Metric
              icon="wind"
              feather
              label="Kecepatan angin"
              value={valueWithUnit(
                activeForecast.wind_speed,
                ' knot'
              )}
            />

            <Metric
              icon="compass-outline"
              label="Angin dari"
              value={activeForecast.wind_from}
            />

            <Metric
              icon="speedometer-outline"
              label="Hembusan angin"
              value={valueWithUnit(
                activeForecast.wind_gust,
                ' knot'
              )}
            />

            <Metric
              icon="thermometer-outline"
              label="Suhu udara"
              value={valueWithUnit(
                activeForecast.temp_avg,
                '°C'
              )}
            />

            <Metric
              icon="water-outline"
              label="Kelembapan"
              value={valueWithUnit(
                activeForecast.rh_avg,
                '%'
              )}
            />

            <Metric
              icon="navigate-outline"
              label="Kecepatan arus"
              value={valueWithUnit(
                activeForecast.current_speed,
                ' knot'
              )}
            />

            <Metric
              icon="swap-horizontal-outline"
              label="Arus menuju"
              value={activeForecast.current_to}
            />

            <Metric
              icon="partly-sunny-outline"
              label="Kondisi cuaca"
              value={activeForecast.weather}
            />
          </View>

          {/* FORECAST DATE TABS */}

          <SectionHeader title="Prakiraan 3 Hari" />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.dateTabs}
          >
            {days.map(([date]) => {
              const active = date === activeDate;

              const dayName = new Date(
                `${date}T12:00:00`
              ).toLocaleDateString('id-ID', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
              });

              return (
                <Pressable
                  key={date}
                  onPress={() => {
                    setSelectedDate(date);
                    setSelectedTime(null);
                  }}
                  style={[
                    styles.dateTab,
                    active && styles.dateTabActive,
                  ]}
                >
                  <Text style={[
                    styles.dateTabText,
                    active && { color: '#FFFFFF' },
                  ]}>
                    {dayName}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* FORECAST HOURS */}

          <Text style={styles.muted}>
            Pilih jam untuk melihat detail prakiraan.
            Waktu lokal {data?.time_zone || 'perairan'}.
          </Text>

          {dailyForecast.map(item => (
            <ForecastRow
              key={item.local_datetime}
              item={item}
              active={
                item.local_datetime ===
                activeForecast.local_datetime
              }
              timezone={data?.time_zone}
              onPress={() =>
                setSelectedTime(item.local_datetime)
              }
            />
          ))}

          {/* DATA INFORMATION */}

          <View style={styles.infoCard}>
            <Text style={styles.sectionTitle}>
              Informasi Data BMKG
            </Text>

            <Text style={styles.muted}>
              Produksi:{' '}
              {formatMaritimeDate(data?.issued)}
            </Text>

            <Text style={styles.muted}>
              Mulai berlaku:{' '}
              {formatMaritimeDate(data?.valid_from)}
            </Text>

            <Text style={styles.muted}>
              Berakhir:{' '}
              {formatMaritimeDate(data?.valid_to)}
            </Text>
          </View>
        </>
      )}

      {/* OFFICIAL WARNINGS */}

      <SectionHeader title="Peringatan Maritim" />

      
<MenuItem
  icon="warning-outline"
  title="Peringatan Gelombang Tinggi"
  subtitle="Wilayah dan kategori gelombang"
  onPress={() => setWarningTab('wave')}
/>

<MenuItem
  icon="water-outline"
  title="Peringatan Banjir Rob"
  subtitle="Wilayah pesisir berpotensi terdampak"
  onPress={() => setWarningTab('rob')}
/>

      <MenuItem
        icon="boat-outline"
        title="Portal Maritim BMKG"
        subtitle="Informasi maritim selengkapnya"
        onPress={() =>
          openURL('https://maritim.bmkg.go.id/')
        }
      />

      <Text style={styles.source}>
        Sumber: Badan Meteorologi, Klimatologi,
        dan Geofisika (BMKG).
        Prakiraan bukan jaminan keselamatan pelayaran.
        Periksa peringatan resmi sebelum beraktivitas di laut.
      </Text>
        {warningTab !== null && (
  <MaritimeWarningScreen
    initialTab={warningTab}
    onClose={() => setWarningTab(null)}
  />
)}
      {/* REGION PICKER */}

      {pickerVisible && (
        <MaritimePicker
          onClose={() => setPickerVisible(false)}
          onSelect={selectRegion}
          selectedCode={region.code}
        />
      )}
    </>
  );
}

// ==============================================
// MARITIME HERO
// ==============================================

function MaritimeHero({
  region,
  forecast,
  timezone,
}) {
  return (
    <LinearGradient
      colors={['#0054CC', '#00BCE6']}
      start={{ x: 0, y: 1 }}
      end={{ x: 1, y: 0 }}
      style={styles.hero}
    >
      <Text style={styles.heroLabel}>
        Prakiraan tinggi gelombang
      </Text>

      <Text style={styles.heroRegion}>
        {region.name}
      </Text>

      <View style={styles.heroMain}>
        <View style={{ flex: 1 }}>
          <Text style={styles.waveHeight}>
            {valueWithUnit(forecast.wave_height, ' m')}
          </Text>

          <View style={styles.waveBadge}>
            <Text style={styles.waveBadgeText}>
              {forecast.wave_cat || 'Kategori tidak tersedia'}
            </Text>
          </View>
        </View>

        <Feather
          name="wind"
          size={75}
          color="#FFFFFF"
        />
      </View>

      <View style={styles.heroBottom}>
        <Ionicons
          name="partly-sunny-outline"
          size={21}
          color="#FFFFFF"
        />

        <Text style={styles.heroCondition}>
          {forecast.weather || '—'}
        </Text>
      </View>

      <Text style={styles.heroLabel}>
        Prakiraan {forecast.local_datetime
          .replace('T', ' ')
          .slice(0, 16)} {timezone || ''}
      </Text>
    </LinearGradient>
  );
}

// ==============================================
// METRIC CARD
// ==============================================

function Metric({
  icon,
  label,
  value,
  feather,
}) {
  return (
    <View style={styles.metricCard}>
      <View style={styles.metricIcon}>
        {feather ? (
          <Feather
            name={icon}
            size={23}
            color={COLORS.primary}
          />
        ) : (
          <Ionicons
            name={icon}
            size={23}
            color={COLORS.primary}
          />
        )}
      </View>

      <Text style={styles.metricValue}>
        {value ?? '—'}
      </Text>

      <Text style={styles.muted}>
        {label}
      </Text>
    </View>
  );
}

// ==============================================
// FORECAST ROW
// ==============================================

function ForecastRow({
  item,
  active,
  timezone,
  onPress,
}) {
  const color = getWaveColor(item.wave_cat);

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.forecastRow,
        active && styles.forecastRowActive,
      ]}
    >
      <View style={styles.timeBox}>
        <Text style={styles.forecastTime}>
          {item.local_datetime.slice(11, 16)}
        </Text>

        <Text style={styles.muted}>
          {timezone || ''}
        </Text>
      </View>

      <Ionicons
        name={
          /hujan|petir/i.test(item.weather || '')
            ? 'rainy-outline'
            : 'partly-sunny-outline'
        }
        size={26}
        color={COLORS.primary}
      />

      <View style={{ flex: 1 }}>
        <Text style={styles.forecastCondition}>
          {item.weather || '—'}
        </Text>

        <Text style={styles.muted}>
          Angin {valueWithUnit(
            item.wind_speed,
            ' knot'
          )}
        </Text>
      </View>

      <View style={{ alignItems: 'flex-end' }}>
        <Text style={[
          styles.forecastWave,
          { color },
        ]}>
          {valueWithUnit(item.wave_height, ' m')}
        </Text>

        <Text style={{
          color,
          fontSize: 10,
        }}>
          {item.wave_cat || '—'}
        </Text>
      </View>
    </Pressable>
  );
}

// ==============================================
// STATUS MESSAGE
// ==============================================

function Notice({ text, error = false }) {
  return (
    <View style={[
      styles.notice,
      error && styles.errorNotice,
    ]}>
      <Ionicons
        name={
          error
            ? 'alert-circle-outline'
            : 'information-circle-outline'
        }
        size={23}
        color={
          error ? '#B91C1C' : COLORS.primary
        }
      />

      <Text style={[
        styles.noticeText,
        error && { color: '#B91C1C' },
      ]}>
        {text}
      </Text>
    </View>
  );
}

// ==============================================
// MARITIME REGION PICKER
// ==============================================

function MaritimePicker({
  onClose,
  onSelect,
  selectedCode,
}) {
  const [query, setQuery] = useState('');
  const [refresh, setRefresh] = useState(0);

  const state = useApi(
    API.maritime,
    refresh
  );

  const regions = useMemo(
    () => getMaritimeRegions(state.data),
    [state.data]
  );

  const filtered = searchMaritimeRegions(
    regions,
    query
  );

  return (
    <Modal
      visible
      animationType="slide"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.modal}>
        <View style={styles.modalHeader}>
          <Pressable onPress={onClose}>
            <Ionicons
              name="arrow-back"
              size={25}
              color={COLORS.text}
            />
          </Pressable>

          <Text style={styles.modalTitle}>
            Pilih Perairan
          </Text>

          <Pressable onPress={() =>
            setRefresh(value => value + 1)
          }>
            <Ionicons
              name="refresh-outline"
              size={24}
              color={COLORS.primary}
            />
          </Pressable>
        </View>

        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={23}
            color={COLORS.muted}
          />

          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Cari nama perairan atau provinsi..."
            placeholderTextColor={COLORS.muted}
            style={styles.searchInput}
          />

          {!!query && (
            <Pressable onPress={() => setQuery('')}>
              <Ionicons
                name="close-circle"
                size={20}
                color={COLORS.muted}
              />
            </Pressable>
          )}
        </View>

        <Text style={styles.muted}>
          {filtered.length} wilayah perairan
        </Text>

        {state.loading && (
          <ActivityIndicator
            size="large"
            color={COLORS.primary}
          />
        )}

        {!!state.error && (
          <Notice
            error
            text={state.error}
          />
        )}

        {!state.loading &&
          !state.error &&
          regions.length === 0 && (
            <Notice
              error
              text="Daftar wilayah kosong atau format API tidak dikenali."
            />
          )}

        <FlatList
          data={filtered}
          keyExtractor={item => item.code}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom: 20,
            gap: 8,
          }}
          renderItem={({ item }) => (
            <Pressable
              style={[
                styles.regionItem,
                item.code === selectedCode &&
                  styles.forecastRowActive,
              ]}
              onPress={() => onSelect(item)}
            >
              <View style={styles.regionIcon}>
                <Ionicons
                  name="boat-outline"
                  size={23}
                  color={COLORS.primary}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.regionName}>
                  {item.name}
                </Text>

                <Text style={styles.muted}>
                  {[item.province, item.code]
                    .filter(Boolean)
                    .join(' · ')}
                </Text>
              </View>

              <Ionicons
                name={
                  item.code === selectedCode
                    ? 'checkmark-circle'
                    : 'chevron-forward'
                }
                size={21}
                color={COLORS.primary}
              />
            </Pressable>
          )}
          ListEmptyComponent={
            !state.loading &&
            !state.error &&
            regions.length > 0
              ? (
                <Text style={styles.source}>
                  Wilayah perairan tidak ditemukan.
                </Text>
              )
              : null
          }
        />
      </SafeAreaView>
    </Modal>
  );
}

// ==============================================
// STYLES
// ==============================================

const styles = StyleSheet.create({
  regionSelector: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  regionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EAF4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  regionName: {
    color: COLORS.text,
    fontWeight: '700',
    fontSize: 13,
    marginVertical: 3,
  },

  muted: {
    fontSize: 11,
    color: COLORS.muted,
    lineHeight: 17,
  },

  updateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  refreshButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EAF4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  hero: {
    borderRadius: 17,
    padding: 20,
    gap: 9,
    overflow: 'hidden',
  },

  heroLabel: {
    color: '#DDF5FF',
    fontSize: 11,
  },

  heroRegion: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  heroMain: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 110,
    gap: 10,
  },

  waveHeight: {
    color: '#FFFFFF',
    fontSize: 46,
    fontWeight: '800',
    letterSpacing: -1.5,
  },

  waveBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },

  waveBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  heroBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  heroCondition: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
  },

  metrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },

  metricCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 15,
    gap: 8,
    minHeight: 115,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  metricIcon: {
    width: 39,
    height: 39,
    borderRadius: 11,
    backgroundColor: '#EAF4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  metricValue: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '800',
  },

  dateTabs: {
    gap: 8,
    paddingVertical: 3,
  },

  dateTab: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  dateTabActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  dateTabText: {
    fontSize: 12,
    color: COLORS.text,
    fontWeight: '600',
  },

  forecastRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  forecastRowActive: {
    backgroundColor: '#EAF4FF',
    borderColor: COLORS.primary,
  },

  timeBox: {
    width: 46,
  },

  forecastTime: {
    color: COLORS.text,
    fontWeight: '700',
    fontSize: 13,
  },

  forecastCondition: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '600',
  },

  forecastWave: {
    fontSize: 15,
    fontWeight: '800',
  },

  infoCard: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 14,
    gap: 8,
  },

  sectionTitle: {
    color: COLORS.text,
    fontWeight: '700',
    fontSize: 14,
  },

  notice: {
    backgroundColor: '#EAF4FF',
    borderRadius: 12,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  errorNotice: {
    backgroundColor: '#FEE2E2',
  },

  noticeText: {
    flex: 1,
    color: COLORS.primary,
    fontSize: 12,
    lineHeight: 19,
  },

  modal: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 20,
    gap: 15,
  },

  modalHeader: {
    height: 62,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderRadius: 13,
    backgroundColor: '#EAF0F6',
    gap: 10,
  },

  searchInput: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 13,
    color: COLORS.text,
  },

  regionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },

  source: {
    fontSize: 10,
    lineHeight: 17,
    textAlign: 'center',
    color: COLORS.muted,
    marginVertical: 10,
  },
});
