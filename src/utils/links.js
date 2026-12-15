import { Linking, Alert } from 'react-native';

function openURL(url) {
  Linking.openURL(url).catch(() => {
    Alert.alert('Gagal membuka tautan');
  });
}

export { openURL };