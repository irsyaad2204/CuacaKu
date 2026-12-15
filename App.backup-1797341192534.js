
import React, { useEffect, useState } from 'react';
import { API } from './src/api/config';

import useApi from './src/hooks/useApi';

import {
  getWeatherSlots,
  getTimestamp,
  getCurrentWeather,
  getDailyWeather,
  formatDate,
  valueWithUnit,
} from './src/utils/weather';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Pressable,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
  Linking,
  Share,
  Alert,
} from 'react-native';

import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';

import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, Feather } from '@expo/vector-icons';

// ==================================================
// CONFIGURATION
// ==================================================

const COLORS = {
  primary: '#0064D9',
  secondary: '#00BFE5',
  orange: '#FF9226',
  background: '#F7F9FC',
  white: '#FFFFFF',
  text: '#10223B',
  muted: '#8794A4',
  border: '#EDF0F4',
};

// ==================================================
// DATA HELPERS
// ==================================================

function getWeatherSlots(data) {
  const groups = data?.data?.[0]?.cuaca;

  return Array.isArray(groups)
    ? groups.flat().filter(item => item?.local_datetime)
    : [];
}

function getEarthquakes(data) {
  const value = data?.Infogempa?.gempa;

  if (Array.isArray(value)) return value;

  return value ? [value] : [];
}

function getTimestamp(item) {
  const raw = item?.utc_datetime || item?.datetime;

  if (!raw) return NaN;

  const normalized = String(raw).replace(' ', 'T');

  return Date.parse(
    /Z$|[+-]\d{2}:\d{2}$/.test(normalized)
      ? normalized
      : `${normalized}Z`
  );
}

function getCurrentWeather(slots) {
  const now = Date.now();

  return slots
    .filter(item => getTimestamp(item) <= now)
    .sort((a, b) => getTimestamp(b) - getTimestamp(a))[0]
    || slots[0];
}

function getDailyWeather(slots) {
  const result = {};

  slots.forEach(item => {
    const date = item.local_datetime?.slice(0, 10);

    if (!date) return;

    if (!result[date]) {
      result[date] = [];
    }

    result[date].push(item);
  });

  return Object.entries(result);
}

function formatDate(date = new Date()) {
  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function valueWithUnit(value, unit = '') {
  return value === undefined ||
    value === null ||
    value === ''
    ? '—'
    : `${value}${unit}`;
}

function openURL(url) {
  Linking.openURL(url).catch(() => {
    Alert.alert('Gagal membuka tautan');
  });
}

// ==================================================
// REUSABLE COMPONENTS
// ==================================================

function SectionHeader({ title, action, onPress }) {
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
        <ActivityIndicator color={COLORS.primary} />

        <Text style={styles.mutedText}>
          Memperbarui data BMKG...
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

        {state.stale && (
          <Text style={styles.errorText}>
            Menampilkan data terakhir yang tersimpan
            sementara. Data belum berhasil diperbarui.
          </Text>
        )}
      </View>
    );
  }

  return null;
}

function WeatherIcon({ condition = '', size = 110 }) {
  let icon = 'partly-sunny';
  let color = '#FFE39B';

  if (/petir/i.test(condition)) {
    icon = 'thunderstorm';
    color = '#E1E7EF';
  } else if (/hujan|gerimis/i.test(condition)) {
    icon = 'rainy';
    color = '#F2F7FC';
  } else if (/cerah berawan/i.test(condition)) {
    icon = 'partly-sunny';
  } else if (/berawan|kabut|asap/i.test(condition)) {
    icon = 'cloudy';
    color = '#F2F7FC';
  } else if (/cerah/i.test(condition)) {
    icon = 'sunny';
  }

  if (icon === 'partly-sunny') {
    return (
      <View style={{ width: size, height: size }}>
        <Ionicons
          name="sunny"
          size={size * 0.78}
          color="#FFD66B"
          style={{ position: 'absolute', top: 0, left: 0 }}
        />

        <Ionicons
          name="cloud"
          size={size * 0.85}
          color="#F8FCFF"
          style={{
            position: 'absolute',
            right: 0,
            bottom: 0,
            textShadowColor: '#9CB9CC',
            textShadowRadius: 6,
            textShadowOffset: { width: 0, height: 4 },
          }}
        />
      </View>
    );
  }

  return (
    <Ionicons
      name={icon}
      size={size}
      color={color}
    />
  );
}

// ==================================================
// HEADER
// ==================================================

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

// ==================================================
// WEATHER CARD
// ==================================================

function WeatherCard({ weather, location, detail }) {
  return (
    <LinearGradient
      colors={['#0054CC', '#00BCE6', '#D3EFDE']}
      start={{ x: 0, y: 1 }}
      end={{ x: 1, y: 0 }}
      locations={[0, 0.7, 1]}
      style={styles.weatherCard}
    >
      <Text style={styles.weatherDate}>
        {formatDate()}
      </Text>

      <Text style={styles.weatherLocation}>
        {location}
      </Text>

      <View style={styles.weatherMain}>
        <View style={{ flex: 1 }}>
          <Text style={styles.temperature}>
            {valueWithUnit(weather?.t, '°')}
          </Text>

          <Text style={styles.weatherCondition}>
            {weather?.weather_desc || 'Data belum tersedia'}
          </Text>

          {!!weather?.local_datetime && (
            <Text style={styles.forecastTime}>
              Prakiraan {weather.local_datetime.slice(11, 16)}
            </Text>
          )}
        </View>

        <WeatherIcon
          condition={weather?.weather_desc}
          size={125}
        />
      </View>

      {detail && (
        <View style={styles.weatherMetrics}>
          <WeatherMetric
            icon="water-outline"
            value={valueWithUnit(weather?.hu, '%')}
            label="Kelembapan"
            color="#69E6FF"
          />

          <WeatherMetric
            icon="speedometer-outline"
            value={valueWithUnit(weather?.ws, ' km/jam')}
            label="Kecepatan Angin"
            color="#FFE88C"
          />

          <WeatherMetric
            icon="compass-outline"
            value={weather?.wd || '—'}
            label="Arah Angin"
            color="#C0FFBC"
          />
        </View>
      )}
    </LinearGradient>
  );
}

function WeatherMetric({ icon, value, label, color }) {
  return (
    <View style={styles.weatherMetric}>
      <Ionicons
        name={icon}
        size={22}
        color={color}
      />

      <Text style={styles.metricValue}>
        {value}
      </Text>

      <Text style={styles.metricLabel}>
        {label}
      </Text>
    </View>
  );
}

// ==================================================
// EARTHQUAKE CARD
// ==================================================

function EarthquakeMap({ file }) {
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
      source={{ uri: `https://cdn.bmkg.go.id/${file}` }}
      style={styles.mapImage}
      resizeMode="contain"
      onError={() => setFailed(true)}
    />
  );
}

function EarthquakeCard({ earthquake }) {
  return (
    <View style={styles.earthquakeCard}>
      <EarthquakeMap
        key={earthquake?.Shakemap || 'empty'}
        file={earthquake?.Shakemap}
      />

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

function ReportButton() {
  return (
    <Pressable
      style={styles.orangeButton}
      onPress={() =>
        Alert.alert(
          'Informasi gempa',
          'Aplikasi belum mendukung pengiriman laporan langsung. Buka portal resmi BMKG?',
          [
            { text: 'Batal', style: 'cancel' },
            {
              text: 'Buka BMKG',
              onPress: () =>
                openURL('https://www.bmkg.go.id/'),
            },
          ]
        )
      }
    >
      <Text style={styles.orangeButtonText}>
        Saya juga merasakannya
      </Text>
    </Pressable>
  );
}

// ==================================================
// HOME SCREEN
// ==================================================

function HomeScreen({
  weather,
  earthquake,
  location,
  weatherState,
  earthquakeState,
  onWeather,
  onEarthquake,
}) {
  return (
    <>
      <ApiStatus state={weatherState} />

      <Pressable onPress={onWeather}>
        <WeatherCard
          weather={weather}
          location={location}
        />
      </Pressable>

      <SectionHeader
        title="Gempa Bumi Terkini"
        action="Selengkapnya"
        onPress={onEarthquake}
      />

      <ApiStatus state={earthquakeState} />

      <Pressable onPress={onEarthquake}>
        <EarthquakeCard earthquake={earthquake} />
      </Pressable>

      {!!earthquake && (
        <>
          <View style={styles.locationBox}>
            <Ionicons
              name="location-outline"
              size={20}
              color={COLORS.primary}
            />

            <Text style={styles.locationText}>
              {earthquake.Wilayah}
            </Text>
          </View>

          <ReportButton />
        </>
      )}

      <Text style={styles.sourceText}>
        Sumber data: BMKG
      </Text>
    </>
  );
}

// ==================================================
// WEATHER SCREEN
// ==================================================

function WeatherScreen({
  weather,
  slots,
  location,
  weatherState,
}) {
  const upcoming = slots
    .filter(item => getTimestamp(item) > Date.now())
    .sort((a, b) => getTimestamp(a) - getTimestamp(b));

  const daily = getDailyWeather(upcoming);

  return (
    <>
      <ApiStatus state={weatherState} />

      <WeatherCard
        weather={weather}
        location={location}
        detail
      />

      <SectionHeader title="Prakiraan per 3 jam" />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.hourList}
      >
        {upcoming.slice(0, 8).map((item, index) => (
          <View
            key={item.local_datetime}
            style={[
              styles.hourCard,
              index === 0 && styles.activeHourCard,
            ]}
          >
            <Text style={styles.hourTime}>
              {item.local_datetime.slice(11, 16)}
            </Text>

            <Ionicons
              name={
                /hujan|gerimis|petir/i.test(
                  item.weather_desc || ''
                )
                  ? 'rainy-outline'
                  : 'partly-sunny-outline'
              }
              size={26}
              color={COLORS.primary}
            />

            <Text style={styles.hourTemperature}>
              {valueWithUnit(item.t, '°')}
            </Text>
          </View>
        ))}
      </ScrollView>

      <SectionHeader title="Prakiraan Harian" />

      {daily.map(([date, items]) => {
        const first = items[0];

        const temperatures = items
          .map(item => Number(item.t))
          .filter(Number.isFinite);

        const temperature = temperatures.length
          ? `${Math.min(...temperatures)}–${Math.max(...temperatures)}°`
          : '—';

        return (
          <View key={date} style={styles.dailyCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.dailyTitle}>
                {new Date(`${date}T12:00:00`)
                  .toLocaleDateString('id-ID', {
                    weekday: 'long',
                  })}
              </Text>

              <Text style={styles.dailySubtitle}>
                {date}
              </Text>
            </View>

            <View style={{ flex: 1.2 }}>
              <Text style={styles.dailyTitle}>
                {temperature}
              </Text>

              <Text style={styles.dailySubtitle}>
                {valueWithUnit(first.hu, '%')} kelembapan
              </Text>
            </View>

            <View style={styles.dailyIcon}>
              <Ionicons
                name={
                  /hujan|gerimis|petir/i.test(
                    first.weather_desc || ''
                  )
                    ? 'rainy-outline'
                    : 'partly-sunny-outline'
                }
                size={24}
                color={COLORS.primary}
              />

              <Text style={styles.dailySubtitle}>
                {first.weather_desc}
              </Text>
            </View>
          </View>
        );
      })}

      {!daily.length && !weatherState.loading && (
        <Text style={styles.mutedText}>
          Prakiraan mendatang belum tersedia.
        </Text>
      )}

      <Text style={styles.sourceText}>
        Prakiraan tersedia hingga 3 hari · BMKG
      </Text>
    </>
  );
}

// ==================================================
// EARTHQUAKE SCREEN
// ==================================================

function EarthquakeScreen({
  earthquake,
  earthquakes,
  state,
  mode,
  setMode,
  onRefresh,
  onSelect,
}) {
  const tabs = [
    ['latest', 'Terkini'],
    ['major', 'M ≥ 5.0'],
    ['felt', 'Dirasakan'],
  ];

  return (
    <>
      <View style={styles.quakeTabs}>
        {tabs.map(([id, label]) => (
          <Pressable
            key={id}
            onPress={() => setMode(id)}
            style={[
              styles.quakeTab,
              mode === id && styles.activeQuakeTab,
            ]}
          >
            <Text
              style={[
                styles.quakeTabText,
                mode === id && styles.activeQuakeTabText,
              ]}
            >
              {label}
            </Text>
          </Pressable>
        ))}

        <Pressable
          onPress={onRefresh}
          style={styles.quakeTab}
        >
          <Ionicons
            name="refresh-outline"
            size={18}
            color={COLORS.primary}
          />
        </Pressable>
      </View>

      <ApiStatus state={state} />

      <EarthquakeCard earthquake={earthquake} />

      {!!earthquake && (
        <>
          <View style={styles.quakeDetailCard}>
            <DetailRow
              icon="location-outline"
              value={earthquake.Wilayah}
            />

            <DetailRow
              icon="locate-outline"
              value={earthquake.Coordinates}
            />

            <DetailRow
              icon="water-outline"
              value={
                earthquake.Potensi ||
                'Informasi tsunami tidak tersedia'
              }
            />

            {!!earthquake.Dirasakan && (
              <DetailRow
                icon="pulse-outline"
                value={earthquake.Dirasakan}
              />
            )}
          </View>

          <ReportButton />
        </>
      )}

      {mode !== 'latest' && (
        <>
          <SectionHeader title="Daftar gempa" />

          {earthquakes.map((item, index) => (
            <Pressable
              key={`${item.DateTime}-${index}`}
              style={styles.dailyCard}
              onPress={() => onSelect(item)}
            >
              <View style={styles.magnitudeBadge}>
                <Text style={styles.magnitudeText}>
                  {item.Magnitude}
                </Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.dailyTitle}>
                  {item.Wilayah}
                </Text>

                <Text style={styles.dailySubtitle}>
                  {item.Tanggal} · {item.Jam}
                </Text>
              </View>
            </Pressable>
          ))}
        </>
      )}

      <Text style={styles.sourceText}>
        Informasi resmi BMKG. Bukan sistem peringatan real-time.
      </Text>
    </>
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

// ==================================================
// MARITIME & MORE SCREEN
// ==================================================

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

function MaritimeScreen() {
  return (
    <>
      <SectionHeader title="Informasi Maritim" />

      <MenuItem
        icon="boat-outline"
        title="Cuaca Perairan"
        subtitle="Portal prakiraan maritim BMKG"
        onPress={() =>
          openURL('https://maritim.bmkg.go.id/')
        }
      />

      <MenuItem
        icon="water-outline"
        title="Gelombang Tinggi"
        subtitle="Informasi resmi BMKG Maritim"
        onPress={() =>
          openURL('https://maritim.bmkg.go.id/')
        }
      />

      <MenuItem
        icon="warning-outline"
        title="Banjir Rob"
        subtitle="Peringatan wilayah pesisir"
        onPress={() =>
          openURL('https://maritim.bmkg.go.id/')
        }
      />

      <Text style={styles.sourceText}>
        Data maritim dalam aplikasi belum diintegrasikan.
      </Text>
    </>
  );
}

function MoreScreen() {
  return (
    <>
      <SectionHeader title="Informasi Lainnya" />

      <MenuItem
        icon="thunderstorm-outline"
        title="Peringatan Dini Cuaca"
        subtitle="Informasi cuaca ekstrem BMKG"
        onPress={() =>
          openURL('https://www.bmkg.go.id/')
        }
      />

      <MenuItem
        icon="water-outline"
        title="Peringatan Tsunami"
        subtitle="Indonesia Tsunami Early Warning System"
        onPress={() =>
          openURL('https://inatews.bmkg.go.id/')
        }
      />

      <MenuItem
        icon="airplane-outline"
        title="Cuaca Penerbangan"
        subtitle="Informasi cuaca bandara"
        onPress={() =>
          openURL('https://aviation.bmkg.go.id/')
        }
      />

      <MenuItem
        icon="information-circle-outline"
        title="Tentang CuacaNusa"
        subtitle="Informasi sumber data aplikasi"
        onPress={() =>
          Alert.alert(
            'CuacaNusa',
            'Aplikasi pemantauan cuaca dan gempa dengan sumber data BMKG.'
          )
        }
      />
    </>
  );
}

// ==================================================
// BOTTOM NAVIGATION
// ==================================================

function BottomNavigation({ active, onChange }) {
  const items = [
    ['home', 'home-outline', 'Beranda'],
    ['weather', 'partly-sunny-outline', 'Cuaca'],
    ['quake', 'pulse-outline', 'Gempa'],
    ['maritime', 'wind', 'Maritim'],
    ['more', 'menu-outline', 'Lainnya'],
  ];

  return (
    <View style={styles.bottomNavigation}>
      {items.map(([id, icon, label]) => {
        const selected = active === id;

        return (
          <Pressable
            key={id}
            accessibilityLabel={label}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(id)}
            style={styles.navItem}
          >
            <View
              style={[
                styles.navIcon,
                selected && styles.activeNavIcon,
              ]}
            >
              {id === 'maritime' ? (
                <Feather
                  name="wind"
                  size={23}
                  color={
                    selected ? '#FFFFFF' : COLORS.text
                  }
                />
              ) : (
                <Ionicons
                  name={icon}
                  size={23}
                  color={
                    selected ? '#FFFFFF' : COLORS.text
                  }
                />
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

// ==================================================
// MAIN APPLICATION
// ==================================================

function MainApp() {
  const [tab, setTab] = useState('home');
  const [refresh, setRefresh] = useState(0);
  const [quakeMode, setQuakeMode] = useState('latest');
  const [selectedQuake, setSelectedQuake] = useState(null);

  const weatherState = useApi(API.weather, refresh);

  const latestState = useApi(API.latest, refresh);

  const historyState = useApi(
    tab === 'quake' && quakeMode !== 'latest'
      ? API[quakeMode]
      : null,
    refresh
  );

  const slots = getWeatherSlots(weatherState.data);

  const weather = getCurrentWeather(slots);

  const latest = getEarthquakes(latestState.data)[0];

  const quakeState =
    quakeMode === 'latest' ? latestState : historyState;

  const earthquakes = getEarthquakes(quakeState.data);

  const earthquake = selectedQuake || earthquakes[0];

  const region = weatherState.data?.lokasi;

  const location = region?.desa
    ? `${region.desa}, ${region.kotkab || ''}`
    : 'Kedungmundu, Semarang';

  const titles = {
    home: 'Beranda',
    weather: 'Cuaca',
    quake: 'Gempa Bumi',
    maritime: 'Maritim',
    more: 'Lainnya',
  };

  function changeTab(next) {
    setSelectedQuake(null);

    if (next === 'quake') {
      setQuakeMode('latest');
    }

    setTab(next);
  }

  function changeQuakeMode(mode) {
    setSelectedQuake(null);
    setQuakeMode(mode);
  }

  function refreshData() {
    setSelectedQuake(null);
    setRefresh(previous => previous + 1);
  }

  function headerAction() {
    if (tab === 'home') {
      changeTab('more');
      return;
    }

    const message =
      tab === 'quake' && earthquake
        ? `BMKG: M ${earthquake.Magnitude}, ${earthquake.Wilayah}`
        : `CuacaNusa - Informasi ${titles[tab]}`;

    Share.share({
      message: `${message}\nhttps://www.bmkg.go.id/`,
    }).catch(() => {});
  }

  function renderScreen() {
    switch (tab) {
      case 'weather':
        return (
          <WeatherScreen
            weather={weather}
            slots={slots}
            location={location}
            weatherState={weatherState}
          />
        );

      case 'quake':
        return (
          <EarthquakeScreen
            earthquake={earthquake}
            earthquakes={earthquakes}
            state={quakeState}
            mode={quakeMode}
            setMode={changeQuakeMode}
            onRefresh={refreshData}
            onSelect={setSelectedQuake}
          />
        );

      case 'maritime':
        return <MaritimeScreen />;

      case 'more':
        return <MoreScreen />;

      default:
        return (
          <HomeScreen
            weather={weather}
            earthquake={latest}
            location={location}
            weatherState={weatherState}
            earthquakeState={latestState}
            onWeather={() => changeTab('weather')}
            onEarthquake={() => changeTab('quake')}
          />
        );
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />

      <Header
        title={titles[tab]}
        settings={tab === 'home'}
        onAction={headerAction}
      />

      <ScrollView
        key={tab}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={
              weatherState.loading ||
              latestState.loading ||
              historyState.loading
            }
            colors={[COLORS.primary]}
            onRefresh={refreshData}
          />
        }
      >
        {renderScreen()}
      </ScrollView>

      <BottomNavigation
        active={tab}
        onChange={changeTab}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MainApp />
    </SafeAreaProvider>
  );
}

// ==================================================
// STYLES
// ==================================================

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
    gap: 14,
  },

  header: {
    height: 62,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },

  logo: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    gap: 10,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },

  sectionAction: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },

  weatherCard: {
    borderRadius: 16,
    padding: 19,
    overflow: 'hidden',
  },

  weatherDate: {
    fontSize: 11,
    color: '#E1F6FF',
  },

  weatherLocation: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
    marginTop: 5,
  },

  weatherMain: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    minHeight: 130,
  },

  temperature: {
    fontSize: 64,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: -3,
  },

  weatherCondition: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '500',
  },

  forecastTime: {
    color: '#DDF5FF',
    fontSize: 10,
    marginTop: 5,
  },

  weatherMetrics: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 71, 127, 0.22)',
    borderRadius: 12,
    paddingVertical: 17,
    paddingHorizontal: 5,
    marginTop: 17,
  },

  weatherMetric: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },

  metricValue: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },

  metricLabel: {
    fontSize: 10,
    color: '#D8F1FF',
    textAlign: 'center',
  },

  earthquakeCard: {
    backgroundColor: '#78CDE7',
    borderRadius: 16,
    padding: 12,
    gap: 10,
    overflow: 'hidden',
  },

  mapImage: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    backgroundColor: '#B6E5F2',
  },

  mapEmpty: {
    height: 170,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  mapEmptyText: {
    color: '#FFFFFF',
    fontSize: 12,
  },

  earthquakeMetrics: {
    flexDirection: 'row',
    backgroundColor: 'rgba(26, 100, 140, 0.30)',
    borderRadius: 10,
    paddingVertical: 15,
    paddingHorizontal: 3,
  },

  locationBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 15,
  },

  locationText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },

  orangeButton: {
    backgroundColor: COLORS.orange,
    borderRadius: 13,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  orangeButtonText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 13,
  },

  hourList: {
    gap: 9,
    paddingVertical: 4,
  },

  hourCard: {
    width: 65,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    gap: 9,
  },

  activeHourCard: {
    backgroundColor: '#EAF4FF',
  },

  hourTime: {
    fontSize: 11,
    color: COLORS.muted,
  },

  hourTemperature: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },

  dailyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 13,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    elevation: 1,
  },

  dailyTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },

  dailySubtitle: {
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 5,
    lineHeight: 15,
  },

  dailyIcon: {
    flex: 1,
    alignItems: 'center',
  },

  quakeTabs: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  quakeTab: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'transparent',
  },

  activeQuakeTab: {
    borderColor: COLORS.primary,
    backgroundColor: '#F0F7FF',
  },

  quakeTabText: {
    fontSize: 12,
    color: COLORS.muted,
  },

  activeQuakeTabText: {
    color: COLORS.primary,
    fontWeight: '700',
  },

  quakeDetailCard: {
    borderRadius: 13,
    backgroundColor: COLORS.white,
    padding: 17,
    gap: 17,
    elevation: 1,
  },

  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  detailText: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13,
    lineHeight: 19,
  },

  magnitudeBadge: {
    backgroundColor: '#E7F3FF',
    padding: 13,
    borderRadius: 12,
  },

  magnitudeText: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primary,
  },

  menuCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 14,
    borderRadius: 15,
    gap: 12,
  },

  menuIcon: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: '#EDF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  bottomNavigation: {
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    paddingTop: 10,
    paddingBottom: 8,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  navIcon: {
    width: 45,
    height: 45,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  activeNavIcon: {
    backgroundColor: COLORS.primary,
  },

  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
  },

  errorBox: {
    backgroundColor: '#FFF0F0',
    borderRadius: 10,
    padding: 12,
  },

  errorText: {
    color: '#B83939',
    fontSize: 12,
  },

  mutedText: {
    color: COLORS.muted,
    fontSize: 12,
  },

  sourceText: {
    textAlign: 'center',
    fontSize: 10,
    color: COLORS.muted,
    marginVertical: 7,
    lineHeight: 16,
  },
});
