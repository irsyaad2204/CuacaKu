
import React from 'react';

import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import {
  useNetInfo,
} from '@react-native-community/netinfo';

import { Ionicons } from '@expo/vector-icons';

export default function ConnectionBanner() {
  const network = useNetInfo();

  const offline =
    network.isConnected === false ||
    network.isInternetReachable === false;

  if (!offline) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.iconBox}>
        <Ionicons
          name="cloud-offline-outline"
          size={24}
          color="#B7791F"
        />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.title}>
          Mode Offline
        </Text>

        <Text style={styles.description}>
          Informasi terbaru belum dapat diambil.
          Data tersimpan mungkin ditampilkan.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF4DF',
    marginHorizontal: 20,
    marginBottom: 5,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#F4DBAA',
    padding: 12,
    gap: 11,
  },

  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: '#FFE8BA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    color: '#925B0B',
    fontSize: 13,
    fontWeight: '700',
  },

  description: {
    fontSize: 11,
    color: '#A17027',
    lineHeight: 17,
    marginTop: 4,
  },
});
