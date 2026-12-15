import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import styles from '../styles/appStyles';
import { ApiStatus, SectionHeader } from '../components/Common';
import { WeatherCard } from '../components/WeatherCard';
import {
  getTimestamp,
  getDailyWeather,
  valueWithUnit
} from '../utils/weather';
import { useAppStyles } from '../styles/appStyles';
function WeatherScreen({
  weather,
  slots,
  location,
  weatherState,
}) {
  const styles = useAppStyles();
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

export default WeatherScreen;