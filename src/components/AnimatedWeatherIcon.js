
import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  View,
  Animated,
  Easing,
  AppState,
  AccessibilityInfo,
} from 'react-native';

import {
  Ionicons,
  Feather,
} from '@expo/vector-icons';

// ============================================
// BMKG WEATHER CLASSIFICATION
// ============================================

export function getWeatherType(value) {
  if (
    value === null ||
    value === undefined ||
    value === ''
  ) {
    return 'unknown';
  }

  const raw = typeof value === 'object'
    ? value.weather ??
      value.weather_desc ??
      value.weather_desc_en ??
      value.description
    : value;

  const code = String(raw ?? '').trim();

  const description = code.toLowerCase();

  if (['95', '96', '99'].includes(code)) {
    return 'thunderstorm';
  }

  if (code === '17') return 'thunder';

  if (code === '65') return 'heavyRain';

  if (['60', '61', '63'].includes(code)) {
    return 'rain';
  }

  if (['10', '45'].includes(code)) {
    return 'fog';
  }

  if (['3', '4'].includes(code)) {
    return 'cloudy';
  }

  if (code === '2') return 'partlyCloudy';

  if (['0', '1'].includes(code)) {
    return 'sunny';
  }

  // Support weather descriptions and icon names.

  if (
    /thunderstorm|hujan petir/.test(description)
  ) {
    return 'thunderstorm';
  }

  if (/petir|thunder|lightning/.test(description)) {
    return 'thunder';
  }

  if (
    /hujan lebat|heavy rain/.test(description)
  ) {
    return 'heavyRain';
  }

  if (/hujan|rain|drizzle/.test(description)) {
    return 'rain';
  }

  if (
    /kabut|asap|kabur|fog|mist|haze/.test(
      description
    )
  ) {
    return 'fog';
  }

  if (
    /cerah berawan|partly|cloud-sun/.test(
      description
    )
  ) {
    return 'partlyCloudy';
  }

  if (
    /berawan|cloud|overcast/.test(description)
  ) {
    return 'cloudy';
  }

  if (/angin|wind/.test(description)) {
    return 'wind';
  }

  if (/malam|moon|night/.test(description)) {
    return 'night';
  }

  if (/cerah|sunny|clear|sun/.test(description)) {
    return 'sunny';
  }

  return 'unknown';
}

// ============================================
// ANIMATED WEATHER ICON
// ============================================

export default function AnimatedWeatherIcon({
  weather,
  code,
  weatherCode,
  description,
  condition,
  name,
  size = 90,
  color = '#FFFFFF',
  isNight = false,
  animated = true,
}) {
  const progress = useRef(
    new Animated.Value(0)
  ).current;

  const [reduceMotion, setReduceMotion] =
    useState(true);

  const [active, setActive] = useState(
    AppState.currentState === 'active'
  );

  let type = getWeatherType(
    weather ??
    code ??
    weatherCode ??
    description ??
    condition ??
    name
  );

  if (isNight && type === 'sunny') {
    type = 'night';
  }

  // ==========================================
  // ACCESSIBILITY AND APP LIFECYCLE
  // ==========================================

  useEffect(() => {
    let mounted = true;

    AccessibilityInfo
      .isReduceMotionEnabled()
      .then(value => {
        if (mounted) {
          setReduceMotion(value);
        }
      })
      .catch(() => {});

    const motionSubscription =
      AccessibilityInfo.addEventListener(
        'reduceMotionChanged',
        setReduceMotion
      );

    const appSubscription =
      AppState.addEventListener(
        'change',
        next => setActive(next === 'active')
      );

    return () => {
      mounted = false;
      motionSubscription.remove();
      appSubscription.remove();
    };
  }, []);

  // ==========================================
  // ANIMATION LOOP
  // ==========================================

  const canAnimate =
    animated &&
    active &&
    !reduceMotion &&
    type !== 'unknown';

  useEffect(() => {
    progress.setValue(0);

    if (!canAnimate) return;

    const animation = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,

        duration:
          type === 'sunny'
            ? 14000
            : type === 'rain' ||
              type === 'heavyRain' ||
              type === 'thunderstorm'
              ? 1600
              : 4200,

        easing: Easing.linear,
        useNativeDriver: true,
        isInteraction: false,
      })
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [progress, type, canAnimate]);

  // ==========================================
  // ANIMATION VALUES
  // ==========================================

  const rotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const floatY = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, -size * 0.06, 0],
  });

  const moveX = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [
      -size * 0.04,
      size * 0.04,
      -size * 0.04,
    ],
  });

  const rainY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [
      -size * 0.05,
      size * 0.18,
    ],
  });

  const rainOpacity = progress.interpolate({
    inputRange: [0, 0.2, 0.75, 1],
    outputRange: [0.3, 1, 1, 0],
  });

  const thunderOpacity = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.65, 1, 0.65],
  });

  const baseStyle = {
    width: size,
    height: size,
    alignItems: 'center',
    justifyContent: 'center',
  };

  // ==========================================
  // SUNNY
  // ==========================================

  if (type === 'sunny') {
    return (
      <View style={baseStyle}>
        <Animated.View
          style={{
            transform: [
              { rotate: canAnimate ? rotate : '0deg' },
            ],
          }}
        >
          <Ionicons
            name="sunny"
            size={size * 0.9}
            color="#FFD166"
          />
        </Animated.View>
      </View>
    );
  }

  // ==========================================
  // PARTLY CLOUDY
  // ==========================================

  if (type === 'partlyCloudy') {
    return (
      <View style={baseStyle}>
        <View
          style={{
            position: 'absolute',
            top: size * 0.04,
            right: size * 0.02,
          }}
        >
          <Ionicons
            name={
              isNight ? 'moon' : 'sunny'
            }
            size={size * 0.58}
            color="#FFD166"
          />
        </View>

        <Animated.View
          style={{
            position: 'absolute',
            left: 0,
            bottom: size * 0.04,
            transform: [
              { translateX: canAnimate ? moveX : 0 },
              { translateY: canAnimate ? floatY : 0 },
            ],
          }}
        >
          <Ionicons
            name="cloud"
            size={size * 0.83}
            color={color}
          />
        </Animated.View>
      </View>
    );
  }

  // ==========================================
  // CLOUDY
  // ==========================================

  if (type === 'cloudy') {
    return (
      <View style={baseStyle}>
        <Animated.View
          style={{
            transform: [
              { translateX: canAnimate ? moveX : 0 },
              { translateY: canAnimate ? floatY : 0 },
            ],
          }}
        >
          <Ionicons
            name="cloud"
            size={size * 0.9}
            color={color}
          />
        </Animated.View>
      </View>
    );
  }

  // ==========================================
  // RAIN AND THUNDERSTORM
  // ==========================================

  if (
    type === 'rain' ||
    type === 'heavyRain' ||
    type === 'thunderstorm'
  ) {
    const drops = type === 'rain' ? 3 : 5;

    return (
      <View style={baseStyle}>

        <View
          style={{
            position: 'absolute',
            top: -size * 0.04,
          }}
        >
          <Ionicons
            name="cloud"
            size={size * 0.78}
            color={color}
          />
        </View>

        <Animated.View
          style={{
            position: 'absolute',
            top: size * 0.59,
            flexDirection: 'row',
            gap: size * 0.08,

            opacity:
              canAnimate ? rainOpacity : 1,

            transform: [
              {
                translateY:
                  canAnimate ? rainY : 0,
              },
            ],
          }}
        >
          {Array.from(
            { length: drops },
            (_, index) => (
              <View
                key={index}
                style={{
                  width: Math.max(2, size * 0.035),
                  height:
                    size *
                    (index % 2 === 0 ? 0.12 : 0.17),

                  backgroundColor: '#93C5FD',
                  borderRadius: 4,

                  transform: [
                    { rotate: '18deg' },
                  ],
                }}
              />
            )
          )}
        </Animated.View>

        {type === 'thunderstorm' && (
          <Animated.View
            style={{
              position: 'absolute',
              right: size * 0.1,
              bottom: size * 0.03,

              opacity:
                canAnimate ? thunderOpacity : 1,
            }}
          >
            <Ionicons
              name="flash"
              size={size * 0.43}
              color="#FFD166"
            />
          </Animated.View>
        )}

      </View>
    );
  }

  // ==========================================
  // THUNDER WITHOUT RAIN
  // ==========================================

  if (type === 'thunder') {
    return (
      <View style={baseStyle}>
        <Animated.View
          style={{
            opacity:
              canAnimate ? thunderOpacity : 1,
          }}
        >
          <Ionicons
            name="flash"
            size={size * 0.85}
            color="#FFD166"
          />
        </Animated.View>
      </View>
    );
  }

  // ==========================================
  // FOG
  // ==========================================

  if (type === 'fog') {
    return (
      <View style={baseStyle}>
        <Ionicons
          name="cloud"
          size={size * 0.7}
          color={color}
        />

        <Animated.View
          style={{
            position: 'absolute',
            bottom: size * 0.04,
            gap: size * 0.055,

            transform: [
              {
                translateX:
                  canAnimate ? moveX : 0,
              },
            ],
          }}
        >
          {[0.75, 0.5, 0.65].map(
            (width, index) => (
              <View
                key={index}
                style={{
                  width: size * width,
                  height: Math.max(2, size * 0.045),
                  borderRadius: 4,
                  backgroundColor: color,
                  opacity: 0.8,
                }}
              />
            )
          )}
        </Animated.View>
      </View>
    );
  }

  // ==========================================
  // WIND
  // ==========================================

  if (type === 'wind') {
    return (
      <View style={baseStyle}>
        <Animated.View
          style={{
            transform: [
              {
                translateX:
                  canAnimate ? moveX : 0,
              },
            ],
          }}
        >
          <Feather
            name="wind"
            size={size * 0.8}
            color={color}
          />
        </Animated.View>
      </View>
    );
  }

  // ==========================================
  // NIGHT
  // ==========================================

  if (type === 'night') {
    return (
      <View style={baseStyle}>
        <Animated.View
          style={{
            transform: [
              {
                translateY:
                  canAnimate ? floatY : 0,
              },
            ],
          }}
        >
          <Ionicons
            name="moon"
            size={size * 0.8}
            color="#FDE68A"
          />
        </Animated.View>
      </View>
    );
  }

  // ==========================================
  // UNKNOWN WEATHER
  // ==========================================

  return (
    <View style={baseStyle}>
      <Ionicons
        name="help-circle-outline"
        size={size * 0.75}
        color={color}
      />
    </View>
  );
}
