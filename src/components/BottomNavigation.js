import { selectionFeedback } from '../services/hapticService';

import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  View,
  Text,
  Pressable,
  Animated,
  AccessibilityInfo,
  StyleSheet,
} from 'react-native';

import {
  Ionicons,
  Feather,
} from '@expo/vector-icons';

import {
  useTheme,
  useThemedStyles,
} from '../context/ThemeContext';

// ============================================
// NAVIGATION ITEMS
// ============================================

const TABS = [
  {
    id: 'home',
    label: 'Beranda',
    icon: 'home-outline',
    activeIcon: 'home',
  },
  {
    id: 'weather',
    label: 'Cuaca',
    icon: 'partly-sunny-outline',
    activeIcon: 'partly-sunny',
  },
  {
    id: 'quake',
    label: 'Gempa',
    icon: 'pulse-outline',
    activeIcon: 'pulse',
  },
  {
    id: 'maritime',
    label: 'Maritim',
    icon: 'wind',
    activeIcon: 'wind',
    feather: true,
  },
  {
    id: 'more',
    label: 'Lainnya',
    icon: 'menu-outline',
    activeIcon: 'menu',
  },
];

// ============================================
// NAVIGATION BUTTON
// ============================================

function NavigationItem({
  item,
  selected,
  onPress,
  reduceMotion,
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  const progress = useRef(
    new Animated.Value(selected ? 1 : 0)
  ).current;

  const pressScale = useRef(
    new Animated.Value(1)
  ).current;

  // Active state animation.
  useEffect(() => {
    if (reduceMotion) {
      progress.setValue(selected ? 1 : 0);
      return;
    }

    const animation = Animated.spring(
      progress,
      {
        toValue: selected ? 1 : 0,
        speed: 18,
        bounciness: 5,
        useNativeDriver: true,
        isInteraction: false,
      }
    );

    animation.start();

    return () => animation.stop();
  }, [selected, progress, reduceMotion]);

  function animatePress(value) {
    if (reduceMotion) {
      pressScale.setValue(1);
      return;
    }

    Animated.spring(pressScale, {
      toValue: value,
      speed: 24,
      bounciness: 5,
      useNativeDriver: true,
      isInteraction: false,
    }).start();
  }

  const iconScale = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.08],
  });

  const iconTranslate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -2],
  });

  const indicatorScale = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.65, 1],
  });

  const iconColor = selected
    ? colors.primary
    : colors.muted;

  const iconName = selected
    ? item.activeIcon
    : item.icon;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => animatePress(0.9)}
      onPressOut={() => animatePress(1)}
      style={styles.tab}

      accessibilityRole="tab"
      accessibilityLabel={item.label}
      accessibilityState={{ selected }}
    >
      <Animated.View
        style={[
          styles.tabContent,
          {
            transform: [
              { scale: pressScale },
            ],
          },
        ]}
      >
        {/* ACTIVE CAPSULE */}

        <View style={styles.iconContainer}>

          <Animated.View
            pointerEvents="none"
            style={[
              styles.activeCapsule,
              {
                opacity: progress,
                transform: [
                  { scaleX: indicatorScale },
                ],
              },
            ]}
          />

          {/* ICON */}

          <Animated.View
            style={{
              transform: [
                { translateY: iconTranslate },
                { scale: iconScale },
              ],
            }}
          >
            {item.feather ? (
              <Feather
                name={iconName}
                size={25}
                color={iconColor}
              />
            ) : (
              <Ionicons
                name={iconName}
                size={26}
                color={iconColor}
              />
            )}
          </Animated.View>

        </View>

        {/* NAVIGATION LABEL */}

        <Text
          numberOfLines={1}
          style={[
            styles.label,
            selected && styles.activeLabel,
          ]}
        >
          {item.label}
        </Text>

        {/* ACTIVE INDICATOR */}

        <Animated.View
          style={[
            styles.indicator,
            {
              opacity: progress,
              transform: [
                { scaleX: indicatorScale },
              ],
            },
          ]}
        />

      </Animated.View>
    </Pressable>
  );
}

// ============================================
// BOTTOM NAVIGATION
// ============================================

export default function BottomNavigation({
  active,
  onChange,
}) {
  const styles = useThemedStyles(createStyles);

  const [reduceMotion, setReduceMotion] =
    useState(true);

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

    const subscription =
      AccessibilityInfo.addEventListener(
        'reduceMotionChanged',
        setReduceMotion
      );

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return (
    <View style={styles.wrapper}>

      <View
        style={styles.container}
        accessibilityRole="tablist"
      >
        {TABS.map(item => (
          <NavigationItem
            key={item.id}
            item={item}
            selected={active === item.id}
            reduceMotion={reduceMotion}
            onPress={() => {
              if (active !== item.id) {
                void selectionFeedback();
                onChange(item.id);
              }
            }}
          />
        ))}
      </View>

    </View>
  );
}

// ============================================
// DYNAMIC STYLES
// ============================================

function createStyles(colors) {
  return StyleSheet.create({
    wrapper: {
      backgroundColor: colors.background,
      paddingHorizontal: 14,
      paddingTop: 6,
      paddingBottom: 10,
    },

    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',

      backgroundColor: colors.navigation,

      borderRadius: 25,
      borderWidth: 1,
      borderColor: colors.border,

      paddingHorizontal: 5,
      paddingVertical: 9,

      elevation: 5,

      shadowColor: '#000000',
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.08,
      shadowRadius: 12,
    },

    tab: {
      flex: 1,
      minHeight: 58,
      justifyContent: 'center',
      alignItems: 'center',
    },

    tabContent: {
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 5,
    },

    iconContainer: {
      width: '90%',
      maxWidth: 65,
      height: 37,

      justifyContent: 'center',
      alignItems: 'center',
    },

    activeCapsule: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: colors.surfaceSecondary,
      borderRadius: 24,
    },

    label: {
      fontSize: 10,
      fontWeight: '500',
      color: colors.muted,
      textAlign: 'center',
    },

    activeLabel: {
      fontWeight: '700',
      color: colors.primary,
    },

    indicator: {
      width: 13,
      height: 3,
      borderRadius: 5,
      backgroundColor: colors.primary,
    },
  });
}
