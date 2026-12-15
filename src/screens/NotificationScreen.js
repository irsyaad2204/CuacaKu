
import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  View,
  Text,
  Modal,
  ScrollView,
  Pressable,
  Switch,
  ActivityIndicator,
  StyleSheet,
  Alert,
  Linking,
  AppState,
} from 'react-native';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';

import { LinearGradient } from 'expo-linear-gradient';

import { COLORS } from '../constants/colors';

import {
  scheduleWeatherReminder,
  cancelWeatherReminder,
  getReminderStatus,
  sendTestNotification,
} from '../services/notificationService';

const TIMES = [6, 7, 8, 12, 18, 20];

export default function NotificationScreen({
  onClose,
}) {
  const [enabled, setEnabled] = useState(false);

  const [hour, setHour] = useState(7);

  const [granted, setGranted] = useState(false);

  const [channelEnabled, setChannelEnabled] =
    useState(true);

  const [loading, setLoading] = useState(true);

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState('');

  const lock = useRef(false);
  const mounted = useRef(true);

  // ============================================
  // LOAD STATUS
  // ============================================

  async function loadStatus() {
    try {
      const status = await getReminderStatus();

      if (!mounted.current) return;

      setEnabled(status.enabled);
      setGranted(status.granted);
      setChannelEnabled(status.channelEnabled);
      setHour(status.hour);

    } catch (err) {
      if (mounted.current) {
        setError(
          err.message ||
          'Gagal membaca pengaturan notifikasi.'
        );
      }

    } finally {
      if (mounted.current) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    mounted.current = true;

    loadStatus();

    const subscription =
      AppState.addEventListener('change', state => {
        if (
          state === 'active' &&
          !lock.current
        ) {
          loadStatus();
        }
      });

    return () => {
      mounted.current = false;
      subscription.remove();
    };
  }, []);

  // ============================================
  // ACTION HANDLER
  // ============================================

  async function runAction(action) {
    if (lock.current) return;

    lock.current = true;

    setBusy(true);
    setError('');

    try {
      await action();

    } catch (err) {
      if (mounted.current) {
        setError(
          err.message ||
          'Operasi notifikasi gagal.'
        );
      }

    } finally {
      await loadStatus();

      lock.current = false;

      if (mounted.current) {
        setBusy(false);
      }
    }
  }

  function toggleReminder(value) {
    runAction(async () => {
      if (value) {
        await scheduleWeatherReminder(hour, 0);
      } else {
        await cancelWeatherReminder();
      }
    });
  }

  function chooseTime(value) {
    runAction(async () => {
      await scheduleWeatherReminder(value, 0);
    });
  }

  function testNotification() {
    runAction(async () => {
      await sendTestNotification();

      if (mounted.current) {
        Alert.alert(
          'Notifikasi dijadwalkan',
          'Notifikasi percobaan dijadwalkan sekitar 5 detik lagi.'
        );
      }
    });
  }

  const disabled = loading || busy;

  // ============================================
  // MAIN UI
  // ============================================

  return (
    <Modal
      visible
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>

        <View style={styles.header}>
          <Pressable
            style={styles.headerButton}
            onPress={onClose}
          >
            <Ionicons
              name="arrow-back"
              color={COLORS.text}
              size={25}
            />
          </Pressable>

          <Text style={styles.headerTitle}>
            Notifikasi
          </Text>

          <Ionicons
            name="notifications-outline"
            size={24}
            color={COLORS.primary}
          />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >

          {/* BANNER */}

          <LinearGradient
            colors={['#0054CC', '#00BCE6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.banner}
          >
            <Ionicons
              name="notifications"
              size={42}
              color="#FFFFFF"
            />

            <Text style={styles.bannerTitle}>
              Tetap Terinformasi
            </Text>

            <Text style={styles.bannerText}>
              Atur pengingat untuk memeriksa
              informasi cuaca terbaru dari BMKG.
            </Text>
          </LinearGradient>

          {/* STATUS */}

          <View style={styles.statusCard}>
            <Ionicons
              name={
                granted && channelEnabled
                  ? 'checkmark-circle-outline'
                  : 'information-circle-outline'
              }
              size={24}
              color={COLORS.primary}
            />

            <View style={{ flex: 1 }}>
              <Text style={styles.title}>
                Izin Notifikasi
              </Text>

              <Text style={styles.subtitle}>
                {loading
                  ? 'Memeriksa izin...'
                  : granted && channelEnabled
                    ? 'Diizinkan'
                    : 'Belum diizinkan atau channel dinonaktifkan'}
              </Text>
            </View>

            {!loading &&
              (!granted || !channelEnabled) && (
                <Pressable
                  onPress={() =>
                    Linking.openSettings()
                      .catch(() =>
                        setError(
                          'Pengaturan perangkat tidak dapat dibuka.'
                        )
                      )
                  }
                >
                  <Text style={styles.link}>
                    Pengaturan
                  </Text>
                </Pressable>
              )}
          </View>

          {/* DAILY REMINDER */}

          <Text style={styles.sectionTitle}>
            Pengingat Harian
          </Text>

          <View style={styles.card}>
            <View style={styles.row}>
              <View style={styles.iconBox}>
                <Ionicons
                  name="partly-sunny-outline"
                  size={25}
                  color={COLORS.primary}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.title}>
                  Pengingat Cuaca
                </Text>

                <Text style={styles.subtitle}>
                  Periksa prakiraan cuaca setiap hari.
                </Text>
              </View>

              <Switch
                value={enabled}
                disabled={disabled}
                onValueChange={toggleReminder}
                trackColor={{
                  false: '#DCE3EB',
                  true: '#84BFFF',
                }}
                thumbColor={
                  enabled
                    ? COLORS.primary
                    : '#FFFFFF'
                }
              />
            </View>

            <View style={styles.separator} />

            <View style={styles.row}>
              <Ionicons
                name="time-outline"
                size={22}
                color={COLORS.primary}
              />

              <Text style={[styles.title, { flex: 1 }]}>
                Waktu Pengingat
              </Text>

              <Text style={styles.time}>
                {String(hour).padStart(2, '0')}:00
              </Text>
            </View>

            <View style={styles.timeOptions}>
              {TIMES.map(item => (
                <Pressable
                  key={item}
                  disabled={
                    disabled || !enabled
                  }
                  onPress={() => chooseTime(item)}
                  style={[
                    styles.timeButton,
                    item === hour &&
                      styles.timeButtonActive,
                    !enabled && { opacity: 0.5 },
                  ]}
                >
                  <Text
                    style={[
                      styles.timeText,
                      item === hour && {
                        color: '#FFFFFF',
                      },
                    ]}
                  >
                    {String(item)
                      .padStart(2, '0')}:00
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.subtitle}>
              Jadwal mengikuti zona waktu perangkat.
            </Text>
          </View>

          {/* FUTURE PUSH FEATURES */}

          <Text style={styles.sectionTitle}>
            Peringatan Otomatis
          </Text>

          <View style={styles.card}>
            <LockedItem
              icon="pulse-outline"
              title="Gempa Bumi"
            />

            <View style={styles.separator} />

            <LockedItem
              icon="thunderstorm-outline"
              title="Cuaca Ekstrem"
            />

            <View style={styles.separator} />

            <LockedItem
              icon="water-outline"
              title="Peringatan Maritim"
            />
          </View>

          <View style={styles.infoBox}>
            <Ionicons
              name="information-circle-outline"
              size={23}
              color={COLORS.primary}
            />

            <Text style={styles.infoText}>
              Peringatan otomatis membutuhkan
              layanan push notification dan backend.
              Fitur tersebut belum diaktifkan.
            </Text>
          </View>

          {/* ERROR */}

          {!!error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>
                {error}
              </Text>
            </View>
          )}

          {/* TEST */}

          <Pressable
            disabled={disabled}
            onPress={testNotification}
            style={[
              styles.testButton,
              disabled && { opacity: 0.6 },
            ]}
          >
            {disabled ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Ionicons
                name="notifications-outline"
                size={22}
                color="#FFFFFF"
              />
            )}

            <Text style={styles.testText}>
              Kirim Notifikasi Percobaan
            </Text>
          </Pressable>

          <Text style={styles.footer}>
            CuacaKu bukan pengganti sistem
            peringatan darurat resmi BMKG.
          </Text>

        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

// ==============================================
// LOCKED FEATURE
// ==============================================

function LockedItem({ icon, title }) {
  return (
    <View style={styles.row}>
      <View
        style={[
          styles.iconBox,
          { backgroundColor: '#F0F2F5' },
        ]}
      >
        <Ionicons
          name={icon}
          size={24}
          color={COLORS.muted}
        />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.title}>
          {title}
        </Text>

        <Text style={styles.subtitle}>
          Memerlukan layanan push
        </Text>
      </View>

      <Ionicons
        name="lock-closed-outline"
        size={19}
        color={COLORS.muted}
      />
    </View>
  );
}

// ==============================================
// STYLES
// ==============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    height: 65,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },

  headerButton: {
    width: 35,
    alignItems: 'center',
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },

  content: {
    padding: 20,
    paddingTop: 10,
    paddingBottom: 30,
    gap: 15,
  },

  banner: {
    borderRadius: 17,
    padding: 23,
    gap: 12,
  },

  bannerTitle: {
    fontSize: 25,
    color: '#FFFFFF',
    fontWeight: '800',
  },

  bannerText: {
    fontSize: 13,
    color: '#DDF5FF',
    lineHeight: 21,
  },

  sectionTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 4,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 16,
    gap: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  statusCard: {
    backgroundColor: '#EAF4FF',
    borderRadius: 13,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  iconBox: {
    width: 43,
    height: 43,
    borderRadius: 12,
    backgroundColor: '#EAF4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },

  subtitle: {
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.muted,
    marginTop: 4,
  },

  link: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: 11,
  },

  separator: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  time: {
    fontSize: 19,
    color: COLORS.primary,
    fontWeight: '800',
  },

  timeOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },

  timeButton: {
    width: '30%',
    backgroundColor: '#F0F5FA',
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 12,
  },

  timeButtonActive: {
    backgroundColor: COLORS.primary,
  },

  timeText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '600',
  },

  infoBox: {
    backgroundColor: '#EAF4FF',
    borderRadius: 12,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
  },

  infoText: {
    flex: 1,
    color: '#3976AD',
    fontSize: 12,
    lineHeight: 19,
  },

  errorBox: {
    backgroundColor: '#FFF0F0',
    borderRadius: 12,
    padding: 13,
  },

  errorText: {
    color: '#B83939',
    fontSize: 12,
    lineHeight: 19,
  },

  testButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 13,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },

  testText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },

  footer: {
    color: COLORS.muted,
    fontSize: 10,
    textAlign: 'center',
    lineHeight: 17,
  },
});
