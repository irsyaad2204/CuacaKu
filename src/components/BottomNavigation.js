
import React from 'react';

import {
  View,
  Pressable,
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

const TABS = [
  {
    id: 'home',
    icon: 'home-outline',
    label: 'Beranda',
  },
  {
    id: 'weather',
    icon: 'partly-sunny-outline',
    label: 'Cuaca',
  },
  {
    id: 'quake',
    icon: 'pulse-outline',
    label: 'Gempa Bumi',
  },
  {
    id: 'maritime',
    icon: 'wind',
    label: 'Maritim',
    feather: true,
  },
  {
    id: 'more',
    icon: 'menu-outline',
    label: 'Lainnya',
  },
];

export default function BottomNavigation({
  active,
  onChange,
}) {
  const { colors } = useTheme();

  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      {TABS.map(item => {
        const selected = active === item.id;

        const iconColor = selected
          ? '#FFFFFF'
          : colors.text;

        return (
          <Pressable
            key={item.id}
            onPress={() => onChange(item.id)}
            accessibilityRole="tab"
            accessibilityLabel={item.label}
            accessibilityState={{
              selected,
            }}
            style={styles.tab}
          >
            <View style={[
              styles.iconBox,
              selected && styles.activeIcon,
            ]}>
              {item.feather ? (
                <Feather
                  name={item.icon}
                  size={27}
                  color={iconColor}
                />
              ) : (
                <Ionicons
                  name={item.icon}
                  size={28}
                  color={iconColor}
                />
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-around',
      backgroundColor: colors.navigation,
      paddingVertical: 10,
      paddingHorizontal: 8,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },

    tab: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },

    iconBox: {
      width: 46,
      height: 46,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },

    activeIcon: {
      backgroundColor: colors.activeTab,
    },
  });
}
