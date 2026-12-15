
import React, { useState } from 'react';

import {
  View,
  Text,
  Modal,
  Pressable,
  StatusBar,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';

import {
  useTheme,
  useThemedStyles,
} from '../context/ThemeContext';

import { openURL } from '../utils/links';

export const OFFICIAL_PAGES = {
  tsunami: {
    title: 'Peringatan Tsunami',
    source: 'InaTEWS BMKG',
    url: 'https://inatews.bmkg.go.id/web/tsunami',
    host: 'inatews.bmkg.go.id',
  },

  volcano: {
    title: 'Aktivitas Gunung Api',
    source: 'MAGMA Indonesia - PVMBG',
    url: 'https://magma.esdm.go.id/v1/gunung-api/tingkat-aktivitas',
    host: 'magma.esdm.go.id',
  },

  earthquake: {
    title: 'Gempa Real-time',
    source: 'BMKG',
    url: 'https://www.bmkg.go.id/gempabumi/gempabumi-realtime',
    host: 'www.bmkg.go.id',
  },
};

export default function OfficialInfoScreen({
  type,
  onClose,
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  const [revision, setRevision] = useState(0);
  const [error, setError] = useState('');

  const page = OFFICIAL_PAGES[type];

  if (!page) return null;

  function refresh() {
    setError('');
    setRevision(value => value + 1);
  }

  function allowNavigation(request) {
    const url = String(request.url || '');
    const origin = `https://${page.host}`;

    return (
      url === origin ||
      url.startsWith(`${origin}/`)
    );
  }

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

          <Text style={styles.title}>
            {page.title}
          </Text>

          <Pressable onPress={refresh}>
            <Ionicons
              name="refresh-outline"
              size={24}
              color={colors.primary}
            />
          </Pressable>

        </View>

        <View style={styles.sourceBar}>

          <Ionicons
            name="shield-checkmark-outline"
            size={25}
            color={colors.primary}
          />

          <View style={{ flex: 1 }}>
            <Text style={styles.sourceTitle}>
              Sumber Resmi
            </Text>

            <Text style={styles.sourceText}>
              {page.source}
            </Text>
          </View>

          <Pressable
            onPress={() => openURL(page.url)}
          >
            <Ionicons
              name="open-outline"
              size={22}
              color={colors.primary}
            />
          </Pressable>

        </View>

        {error ? (
          <View style={styles.errorContainer}>

            <Ionicons
              name="cloud-offline-outline"
              size={48}
              color={colors.muted}
            />

            <Text style={styles.errorTitle}>
              Informasi tidak tersedia
            </Text>

            <Text style={styles.description}>
              {error}
            </Text>

            <Text style={styles.description}>
              Status peringatan belum dapat
              dipastikan.
            </Text>

            <Pressable
              style={styles.button}
              onPress={refresh}
            >
              <Text style={styles.buttonText}>
                Coba Lagi
              </Text>
            </Pressable>

            <Pressable
              onPress={() => openURL(page.url)}
            >
              <Text style={styles.link}>
                Buka melalui browser
              </Text>
            </Pressable>

          </View>
        ) : (
          <WebView
            key={`${type}-${revision}`}
            source={{ uri: page.url }}

            style={{
              flex: 1,
              backgroundColor: colors.background,
            }}

            originWhitelist={['https://*']}

            onShouldStartLoadWithRequest={
              allowNavigation
            }

            javaScriptEnabled
            domStorageEnabled
            mixedContentMode="never"

            allowFileAccess={false}
            allowFileAccessFromFileURLs={false}
            allowUniversalAccessFromFileURLs={false}
            setSupportMultipleWindows={false}

            startInLoadingState

            renderLoading={() => (
              <View style={styles.loading}>

                <ActivityIndicator
                  size="large"
                  color={colors.primary}
                />

                <Text style={styles.description}>
                  Memuat informasi resmi...
                </Text>

              </View>
            )}

            onError={() =>
              setError(
                'Gagal membuka halaman sumber resmi.'
              )
            }

            onHttpError={({ nativeEvent }) => {
              if (nativeEvent.url === page.url) {
                setError(
                  `Server HTTP ${nativeEvent.statusCode}`
                );
              }
            }}
          />
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Konten ditampilkan langsung dari
            situs resmi {page.source}.
          </Text>
        </View>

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
      height: 64,
      paddingHorizontal: 20,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },

    title: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.text,
    },

    sourceBar: {
      backgroundColor: colors.surfaceSecondary,
      padding: 14,
      margin: 12,
      borderRadius: 12,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },

    sourceTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.primary,
    },

    sourceText: {
      fontSize: 11,
      color: colors.muted,
      marginTop: 4,
    },

    loading: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: colors.background,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
    },

    errorContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 25,
      gap: 14,
    },

    errorTitle: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.text,
    },

    description: {
      color: colors.muted,
      fontSize: 12,
      lineHeight: 20,
      textAlign: 'center',
    },

    button: {
      backgroundColor: colors.activeTab,
      paddingVertical: 13,
      paddingHorizontal: 25,
      borderRadius: 11,
    },

    buttonText: {
      color: '#FFFFFF',
      fontWeight: '600',
    },

    link: {
      fontSize: 13,
      color: colors.primary,
    },

    footer: {
      padding: 12,
      backgroundColor: colors.background,
    },

    footerText: {
      fontSize: 10,
      color: colors.muted,
      textAlign: 'center',
    },
  });
}
