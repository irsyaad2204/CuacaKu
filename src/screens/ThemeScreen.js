
import React from 'react';

import {
  View,
  Text,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
} from 'react-native';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';

import {
  useTheme,
  useThemedStyles,
} from '../context/ThemeContext';

const OPTIONS = [
  {
    id: 'light',
    icon: 'sunny-outline',
    title: 'Mode Terang',
    description: 'Tampilan cerah dan bersih',
  },
  {
    id: 'dark',
    icon: 'moon-outline',
    title: 'Mode Gelap',
    description: 'Tampilan gelap yang nyaman',
  },
  {
    id: 'system',
    icon: 'phone-portrait-outline',
    title: 'Ikuti Sistem',
    description: 'Menyesuaikan tema perangkat',
  },
];

export default function ThemeScreen({ onClose }) {
  const {
    colors,
    mode,
    ready,
    error,
    changeTheme,
  } = useTheme();

  const styles = useThemedStyles(createStyles);

  return (
    <Modal
      visible
      animationType="slide"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>

        <StatusBar barStyle={colors.statusBar} />

        <View style={styles.header}>
          <Pressable onPress={onClose}>
            <Ionicons
              name="arrow-back"
              size={25}
              color={colors.text}
            />
          </Pressable>

          <Text style={styles.headerTitle}>
            Tampilan Aplikasi
          </Text>

          <Ionicons
            name="color-palette-outline"
            size={25}
            color={colors.primary}
          />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.banner}>
            <Ionicons
              name="contrast-outline"
              size={45}
              color={colors.primary}
            />

            <Text style={styles.bannerTitle}>
              Personalisasi Tampilan
            </Text>

            <Text style={styles.description}>
              Pilih tema yang nyaman untuk digunakan
              sehari-hari.
            </Text>
          </View>

          <Text style={styles.sectionTitle}>
            Tema Aplikasi
          </Text>

          {OPTIONS.map(item => {
            const active = mode === item.id;

            return (
              <Pressable
                key={item.id}
                disabled={!ready}
                onPress={() => changeTheme(item.id)}
                accessibilityRole="radio"
                accessibilityState={{
                  checked: active,
                }}
                style={[
                  styles.option,
                  active && styles.activeOption,
                ]}
              >
                <View style={styles.iconBox}>
                  <Ionicons
                    name={item.icon}
                    color={colors.primary}
                    size={27}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.optionTitle}>
                    {item.title}
                  </Text>

                  <Text style={styles.description}>
                    {item.description}
                  </Text>
                </View>

                <Ionicons
                  name={
                    active
                      ? 'radio-button-on'
                      : 'radio-button-off'
                  }
                  size={23}
                  color={
                    active
                      ? colors.primary
                      : colors.muted
                  }
                />
              </Pressable>
            );
          })}

          {!!error && (
            <Text style={{ color: colors.danger }}>
              {error}
            </Text>
          )}

          <Text style={styles.footer}>
            Pengaturan tema disimpan pada perangkat.
          </Text>

        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    header: {
      height: 65,
      paddingHorizontal: 20,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },

    headerTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
    },

    content: {
      padding: 20,
      gap: 15,
    },

    banner: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      padding: 23,
      gap: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },

    bannerTitle: {
      color: colors.text,
      fontSize: 23,
      fontWeight: '800',
    },

    description: {
      color: colors.muted,
      fontSize: 12,
      lineHeight: 19,
    },

    sectionTitle: {
      color: colors.text,
      fontSize: 15,
      fontWeight: '700',
      marginTop: 6,
    },

    option: {
      backgroundColor: colors.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 15,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },

    activeOption: {
      borderColor: colors.primary,
      backgroundColor: colors.surfaceSecondary,
    },

    iconBox: {
      width: 45,
      height: 45,
      borderRadius: 12,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center',
      justifyContent: 'center',
    },

    optionTitle: {
      fontSize: 14,
      color: colors.text,
      fontWeight: '700',
      marginBottom: 4,
    },

    footer: {
      color: colors.muted,
      fontSize: 11,
      textAlign: 'center',
      marginTop: 10,
    },
  });
}
