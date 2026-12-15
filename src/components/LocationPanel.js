
import React, { useState } from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';

export default function LocationPanel({
  location,
  selectedLocation,
  favorites,
  isFavorite,
  ready,
  storageError,
  onOpenPicker,
  onSelectFavorite,
  onToggleFavorite,
  onRemoveFavorite,
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.container}>

      {/* CURRENT LOCATION */}

      <View style={styles.locationRow}>
        <Pressable
          style={styles.locationButton}
          onPress={onOpenPicker}
          disabled={!ready}
          accessibilityLabel="Ubah lokasi prakiraan"
        >
          <View style={styles.locationIcon}>
            <Ionicons
              name="location-outline"
              color={COLORS.primary}
              size={24}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.label}>
              Lokasi prakiraan
            </Text>

            <Text
              style={styles.locationName}
              numberOfLines={2}
            >
              {location}
            </Text>
          </View>

          <Ionicons
            name="chevron-down"
            size={19}
            color={COLORS.primary}
          />
        </Pressable>

        {/* FAVORITE BUTTON */}

        <Pressable
          disabled={!ready}
          onPress={() => onToggleFavorite()}
          style={[
            styles.favoriteButton,
            isFavorite && styles.favoriteActive,
          ]}
          accessibilityLabel={
            isFavorite
              ? 'Hapus lokasi dari favorit'
              : 'Simpan lokasi ke favorit'
          }
        >
          <Ionicons
            name={
              isFavorite
                ? 'star'
                : 'star-outline'
            }
            size={25}
            color={
              isFavorite
                ? '#EBA326'
                : COLORS.primary
            }
          />
        </Pressable>
      </View>

      {/* STORAGE STATUS */}

      {!ready && (
        <View style={styles.loadingRow}>
          <ActivityIndicator
            size="small"
            color={COLORS.primary}
          />

          <Text style={styles.label}>
            Memuat lokasi tersimpan...
          </Text>
        </View>
      )}

      {!!storageError && (
        <Text style={styles.error}>
          {storageError}
        </Text>
      )}

      {/* FAVORITE LIST HEADER */}

      <Pressable
        style={styles.favoriteHeader}
        onPress={() =>
          setExpanded(previous => !previous)
        }
      >
        <Ionicons
          name="bookmark-outline"
          color={COLORS.primary}
          size={18}
        />

        <Text style={styles.favoriteTitle}>
          Lokasi favorit ({favorites.length})
        </Text>

        <Ionicons
          name={
            expanded
              ? 'chevron-up'
              : 'chevron-down'
          }
          color={COLORS.primary}
          size={17}
        />
      </Pressable>

      {/* FAVORITE LIST */}

      {expanded && (
        <View style={styles.list}>
          {favorites.length === 0 && (
            <View style={styles.empty}>
              <Ionicons
                name="bookmark-outline"
                size={29}
                color={COLORS.muted}
              />

              <Text style={styles.emptyText}>
                Belum ada lokasi favorit.
              </Text>

              <Text style={styles.label}>
                Tekan ikon bintang untuk menyimpan lokasi.
              </Text>
            </View>
          )}

          {favorites.map(item => {
            const active =
              item.code === selectedLocation.code;

            return (
              <View
                key={item.code}
                style={[
                  styles.favoriteItem,
                  active && styles.activeItem,
                ]}
              >
                <Pressable
                  style={styles.favoriteContent}
                  onPress={() =>
                    onSelectFavorite(item)
                  }
                >
                  <Ionicons
                    name="location-outline"
                    size={22}
                    color={COLORS.primary}
                  />

                  <View style={{ flex: 1 }}>
                    <Text style={styles.locationName}>
                      {item.name}
                    </Text>

                    <Text style={styles.label}>
                      {[item.city, item.province]
                        .filter(Boolean)
                        .join(', ')}
                    </Text>
                  </View>

                  {active && (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color={COLORS.primary}
                    />
                  )}
                </Pressable>

                <Pressable
                  style={styles.deleteButton}
                  onPress={() =>
                    onRemoveFavorite(item.code)
                  }
                  accessibilityLabel={
                    `Hapus favorit ${item.name}`
                  }
                >
                  <Ionicons
                    name="trash-outline"
                    size={19}
                    color={COLORS.muted}
                  />
                </Pressable>
              </View>
            );
          })}
        </View>
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  locationButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  locationIcon: {
    width: 43,
    height: 43,
    borderRadius: 12,
    backgroundColor: '#EAF4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  label: {
    fontSize: 10,
    color: COLORS.muted,
    lineHeight: 16,
  },

  locationName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 3,
  },

  favoriteButton: {
    width: 43,
    height: 43,
    backgroundColor: '#F0F6FF',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  favoriteActive: {
    backgroundColor: '#FFF5DD',
  },

  favoriteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
    gap: 8,
  },

  favoriteTitle: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },

  list: {
    gap: 8,
  },

  favoriteItem: {
    backgroundColor: '#F7F9FC',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 6,
  },

  activeItem: {
    backgroundColor: '#EAF4FF',
  },

  favoriteContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  deleteButton: {
    padding: 8,
  },

  empty: {
    alignItems: 'center',
    paddingVertical: 17,
    gap: 8,
  },

  emptyText: {
    fontSize: 12,
    color: COLORS.text,
  },

  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  error: {
    fontSize: 11,
    color: '#B83939',
    backgroundColor: '#FFF0F0',
    padding: 10,
    borderRadius: 8,
  },
});
