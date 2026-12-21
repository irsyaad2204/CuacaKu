
import React, {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import {
  Animated,
  Easing,
  AccessibilityInfo,
  StyleSheet,
} from 'react-native';

export default function PageTransition({
  page,
  children,
  style,
}) {
  const progress = useRef(
    new Animated.Value(1)
  ).current;

  const previousPage = useRef(page);

  const [reduceMotion, setReduceMotion] =
    useState(true);

  // Follow accessibility settings.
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

  // Animate only when the active page changes.
  useLayoutEffect(() => {
    progress.stopAnimation();

    const changed =
      previousPage.current !== page;

    previousPage.current = page;

    if (!changed || reduceMotion) {
      progress.setValue(1);
      return;
    }

    progress.setValue(0);

    const animation = Animated.timing(
      progress,
      {
        toValue: 1,
        duration: 180,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
        isInteraction: false,
      }
    );

    animation.start();

    return () => animation.stop();

  }, [page, progress, reduceMotion]);

  const opacity = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.65, 1],
  });

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [6, 0],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        style,
        {
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
