
import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  View,
  Text,
  Modal,
  TextInput,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
  Share,
  StyleSheet,
} from 'react-native';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { COLORS } from '../constants/colors';
import { openURL } from '../utils/links';

import {
  INTENSITIES,
  getReports,
  saveReport,
  deleteReport,
  formatReport,
} from '../services/earthquakeReportService';

const DESCRIPTIONS = [
  'Getaran kecil',
  'Getaran terasa jelas',
  'Benda di sekitar bergoyang',
  'Guncangan menyulitkan aktivitas',
  'Guncangan sangat mengganggu',
];

const OFFICIAL_REPORT_URL =
  'https://play.google.com/store/apps/details?id=id.bmkg.lencanabmkg';

export default function EarthquakeReport({
  earthquake,
  onClose,
}) {
  const [page, setPage] = useState('form');

  const [location, setLocation] = useState('');
  const [intensity, setIntensity] = useState('');
  const [description, setDescription] = useState('');

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const lock = useRef(false);

  const validEvent = Boolean(
    earthquake?.Wilayah &&
    earthquake?.Magnitude
  );

  // LOAD HISTORY

  useEffect(() => {
    if (page !== 'history') return;

    let active = true;

    setLoading(true);
    setError('');

    getReports()
      .then(result => {
        if (active) setReports(result);
      })
      .catch(err => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page]);

  // SAVE REPORT

  async function handleSave() {
    if (lock.current) return;

    lock.current = true;
    setSaving(true);
    setError('');

    try {
      await saveReport({
        earthquake,
        location,
        intensity,
        description,
      });

      setLocation('');
      setIntensity('');
      setDescription('');
      setPage('history');

      Alert.alert(
        'Laporan tersimpan',
        'Laporan berhasil disimpan di perangkat. Belum dikirim ke BMKG.'
      );

    } catch (err) {
      setError(
        err.message || 'Gagal menyimpan laporan.'
      );

    } finally {
      lock.current = false;
      setSaving(false);
    }
  }

  // SHARE REPORT

  function handleShare(report) {
    Share.share({
      message: formatReport(report),
    }).catch(() => {
      setError('Laporan gagal dibagikan.');
    });
  }

  // DELETE REPORT

  function handleDelete(report) {
    Alert.alert(
      'Hapus laporan?',
      'Laporan ini akan dihapus dari perangkat.',
      [
        {
          text: 'Batal',
          style: 'cancel',
        },
        {
          text: 'Hapus',
          style: 'destructive',

          onPress: async () => {
            try {
              const updated = await deleteReport(
                report.id
              );

              setReports(updated);

            } catch (err) {
              setError(
                err.message || 'Gagal menghapus laporan.'
              );
            }
          },
        },
      ]
    );
  }

  function changePage(next) {
    if (lock.current) return;
    setError('');
    setPage(next);
  }

  function goBack() {
    if (lock.current) return;

    if (page === 'history') {
      changePage('form');
    } else {
      onClose();
    }
  }

  return (
    <Modal
      visible
      animationType="slide"
      onRequestClose={goBack}
    >
      <SafeAreaView style={styles.container}>

        {/* HEADER */}

        <View style={styles.header}>
          <Pressable
            onPress={goBack}
            style={styles.headerButton}
            disabled={saving}
          >
            <Ionicons
              name="arrow-back"
              size={24}
              color={COLORS.text}
            />
          </Pressable>

          <Text style={styles.headerTitle}>
            Lapor Gempa
          </Text>

          <Pressable
            style={styles.headerButton}
            disabled={saving}
            onPress={() =>
              changePage(
                page === 'form' ? 'history' : 'form'
              )
            }
          >
            <Ionicons
              name={
                page === 'form'
                  ? 'time-outline'
                  : 'create-outline'
              }
              color={COLORS.primary}
              size={24}
            />
          </Pressable>
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >

          {/* NAVIGATION TABS */}

          <View style={styles.tabs}>
            {[
              ['form', 'Buat Laporan'],
              ['history', 'Riwayat'],
            ].map(([id, label]) => (
              <Pressable
                key={id}
                disabled={saving}
                onPress={() => changePage(id)}
                style={[
                  styles.tab,
                  page === id && styles.activeTab,
                ]}
              >
                <Text style={[
                  styles.tabText,
                  page === id && {
                    color: '#FFFFFF',
                  },
                ]}>
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>

          {page === 'form' ? (
            <>
              {/* BANNER */}

              <LinearGradient
                colors={['#0054CC', '#00BCE6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.banner}
              >
                <Ionicons
                  name="pulse-outline"
                  size={38}
                  color="#FFFFFF"
                />

                <Text style={styles.bannerTitle}>
                  Saya Merasakan Gempa
                </Text>

                <Text style={styles.bannerText}>
                  Catat pengalaman guncangan
                  di lokasi Anda.
                </Text>

                <View style={styles.separator} />

                <Text style={styles.magnitude}>
                  M {earthquake?.Magnitude || '—'}
                </Text>

                <Text style={styles.bannerText}>
                  {earthquake?.Wilayah ||
                    'Data gempa belum tersedia'}
                </Text>

                <Text style={styles.bannerText}>
                  {earthquake?.Tanggal || ''}
                  {' '}
                  {earthquake?.Jam || ''}
                </Text>

                <Text style={styles.bannerText}>
                  Kejadian pilihan · Sumber BMKG
                </Text>
              </LinearGradient>

              {/* SAFETY INFORMATION */}

              <View style={styles.notice}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={25}
                  color="#B7791F"
                />

                <Text style={styles.noticeText}>
                  Utamakan keselamatan. Isi laporan
                  setelah berada dalam kondisi aman.
                  Pastikan kejadian gempa di atas
                  sesuai dengan yang Anda rasakan.
                </Text>
              </View>

              {/* LOCATION */}

              <Text style={styles.sectionTitle}>
                Lokasi Saat Gempa
              </Text>

              <View style={styles.inputBox}>
                <Ionicons
                  name="location-outline"
                  color={COLORS.primary}
                  size={23}
                />

                <TextInput
                  style={styles.input}
                  placeholder="Kecamatan, kabupaten/kota"
                  placeholderTextColor={COLORS.muted}
                  value={location}
                  onChangeText={setLocation}
                  editable={!saving}
                  maxLength={150}
                />
              </View>

              <Text style={styles.muted}>
                Tidak perlu memasukkan alamat rumah
                atau koordinat GPS yang tepat.
              </Text>

              {/* INTENSITY */}

              <Text style={styles.sectionTitle}>
                Tingkat Guncangan
              </Text>

              {INTENSITIES.map((item, index) => {
                const selected = intensity === item;

                return (
                  <Pressable
                    key={item}
                    disabled={saving}
                    onPress={() => setIntensity(item)}
                    style={[
                      styles.option,
                      selected && styles.activeOption,
                    ]}
                  >
                    <Ionicons
                      name={
                        selected
                          ? 'radio-button-on'
                          : 'radio-button-off'
                      }
                      size={23}
                      color={
                        selected
                          ? COLORS.primary
                          : COLORS.muted
                      }
                    />

                    <View style={{ flex: 1 }}>
                      <Text style={styles.optionTitle}>
                        {item}
                      </Text>

                      <Text style={styles.muted}>
                        {DESCRIPTIONS[index]}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}

              <Text style={styles.muted}>
                Pilihan ini merupakan persepsi pribadi,
                bukan pengukuran resmi skala MMI.
              </Text>

              {/* DESCRIPTION */}

              <Text style={styles.sectionTitle}>
                Catatan Tambahan
              </Text>

              <View style={styles.card}>
                <TextInput
                  style={styles.textArea}
                  multiline
                  textAlignVertical="top"
                  placeholder="Ceritakan guncangan atau dampak yang dialami..."
                  placeholderTextColor={COLORS.muted}
                  value={description}
                  onChangeText={setDescription}
                  maxLength={500}
                  editable={!saving}
                />

                <Text style={[
                  styles.muted,
                  { textAlign: 'right' },
                ]}>
                  {description.length}/500
                </Text>
              </View>

              {/* PRIVACY */}

              <Text style={styles.muted}>
                Laporan disimpan secara lokal pada perangkat
                dan tidak otomatis dikirim ke BMKG.
                Hindari mencantumkan data pribadi.
              </Text>

              <Pressable
                disabled={saving || !validEvent}
                onPress={handleSave}
                style={[
                  styles.saveButton,
                  (saving || !validEvent) && {
                    opacity: 0.5,
                  },
                ]}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Ionicons
                    name="document-text-outline"
                    size={22}
                    color="#FFFFFF"
                  />
                )}

                <Text style={styles.saveText}>
                  {saving
                    ? 'Menyimpan...'
                    : 'Simpan Laporan Lokal'}
                </Text>
              </Pressable>
            </>
          ) : (
            <>
              {/* REPORT HISTORY */}

              <Text style={styles.sectionTitle}>
                Riwayat Laporan ({reports.length})
              </Text>

              {loading && (
                <ActivityIndicator
                  size="large"
                  color={COLORS.primary}
                />
              )}

              {!loading &&
                !error &&
                reports.length === 0 && (
                  <View style={styles.empty}>
                    <Ionicons
                      name="document-text-outline"
                      size={45}
                      color={COLORS.muted}
                    />

                    <Text style={styles.optionTitle}>
                      Belum ada laporan
                    </Text>

                    <Text style={styles.muted}>
                      Laporan tersimpan akan muncul di sini.
                    </Text>
                  </View>
                )}

              {!loading && reports.map(report => (
                <View
                  key={report.id}
                  style={styles.card}
                >
                  <View style={styles.historyHeader}>
                    <View style={styles.historyIcon}>
                      <Ionicons
                        name="pulse-outline"
                        color={COLORS.primary}
                        size={26}
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.optionTitle}>
                        M {report.earthquake.magnitude}
                      </Text>

                      <Text style={styles.muted}>
                        {report.earthquake.region}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.separator} />

                  <Text style={styles.detail}>
                    Lokasi: {report.location}
                  </Text>

                  <Text style={styles.detail}>
                    Guncangan: {report.intensity}
                  </Text>

                  {!!report.description && (
                    <Text style={styles.detail}>
                      Catatan: {report.description}
                    </Text>
                  )}

                  <Text style={styles.muted}>
                    Dicatat: {new Date(report.createdAt)
                      .toLocaleString('id-ID')}
                  </Text>

                  <View style={styles.localBadge}>
                    <Text style={styles.localBadgeText}>
                      Tersimpan lokal · Belum dikirim
                    </Text>
                  </View>

                  <View style={styles.actions}>
                    <Pressable
                      onPress={() => handleShare(report)}
                      style={styles.shareButton}
                    >
                      <Ionicons
                        name="share-social-outline"
                        color={COLORS.primary}
                        size={19}
                      />

                      <Text style={styles.link}>
                        Bagikan
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => handleDelete(report)}
                      style={styles.deleteButton}
                    >
                      <Ionicons
                        name="trash-outline"
                        color="#DC2626"
                        size={19}
                      />

                      <Text style={{
                        color: '#DC2626',
                        fontSize: 12,
                      }}>
                        Hapus
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ))}
            </>
          )}

          {!!error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>
                {error}
              </Text>
            </View>
          )}

          {/* OFFICIAL REPORT CHANNEL */}

          <Pressable
            style={styles.officialButton}
            onPress={() => openURL(OFFICIAL_REPORT_URL)}
          >
            <Ionicons
              name="open-outline"
              size={20}
              color={COLORS.primary}
            />

            <Text style={styles.link}>
              Buka Lencana BMKG
            </Text>
          </Pressable>

          <Text style={styles.footer}>
            CuacaKu bukan kanal pelaporan darurat resmi.
            Gunakan layanan resmi BMKG untuk menyampaikan
            laporan kepada instansi terkait.
          </Text>

        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    height: 64,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  headerButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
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
    gap: 13,
  },

  tabs: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    padding: 5,
    gap: 5,
  },

  tab: {
    flex: 1,
    padding: 12,
    alignItems: 'center',
    borderRadius: 10,
  },

  activeTab: {
    backgroundColor: COLORS.primary,
  },

  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },

  banner: {
    borderRadius: 17,
    padding: 22,
    gap: 9,
  },

  bannerTitle: {
    fontSize: 23,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  bannerText: {
    fontSize: 12,
    lineHeight: 20,
    color: '#DDF5FF',
  },

  magnitude: {
    fontSize: 38,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 6,
  },

  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    gap: 10,
  },

  input: {
    flex: 1,
    paddingVertical: 15,
    color: COLORS.text,
    fontSize: 13,
  },

  option: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  activeOption: {
    borderColor: COLORS.primary,
    backgroundColor: '#EAF4FF',
  },

  optionTitle: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: '700',
    marginBottom: 4,
  },

  muted: {
    fontSize: 11,
    color: COLORS.muted,
    lineHeight: 18,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 15,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  textArea: {
    minHeight: 110,
    color: COLORS.text,
    fontSize: 13,
    lineHeight: 20,
  },

  separator: {
    height: 1,
    backgroundColor: '#A6B8CF50',
  },

  notice: {
    backgroundColor: '#FFF4DF',
    padding: 13,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  noticeText: {
    flex: 1,
    color: '#925B0B',
    fontSize: 12,
    lineHeight: 19,
  },

  saveButton: {
    backgroundColor: '#FF9226',
    borderRadius: 13,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  saveText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  historyIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EAF4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  detail: {
    fontSize: 13,
    color: COLORS.text,
    lineHeight: 20,
  },

  localBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFF4DF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },

  localBadgeText: {
    color: '#925B0B',
    fontSize: 10,
    fontWeight: '600',
  },

  actions: {
    flexDirection: 'row',
    gap: 10,
  },

  shareButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#EAF4FF',
    borderRadius: 10,
    padding: 12,
    gap: 7,
  },

  deleteButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    borderRadius: 10,
    padding: 12,
    gap: 7,
  },

  empty: {
    padding: 30,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    gap: 10,
  },

  errorBox: {
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    padding: 13,
  },

  errorText: {
    color: '#B91C1C',
    fontSize: 12,
  },

  officialButton: {
    padding: 15,
    borderRadius: 12,
    backgroundColor: '#EAF4FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  link: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },

  footer: {
    fontSize: 10,
    lineHeight: 17,
    textAlign: 'center',
    color: COLORS.muted,
  },
});
