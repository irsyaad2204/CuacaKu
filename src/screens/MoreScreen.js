
import React, { useState } from 'react';

import { Alert } from 'react-native';

import {
  SectionHeader,
  MenuItem,
} from '../components/Common';
import ThemeScreen from './ThemeScreen';

import {
  useTheme,
} from '../context/ThemeContext';
import WarningScreen from './WarningScreen';
import NotificationScreen from './NotificationScreen';
import AviationScreen from './AviationScreen';
import OfficialInfoScreen from './OfficialInfoScreen';

export default function MoreScreen({
  selectedLocation,
}) {
  const [warningVisible, setWarningVisible] =
    useState(false);

  const [notificationVisible, setNotificationVisible] =
    useState(false);

  const [aviationVisible, setAviationVisible] =
    useState(false);

  const [officialPage, setOfficialPage] =
    useState(null);

  const [themeVisible, setThemeVisible] =
  useState(false);

const { mode } = useTheme();

  return (
    <>
      {/* PERINGATAN DAN BENCANA */}

      <SectionHeader
        title="Peringatan & Bencana"
      />

      <MenuItem
        icon="thunderstorm-outline"
        title="Peringatan Dini Cuaca"
        subtitle="Peringatan cuaca ekstrem nasional"
        onPress={() => setWarningVisible(true)}
      />

      <MenuItem
        icon="water-outline"
        title="Peringatan Tsunami"
        subtitle="Buletin resmi InaTEWS BMKG"
        onPress={() => setOfficialPage('tsunami')}
      />

      <MenuItem
        icon="warning-outline"
        title="Aktivitas Gunung Api"
        subtitle="Status dan laporan resmi PVMBG"
        onPress={() => setOfficialPage('volcano')}
      />

      {/* INFORMASI CUACA */}

      <SectionHeader
        title="Informasi Cuaca"
      />

      <MenuItem
        icon="airplane-outline"
        title="Cuaca Penerbangan"
        subtitle="METAR dan TAF bandara"
        onPress={() => setAviationVisible(true)}
      />

      {/* PENGATURAN */}

      <SectionHeader
        title="Pengaturan Aplikasi"
      />
      <MenuItem
  icon="contrast-outline"
  title="Tampilan Aplikasi"
  subtitle={
    mode === 'dark'
      ? 'Mode Gelap'
      : mode === 'system'
        ? 'Ikuti Sistem'
        : 'Mode Terang'
  }
  onPress={() => setThemeVisible(true)}
/>

      <MenuItem
        icon="notifications-outline"
        title="Notifikasi"
        subtitle="Pengaturan pengingat harian"
        onPress={() =>
          setNotificationVisible(true)
        }
      />

      <MenuItem
        icon="information-circle-outline"
        title="Tentang CuacaKu"
        subtitle="Informasi aplikasi dan sumber data"
        onPress={() =>
          Alert.alert(
            'CuacaKu',
            'Aplikasi informasi cuaca dan kebencanaan. Sumber data: BMKG, PVMBG, dan NOAA/AWC.'
          )
        }
      />

      {/* MODALS */}

      {warningVisible && (
        <WarningScreen
          selectedLocation={selectedLocation}
          onClose={() => setWarningVisible(false)}
        />
      )}

      {notificationVisible && (
        <NotificationScreen
          onClose={() =>
            setNotificationVisible(false)
          }
        />
      )}

      {aviationVisible && (
        <AviationScreen
          onClose={() => setAviationVisible(false)}
        />
      )}

      {officialPage !== null && (
        <OfficialInfoScreen
          type={officialPage}
          onClose={() => setOfficialPage(null)}
        />
      )}
      {themeVisible && (
  <ThemeScreen
    onClose={() => setThemeVisible(false)}
  />
)}
    </>
  );
}
