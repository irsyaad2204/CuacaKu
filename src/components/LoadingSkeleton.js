
import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  View,
  Animated,
  Easing,
  AccessibilityInfo,
  StyleSheet,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';

import {
  useTheme,
  useThemedStyles,
} from '../context/ThemeContext';

// ============================================
// SKELETON BLOCK
// ============================================

function SkeletonBlock({
  progress,
  width = '100%',
  height = 16,
  radius = 8,
  animate = true,
}) {
  const { colors } = useTheme();
  const [measuredWidth, setMeasuredWidth] =
    useState(0);

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [
      -measuredWidth,
      measuredWidth,
    ],
  });

  return (
    <View
      onLayout={event =>
        setMeasuredWidth(
          event.nativeEvent.layout.width
        )
      }
      style={{
        width,
        height,
        borderRadius: radius,
        backgroundColor: colors.skeleton,
        overflow: 'hidden',
      }}
    >
      {animate && measuredWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            width: measuredWidth * 0.7,
            transform: [{ translateX }],
          }}
        >
          <LinearGradient
            colors={[
              colors.skeleton,
              colors.skeletonHighlight,
              colors.skeleton,
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{ flex: 1 }}
          />
        </Animated.View>
      )}
    </View>
  );
}

// ============================================
// LOADING SKELETON
// ============================================

export default function LoadingSkeleton({
  type = 'weather',
}) {
  const styles = useThemedStyles(createStyles);

  const progress = useRef(
    new Animated.Value(0)
  ).current;

  const [reduceMotion, setReduceMotion] =
    useState(true);

  // Respect device accessibility settings.
  useEffect(() => {
    let active = true;

    AccessibilityInfo.isReduceMotionEnabled()
      .then(value => {
        if (active) setReduceMotion(value);
      })
      .catch(() => {});

    const subscription =
      AccessibilityInfo.addEventListener(
        'reduceMotionChanged',
        setReduceMotion
      );

    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  // Shimmer animation.
  useEffect(() => {
    progress.setValue(0);

    if (reduceMotion) return;

    const animation = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: 1500,
        easing: Easing.linear,
        useNativeDriver: true,
        isInteraction: false,
      })
    );

    animation.start();

    return () => animation.stop();
  }, [progress, reduceMotion]);

  const blockProps = {
    progress,
    animate: !reduceMotion,
  };

  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={
        type === 'earthquake'
          ? 'Memuat data gempa bumi'
          : 'Memuat data cuaca'
      }
    >
      {type === 'earthquake' ? (
        <>
          <SkeletonBlock
            {...blockProps}
            width="55%"
            height={18}
          />

          <View style={styles.row}>
            {[0, 1, 2].map(item => (
              <View
                key={item}
                style={styles.metric}
              >
                <SkeletonBlock
                  {...blockProps}
                  height={60}
                  radius={12}
                />
              </View>
            ))}
          </View>

          <SkeletonBlock
            {...blockProps}
            height={180}
            radius={13}
          />

          <SkeletonBlock
            {...blockProps}
            width="90%"
            height={13}
          />

          <SkeletonBlock
            {...blockProps}
            width="65%"
            height={13}
          />
        </>
      ) : (
        <>
          <SkeletonBlock
            {...blockProps}
            width="55%"
            height={14}
          />

          <SkeletonBlock
            {...blockProps}
            width="75%"
            height={20}
          />

          <View style={styles.temperatureRow}>
            <View style={styles.temperature}>
              <SkeletonBlock
                {...blockProps}
                width="75%"
                height={65}
                radius={12}
              />

              <SkeletonBlock
                {...blockProps}
                width="90%"
                height={15}
              />
            </View>

            <SkeletonBlock
              {...blockProps}
              width={85}
              height={85}
              radius={42}
            />
          </View>

          <SkeletonBlock
            {...blockProps}
            width="65%"
            height={13}
          />

          <View style={styles.row}>
            {[0, 1, 2].map(item => (
              <View
                key={item}
                style={styles.metric}
              >
                <SkeletonBlock
                  {...blockProps}
                  height={65}
                  radius={12}
                />
              </View>
            ))}
          </View>
        </>
      )}
    </View>
  );
}

// ============================================
// DYNAMIC STYLES
// ============================================

function createStyles(colors) {
  return StyleSheet.create({
    container: {
      backgroundColor: colors.surface,
      padding: 17,
      borderRadius: 17,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 13,
    },

    row: {
      flexDirection: 'row',
      gap: 10,
    },

    temperatureRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginVertical: 8,
      gap: 15,
    },

    temperature: {
      flex: 1,
      gap: 12,
    },

    metric: {
      flex: 1,
    },
  });
}
