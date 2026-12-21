import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

let lastFeedback = 0;

export async function selectionFeedback() {
  const now = Date.now();

  // Hindari getaran berulang terlalu cepat.
  if (now - lastFeedback < 80) return;

  lastFeedback = now;

  try {
    if (Platform.OS === 'android') {
      await Haptics.performAndroidHapticsAsync(
        Haptics.AndroidHaptics.Segment_Tick
      );
    } else if (Platform.OS === 'ios') {
      await Haptics.selectionAsync();
    }
  } catch {
    // Haptic tidak boleh menghambat navigasi.
  }
}

export async function lightFeedback() {
  try {
    if (Platform.OS === 'android') {
      await Haptics.performAndroidHapticsAsync(
        Haptics.AndroidHaptics.Virtual_Key
      );
    } else if (Platform.OS === 'ios') {
      await Haptics.impactAsync(
        Haptics.ImpactFeedbackStyle.Light
      );
    }
  } catch {
    // Perangkat mungkin tidak mendukung haptic.
  }
}