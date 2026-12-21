import PageTransition from '../components/PageTransition';

import React, { useState } from 'react';
import ConnectionBanner from '../components/ConnectionBanner';
import {
  ScrollView,
  StatusBar,
  RefreshControl,
  Share,
} from 'react-native';
import useForegroundRefresh from '../hooks/useForegroundRefresh';
import {
  SafeAreaView,
} from 'react-native-safe-area-context';
import {
  useTheme,
} from '../context/ThemeContext';
// ================================================
// API & HOOKS
// ================================================

import {
  API,
  getWeatherURL,
} from '../api/config';

import useApi from '../hooks/useApi';

import useSavedLocations from
  '../hooks/useSavedLocations';

// ================================================
// CONSTANTS & STYLES
// ================================================

import { COLORS } from '../constants/colors';
import styles from '../styles/appStyles';

// ================================================
// UTILITIES
// ================================================

import {
  getWeatherSlots,
  getCurrentWeather,
} from '../utils/weather';

import {
  getEarthquakes,
} from '../utils/earthquake';

// ================================================
// COMPONENTS
// ================================================

import { Header } from '../components/Common';

import BottomNavigation from
  '../components/BottomNavigation';

import LocationPicker from
  '../components/LocationPicker';

import LocationPanel from
  '../components/LocationPanel';

// ================================================
// SCREENS
// ================================================

import HomeScreen from '../screens/HomeScreen';
import WeatherScreen from '../screens/WeatherScreen';
import EarthquakeScreen from '../screens/EarthquakeScreen';
import MaritimeScreen from '../screens/MaritimeScreen';
import MoreScreen from '../screens/MoreScreen';

const TITLES = {
  home: 'Beranda',
  weather: 'Cuaca',
  quake: 'Gempa Bumi',
  maritime: 'Maritim',
  more: 'Lainnya',
};

export default function AppNavigator() {
  // Navigation
  const [tab, setTab] = useState('home');
  const [refresh, setRefresh] = useState(0);

  // Location modal
  const [locationVisible, setLocationVisible] =
    useState(false);

  // Earthquake
  const [quakeMode, setQuakeMode] =
    useState('latest');

  const [selectedQuake, setSelectedQuake] =
    useState(null);
  const { colors } = useTheme();
  // ==============================================
  // LOCAL STORAGE
  // ==============================================

  const savedLocations = useSavedLocations();

  const {
    ready,
    storageError,
    selectedLocation,
    favorites,
    isFavorite,
    selectLocation,
    toggleFavorite,
    removeFavorite,
  } = savedLocations;

  // ==============================================
  // API REQUESTS
  // ==============================================

  const weatherState = useApi(
    ready
      ? getWeatherURL(selectedLocation.code)
      : null,
    refresh
  );

  const earthquakeRefresh =
  useForegroundRefresh(60000);

const latestState = useApi(
  API.latest,
  refresh + earthquakeRefresh
);

  const historyState = useApi(
    tab === 'quake' && quakeMode !== 'latest'
      ? API[quakeMode]
      : null,
    refresh
  );

  // ==============================================
  // WEATHER DATA
  // ==============================================

  const slots = getWeatherSlots(
    weatherState.data
  );

  const weather = getCurrentWeather(slots);

  const region = weatherState.data?.lokasi;

  const location = region?.desa
    ? [
        region.desa,
        region.kotkab,
      ].filter(Boolean).join(', ')
    : [
        selectedLocation.name,
        selectedLocation.city,
      ].filter(Boolean).join(', ');

  // ==============================================
  // EARTHQUAKE DATA
  // ==============================================

  const latest = getEarthquakes(
    latestState.data
  )[0];

  const quakeState =
    quakeMode === 'latest'
      ? latestState
      : historyState;

  const earthquakes = getEarthquakes(
    quakeState.data
  );

  const earthquake =
    selectedQuake || earthquakes[0];

  // ==============================================
  // NAVIGATION HANDLERS
  // ==============================================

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

  // ==============================================
  // LOCATION HANDLERS
  // ==============================================

  function handleLocationSelect(location) {
    const success = selectLocation(location);

    if (!success) return;

    setLocationVisible(false);
    setTab('weather');
  }

  // ==============================================
  // HEADER ACTION
  // ==============================================

  function headerAction() {
    if (tab === 'home') {
      changeTab('more');
      return;
    }

    const message =
      tab === 'quake' && earthquake
        ? `BMKG: M ${earthquake.Magnitude}, ${earthquake.Wilayah}`
        : `CuacaKu - Informasi ${TITLES[tab]}`;

    Share.share({
      message:
        `${message}\nhttps://www.bmkg.go.id/`,
    }).catch(() => {});
  }

  // ==============================================
  // SCREEN RENDERER
  // ==============================================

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
        return (
  <MoreScreen
    selectedLocation={selectedLocation}
  />
);

      default:
        return (
          <HomeScreen
            weather={weather}
            earthquake={latest}
            location={location}
            weatherState={weatherState}
            earthquakeState={latestState}
            onWeather={() =>
              changeTab('weather')
            }
            onEarthquake={() =>
              changeTab('quake')
            }
          />
        );
    }
  }

  // ==============================================
  // MAIN UI
  // ==============================================

  return (
    <SafeAreaView
  style={[
    styles.safe,
    { backgroundColor: colors.background },
  ]}
>

      <Header
  title={TITLES[tab]}
  settings={tab === 'home'}
  onAction={headerAction}
/>

<ConnectionBanner />

<PageTransition page={tab}>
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

        {/* LOCATION PANEL */}

        {(tab === 'home' || tab === 'weather') && (
          <LocationPanel
            location={location}
            selectedLocation={selectedLocation}
            favorites={favorites}
            isFavorite={isFavorite}
            ready={ready}
            storageError={storageError}
            onOpenPicker={() =>
              setLocationVisible(true)
            }
            onSelectFavorite={
              handleLocationSelect
            }
            onToggleFavorite={toggleFavorite}
            onRemoveFavorite={removeFavorite}
          />
        )}

        {renderScreen()}

      </ScrollView>
</PageTransition>

      <BottomNavigation
        active={tab}
        onChange={changeTab}
      />

      {/* LOCATION MODAL */}

      {locationVisible && (
        <LocationPicker
          onClose={() =>
            setLocationVisible(false)
          }
          onSelect={handleLocationSelect}
        />
      )}

    </SafeAreaView>
  );
}
