import AnimatedWeatherIcon from './AnimatedWeatherIcon';
import React from 'react';
import { View, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import styles from '../styles/appStyles';
import {
  formatDate,
  valueWithUnit
} from '../utils/weather';
import { useAppStyles } from '../styles/appStyles';
import {
  useTheme,
} from '../context/ThemeContext';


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

function WeatherCard({ weather, location, detail }) {
  const { colors } = useTheme();
  const styles = useAppStyles();

  return (
    <LinearGradient
      colors={colors.weatherGradient}
      start={{ x: 0, y: 1 }}
      end={{ x: 1, y: 0 }}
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

        <AnimatedWeatherIcon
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
  const styles = useAppStyles();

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


export {
  WeatherIcon,
  WeatherCard,
  WeatherMetric,
};
