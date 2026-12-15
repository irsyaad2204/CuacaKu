
import React, {
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  filterWarnings,
} from '../utils/warningFilter';
import {
  View,
  Text,
  Modal,
  ScrollView,
  TextInput,
  Pressable,
  RefreshControl,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { API } from '../api/config';
import useApi from '../hooks/useApi';

import { COLORS } from '../constants/colors';

import { openURL } from '../utils/links';

import {
  parseWarningFeed,
  parseWarningDetail,
  getWarningStatus,
  getSeverity,
  formatAlertDate,
} from '../api/warningApi';

const OFFICIAL_URL =
  'https://www.bmkg.go.id/';

// ================================================
// SAFE PARSER
// ================================================

function safeParse(xml, parser) {
  if (!xml) {
    return {
      data: null,
      error: '',
    };
  }

  try {
    return {
      data: parser(xml),
      error: '',
    };

  } catch (error) {
    return {
      data: null,
      error: error.message,
    };
  }
}

// ================================================
// MAIN SCREEN
// ================================================

export default function WarningScreen({
  onClose,
  selectedLocation,
}) {
  const [refresh, setRefresh] = useState(0);
  const [query, setQuery] = useState('');
  const province =
  selectedLocation?.province || '';

const [scope, setScope] = useState(
  province ? 'local' : 'national'
);
  const [selected, setSelected] = useState(null);
  const [now, setNow] = useState(Date.now());

  const feedState = useApi(
    API.alerts,
    refresh,
    'xml'
  );

  const detailState = useApi(
    selected?.url || null,
    refresh,
    'xml'
  );

  // Update validity status every minute.
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const feed = useMemo(
    () => safeParse(
      feedState.data,
      parseWarningFeed
    ),
    [feedState.data]
  );

  const detail = useMemo(
    () => safeParse(
      detailState.data,
      parseWarningDetail
    ),
    [detailState.data]
  );

  const items = feed.data?.items || [];

  const filtered = filterWarnings(
  items,
  province,
  scope,
  query
);

  function refreshData() {
    setNow(Date.now());
    setRefresh(value => value + 1);
  }

  function goBack() {
    if (selected) {
      setSelected(null);
    } else {
      onClose();
    }
  }

  return (
    <Modal
      visible
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={goBack}
    >
      <SafeAreaView style={styles.container}>

        {/* HEADER */}

        <View style={styles.header}>
          <Pressable
            style={styles.headerButton}
            onPress={goBack}
          >
            <Ionicons
              name="arrow-back"
              size={24}
              color={COLORS.text}
            />
          </Pressable>

          <Text style={styles.headerTitle}>
            {selected
              ? 'Detail Peringatan'
              : 'Peringatan Dini'}
          </Text>

          <Pressable
            style={styles.headerButton}
            onPress={refreshData}
          >
            <Ionicons
              name="refresh-outline"
              size={24}
              color={COLORS.primary}
            />
          </Pressable>
        </View>

        <ScrollView
          key={selected?.id || 'list'}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={
                selected
                  ? detailState.loading
                  : feedState.loading
              }
              onRefresh={refreshData}
              colors={[COLORS.primary]}
            />
          }
        >

          {selected ? (
            <WarningDetail
              selected={selected}
              state={detailState}
              parsed={detail}
              now={now}
              onRetry={refreshData}
            />
          ) : (
            <>
              {/* BANNER */}

              <LinearGradient
                colors={['#0054CC', '#00BCE6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.banner}
              >
                <Ionicons
                  name="shield-checkmark-outline"
                  color="#FFFFFF"
                  size={36}
                />

                <Text style={styles.bannerTitle}>
                  Peringatan Cuaca
                </Text>

                <Text style={styles.bannerText}>
                  Informasi potensi cuaca ekstrem
                  di seluruh Indonesia.
                </Text>

                <Text style={styles.bannerSource}>
                  Sumber resmi: BMKG
                </Text>
              </LinearGradient>
            
<View style={styles.locationInfo}>
  <Ionicons
    name="location-outline"
    size={23}
    color={COLORS.primary}
  />

  <View style={{ flex: 1 }}>
    <Text style={styles.muted}>
      Lokasi prakiraan pilihan
    </Text>

    <Text style={styles.cardTitle}>
      {[
        selectedLocation?.name,
        selectedLocation?.city,
        province,
      ].filter(Boolean).join(', ')
        || 'Belum ada lokasi'}
    </Text>
  </View>
</View>

<View style={styles.scopeTabs}>
  {[
    ['local', 'Provinsi Saya'],
    ['national', 'Nasional'],
  ].map(([id, label]) => {
    const active = scope === id;

    return (
      <Pressable
        key={id}
        disabled={id === 'local' && !province}
        onPress={() => {
          setScope(id);
          setQuery('');
        }}
        style={[
          styles.scopeTab,
          active && styles.scopeTabActive,
          id === 'local' &&
            !province && { opacity: 0.5 },
        ]}
      >
        <Text style={[
          styles.scopeTabText,
          active && {
            color: '#FFFFFF',
          },
        ]}>
          {label}
        </Text>
      </Pressable>
    );
  })}
</View>

{scope === 'local' && (
  <Text style={styles.muted}>
    Filter berdasarkan nama provinsi pada RSS.
    Periksa detail CAP untuk memastikan
    wilayah terdampak.
  </Text>
)}

              {/* SEARCH */}

              <View style={styles.search}>
                <Ionicons
                  name="search-outline"
                  size={22}
                  color={COLORS.muted}
                />

                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Cari wilayah..."
                  placeholderTextColor={COLORS.muted}
                  style={styles.input}
                />

                {!!query && (
                  <Pressable
                    onPress={() => setQuery('')}
                  >
                    <Ionicons
                      name="close-circle"
                      color={COLORS.muted}
                      size={20}
                    />
                  </Pressable>
                )}
              </View>

              <Text style={styles.sectionTitle}>
                Daftar Peringatan Nasional
              </Text>

              {/* API STATUS */}

              <DataStatus
                state={feedState}
                parseError={feed.error}
                onRetry={refreshData}
              />

              {!!feed.data && (
                <>
                  <Text style={styles.muted}>
                    Pembaruan RSS:{' '}
                    {formatAlertDate(
                      feed.data.updatedAt
                    )}
                  </Text>

                  <Text style={styles.muted}>
                    {filtered.length} entri peringatan
                  </Text>

                  {!feedState.loading &&
                    !feedState.error &&
                    items.length === 0 && (
                      <View style={styles.empty}>
                        <Ionicons
                          name="information-circle-outline"
                          size={42}
                          color={COLORS.primary}
                        />

                        <Text style={styles.cardTitle}>
                          Tidak ada entri pada RSS
                        </Text>

                        <Text style={styles.centerText}>
                          Hal ini bukan jaminan
                          kondisi cuaca aman.
                        </Text>
                      </View>
                    )}

                  {items.length > 0 &&
                    filtered.length === 0 && (
                      <Text style={styles.centerText}>
                        {scope === 'local'
  ? 'Tidak ditemukan entri yang cocok dengan provinsi pilihan. Periksa daftar nasional dan sumber resmi BMKG.'
  : 'Tidak ditemukan entri yang cocok dengan pencarian.'}
                      </Text>
                    )}

                  {filtered.map(item => (
                    <WarningCard
                      key={item.id}
                      item={item}
                      onPress={() => {
                        setNow(Date.now());
                        setSelected(item);
                      }}
                    />
                  ))}
                </>
              )}

              <Pressable
                style={styles.officialButton}
                onPress={() =>
                  openURL(OFFICIAL_URL)
                }
              >
                <Ionicons
                  name="open-outline"
                  size={19}
                  color={COLORS.primary}
                />

                <Text style={styles.link}>
                  Buka situs resmi BMKG
                </Text>
              </Pressable>
            </>
          )}

          <Text style={styles.source}>
            Informasi bersumber dari Badan Meteorologi,
            Klimatologi, dan Geofisika (BMKG).
            CuacaKu bukan pengganti kanal peringatan
            darurat resmi.
          </Text>

        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

// ================================================
// WARNING CARD
// ================================================

function WarningCard({ item, onPress }) {
  return (
    <Pressable
      style={styles.card}
      onPress={onPress}
    >
      <View style={styles.cardHeader}>
        <View style={styles.warningIcon}>
          <Ionicons
            name="thunderstorm-outline"
            color="#D97706"
            size={27}
          />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>
            {item.title}
          </Text>

          <Text style={styles.muted}>
            {formatAlertDate(item.publishedAt)}
          </Text>
        </View>

        <Ionicons
          name="chevron-forward"
          color={COLORS.muted}
          size={20}
        />
      </View>

      {!!item.description && (
        <Text
          style={styles.description}
          numberOfLines={3}
        >
          {item.description}
        </Text>
      )}

      <View style={styles.separator} />

      <Text style={styles.link}>
        Lihat detail peringatan
      </Text>
    </Pressable>
  );
}

// ================================================
// API STATUS
// ================================================

function DataStatus({
  state,
  parseError,
  onRetry,
}) {
  const error = state.error || parseError;

  if (state.loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator
          color={COLORS.primary}
        />

        <Text style={styles.muted}>
          Memperbarui informasi BMKG...
        </Text>
      </View>
    );
  }

  if (!error) return null;

  return (
    <View style={styles.errorBox}>
      <Text style={styles.errorText}>
        {error}
      </Text>

      {state.stale && (
        <Text style={styles.errorText}>
          Data terakhir ditampilkan.
          Status terbaru belum diketahui.
        </Text>
      )}

      <Pressable onPress={onRetry}>
        <Text style={styles.link}>
          Coba lagi
        </Text>
      </Pressable>
    </View>
  );
}

// ================================================
// DETAIL SCREEN
// ================================================

function WarningDetail({
  selected,
  state,
  parsed,
  now,
  onRetry,
}) {
  const alert = parsed.data;

  return (
    <>
      <View style={styles.card}>
        <View style={styles.warningIcon}>
          <Ionicons
            name="warning-outline"
            size={29}
            color="#D97706"
          />
        </View>

        <Text style={styles.detailTitle}>
          {selected.title}
        </Text>

        <Text style={styles.muted}>
          Dipublikasikan:{' '}
          {formatAlertDate(selected.publishedAt)}
        </Text>

        {!!selected.description && (
          <Text style={styles.description}>
            {selected.description}
          </Text>
        )}
      </View>

      {!selected.url && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>
            Tautan detail CAP tidak tersedia
            atau tidak dikenali.
          </Text>
        </View>
      )}

      <DataStatus
        state={state}
        parseError={parsed.error}
        onRetry={onRetry}
      />

      {!!alert && alert.infos.length === 0 && (
        <Text style={styles.muted}>
          Detail kejadian tidak tersedia.
          Status pesan: {alert.messageType || '—'}.
        </Text>
      )}

      {alert?.infos.map((info, index) => {
        const severity = getSeverity(
          info.severity
        );

        const validity = getWarningStatus(
          alert,
          info,
          now
        );

        return (
          <View key={index} style={styles.card}>

            <Text style={styles.detailTitle}>
              {info.event || 'Informasi cuaca'}
            </Text>

            <View
              style={[
                styles.severityBox,
                {
                  backgroundColor:
                    severity.background,
                },
              ]}
            >
              <Ionicons
                name="alert-circle-outline"
                size={22}
                color={severity.color}
              />

              <Text
                style={{
                  color: severity.color,
                  fontWeight: '700',
                  flex: 1,
                }}
              >
                Tingkat keparahan: {severity.label}
              </Text>
            </View>

            <InfoRow
              icon="shield-outline"
              label="Status masa berlaku"
              value={validity}
            />

            <InfoRow
              icon="time-outline"
              label="Mulai berlaku"
              value={formatAlertDate(
                info.effective || alert.sent
              )}
            />

            <InfoRow
              icon="hourglass-outline"
              label="Berakhir"
              value={formatAlertDate(info.expires)}
            />

            <InfoRow
              icon="alert-circle-outline"
              label="Urgensi (CAP)"
              value={info.urgency}
            />

            <InfoRow
              icon="information-circle-outline"
              label="Kepastian (CAP)"
              value={info.certainty}
            />

            <InfoRow
              icon="business-outline"
              label="Penerbit"
              value={info.sender}
            />

            <View style={styles.separator} />

            <Text style={styles.sectionTitle}>
              Wilayah Terdampak
            </Text>

            {info.areas.length > 0 ? (
              info.areas.map((area, i) => (
                <View
                  key={i}
                  style={styles.areaItem}
                >
                  <Ionicons
                    name="location-outline"
                    size={19}
                    color={COLORS.primary}
                  />

                  <Text style={styles.areaText}>
                    {area}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.muted}>
                Detail wilayah tidak tersedia.
              </Text>
            )}

            <Text style={styles.sectionTitle}>
              Deskripsi Peringatan
            </Text>

            <Text style={styles.description}>
              {info.description ||
                'Deskripsi tidak tersedia.'}
            </Text>

            {!!info.instruction && (
              <View style={styles.instruction}>
                <Text style={styles.cardTitle}>
                  Arahan BMKG
                </Text>

                <Text style={styles.description}>
                  {info.instruction}
                </Text>
              </View>
            )}

          </View>
        );
      })}

      <Pressable
        style={styles.officialButton}
        onPress={() =>
          openURL(selected.url || OFFICIAL_URL)
        }
      >
        <Ionicons
          name="open-outline"
          color={COLORS.primary}
          size={20}
        />

        <Text style={styles.link}>
          Buka sumber resmi
        </Text>
      </Pressable>
    </>
  );
}

// ================================================
// DETAIL ROW
// ================================================

function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons
        name={icon}
        color={COLORS.primary}
        size={23}
      />

      <View style={{ flex: 1 }}>
        <Text style={styles.muted}>
          {label}
        </Text>

        <Text style={styles.infoValue}>
          {value || 'Tidak tersedia'}
        </Text>
      </View>
    </View>
  );
}

// ================================================
// STYLES
// ================================================

const styles = StyleSheet.create({
    locationInfo: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: '#FFFFFF',
  borderRadius: 13,
  padding: 14,
  gap: 12,
  borderWidth: 1,
  borderColor: COLORS.border,
},

scopeTabs: {
  flexDirection: 'row',
  backgroundColor: '#FFFFFF',
  borderRadius: 13,
  padding: 5,
  gap: 5,
  borderWidth: 1,
  borderColor: COLORS.border,
},

scopeTab: {
  flex: 1,
  paddingVertical: 12,
  borderRadius: 10,
  alignItems: 'center',
  justifyContent: 'center',
},

scopeTabActive: {
  backgroundColor: COLORS.primary,
},

scopeTabText: {
  color: COLORS.text,
  fontSize: 12,
  fontWeight: '600',
},
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    height: 63,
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
    color: COLORS.text,
    fontWeight: '700',
    fontSize: 18,
  },

  content: {
    padding: 20,
    paddingTop: 10,
    paddingBottom: 30,
    gap: 14,
  },

  banner: {
    borderRadius: 17,
    padding: 22,
    gap: 10,
  },

  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '800',
  },

  bannerText: {
    color: '#EAF7FF',
    fontSize: 13,
    lineHeight: 20,
  },

  bannerSource: {
    color: '#DDF5FF',
    fontSize: 11,
    marginTop: 6,
  },

  search: {
    backgroundColor: '#EAF0F6',
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    gap: 10,
  },

  input: {
    flex: 1,
    color: COLORS.text,
    paddingVertical: 15,
    fontSize: 14,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 5,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 16,
    gap: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  warningIcon: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: '#FFF4DF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 21,
  },

  detailTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
    lineHeight: 27,
  },

  muted: {
    fontSize: 11,
    color: COLORS.muted,
    lineHeight: 17,
  },

  description: {
    fontSize: 13,
    color: '#526174',
    lineHeight: 21,
  },

  separator: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  link: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '600',
  },

  severityBox: {
    borderRadius: 11,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },

  infoValue: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
    lineHeight: 20,
  },

  areaItem: {
    flexDirection: 'row',
    backgroundColor: '#EAF4FF',
    borderRadius: 10,
    padding: 11,
    alignItems: 'flex-start',
    gap: 8,
  },

  areaText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.text,
    lineHeight: 19,
  },

  instruction: {
    backgroundColor: '#FFF4DF',
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },

  loading: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
    gap: 10,
  },

  errorBox: {
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },

  errorText: {
    color: '#B91C1C',
    fontSize: 12,
    lineHeight: 19,
  },

  empty: {
    padding: 25,
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    alignItems: 'center',
  },

  centerText: {
    color: COLORS.muted,
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 19,
  },

  officialButton: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#EAF4FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  source: {
    fontSize: 10,
    textAlign: 'center',
    color: COLORS.muted,
    lineHeight: 16,
  },
});
