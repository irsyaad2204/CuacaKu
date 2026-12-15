
import React from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import {
  useTheme,
  useThemedStyles,
} from '../context/ThemeContext';

import { openURL } from '../utils/links';

import {
  formatEpicenter,
  getEpicenterMapURL,
} from '../utils/earthquake';

export default function EpicenterLocation({
  earthquake,
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  const url = getEpicenterMapURL(earthquake);

  return (
    <View style={styles.container}>

      <View style={styles.row}>
        <View style={styles.iconBox}>
          <Ionicons
            name="locate-outline"
            size={24}
            color={colors.primary}
          />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.label}>
            Koordinat episentrum
          </Text>

          <Text style={styles.value}>
            {formatEpicenter(earthquake)}
          </Text>

          <Text style={styles.label}>
            Sumber koordinat: BMKG
          </Text>
        </View>
      </View>

      {!!url && (
        <Pressable
          style={styles.button}
          onPress={() => openURL(url)}
        >
          <Ionicons
            name="map-outline"
            size={20}
            color={colors.primary}
          />

          <Text style={styles.buttonText}>
            Lihat titik episentrum di Google Maps
          </Text>

          <Ionicons
            name="chevron-forward"
            size={17}
            color={colors.primary}
          />
        </Pressable>
      )}

    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    container: {
      gap: 12,
      paddingVertical: 8,
    },

    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },

    iconBox: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center',
      justifyContent: 'center',
    },

    label: {
      color: colors.muted,
      fontSize: 11,
      lineHeight: 18,
    },

    value: {
      color: colors.text,
      fontSize: 16,
      fontWeight: '700',
      marginVertical: 4,
    },

    button: {
      backgroundColor: colors.surfaceSecondary,
      padding: 13,
      borderRadius: 11,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },

    buttonText: {
      flex: 1,
      fontSize: 11,
      color: colors.primary,
      fontWeight: '600',
      lineHeight: 18,
    },
  });
}
