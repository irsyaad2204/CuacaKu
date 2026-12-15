
import { Platform } from 'react-native';

import * as Notifications from 'expo-notifications';

const CHANNEL_ID = 'cuacaku-reminders';

const REMINDER_ID = 'cuacaku-daily-weather';

// ==============================================
// NOTIFICATION HANDLER
// ==============================================

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// ==============================================
// ANDROID NOTIFICATION CHANNEL
// ==============================================

async function configureChannel() {
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync(
    CHANNEL_ID,
    {
      name: 'Pengingat CuacaKu',
      importance:
        Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 150, 250],
      lightColor: '#0064D9',
      sound: 'default',
    }
  );
}

// ==============================================
// PERMISSIONS
// ==============================================

export async function requestNotificationPermission() {
  await configureChannel();

  const existing =
    await Notifications.getPermissionsAsync();

  if (existing.granted) {
    return true;
  }

  if (!existing.canAskAgain) {
    throw new Error(
      'Aktifkan izin notifikasi melalui pengaturan perangkat.'
    );
  }

  const result =
    await Notifications.requestPermissionsAsync();

  if (!result.granted) {
    throw new Error(
      'Izin notifikasi belum diberikan.'
    );
  }

  return true;
}

// ==============================================
// DAILY REMINDER
// ==============================================

export async function scheduleWeatherReminder(
  hour = 7,
  minute = 0
) {
  if (
    !Number.isInteger(hour) ||
    hour < 0 ||
    hour > 23 ||
    !Number.isInteger(minute) ||
    minute < 0 ||
    minute > 59
  ) {
    throw new Error(
      'Waktu pengingat tidak valid.'
    );
  }

  await requestNotificationPermission();

  // Prevent duplicate reminders.
  await cancelWeatherReminder();

  return Notifications.scheduleNotificationAsync({
    identifier: REMINDER_ID,

    content: {
      title: 'Pengingat CuacaKu',

      body:
        'Periksa prakiraan cuaca dan informasi BMKG sebelum memulai aktivitas.',

      sound: 'default',

      data: {
        type: 'weather-reminder',
        hour,
        minute,
      },
    },

    trigger: {
      type:
        Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: CHANNEL_ID,
    },
  });
}

// ==============================================
// CANCEL REMINDER
// ==============================================

export async function cancelWeatherReminder() {
  await Notifications.cancelScheduledNotificationAsync(
    REMINDER_ID
  );
}

// ==============================================
// RESTORE REMINDER STATUS
// ==============================================

export async function getReminderStatus() {
  const scheduled =
    await Notifications.getAllScheduledNotificationsAsync();

  const reminder = scheduled.find(
    item => item.identifier === REMINDER_ID
  );

  const permission =
    await Notifications.getPermissionsAsync();

  let channelEnabled = true;

  if (Platform.OS === 'android') {
    const channel =
      await Notifications.getNotificationChannelAsync(
        CHANNEL_ID
      );

    if (channel) {
      channelEnabled =
        channel.importance !==
        Notifications.AndroidImportance.NONE;
    }
  }

  return {
    enabled: !!reminder,
    granted: permission.granted,
    channelEnabled,
    hour: reminder?.content?.data?.hour ?? 7,
    minute: reminder?.content?.data?.minute ?? 0,
  };
}

// ==============================================
// TEST NOTIFICATION
// ==============================================

export async function sendTestNotification() {
  await requestNotificationPermission();

  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'Tes Notifikasi CuacaKu',

      body:
        'Ini adalah notifikasi percobaan, bukan peringatan bencana.',

      sound: 'default',

      data: {
        type: 'test',
      },
    },

    trigger: {
      type:
        Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      repeats: false,
      channelId: CHANNEL_ID,
    },
  });
}
