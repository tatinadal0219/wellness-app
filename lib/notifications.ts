import * as Notifications from 'expo-notifications';
import { Alert, Platform } from 'react-native';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const requestNotifPermission = async (): Promise<boolean> => {
  try {
    // Request permission
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please enable notifications in your device settings to receive daily reminders.'
      );
      return false;
    }

    // Set up Android notification channel
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Default',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
        sound: 'default',
        enableVibrate: true,
        showBadge: true,
      });
    }

    return true;
  } catch (error) {
    console.error('Error requesting notification permission:', error);
    Alert.alert('Error', 'Failed to request notification permission.');
    return false;
  }
};

export const scheduleDailyCheckIn = async (hour: number = 20, minute: number = 0): Promise<boolean> => {
  try {
    // Cancel any existing daily notifications first
    await cancelAllReminders();
    
    // Schedule new daily notification
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Daily Wellness Check-In 💫',
        body: 'Time for your daily check-in! How are you feeling today?',
        data: { type: 'daily-reminder' },
      },
      trigger: {
        hour,
        minute,
        repeats: true,
      } as any,
    });

    Alert.alert(
      'Success!',
      `Daily reminder scheduled for ${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
    );
    return true;
  } catch (error) {
    console.error('Error scheduling daily check-in:', error);
    Alert.alert('Error', 'Failed to schedule daily reminder.');
    return false;
  }
};

export const cancelAllReminders = async (): Promise<boolean> => {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    Alert.alert('Success!', 'All reminders have been cancelled.');
    return true;
  } catch (error) {
    console.error('Error cancelling reminders:', error);
    Alert.alert('Error', 'Failed to cancel reminders.');
    return false;
  }
};

export const scheduleTestIn = async (seconds: number = 10): Promise<boolean> => {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Test Notification 🧪',
        body: `This is a test notification scheduled ${seconds} seconds ago!`,
        data: { type: 'test' },
      },
      trigger: {
        seconds,
      } as any,
    });

    Alert.alert(
      'Test Scheduled!',
      `Test notification will appear in ${seconds} seconds.`
    );
    return true;
  } catch (error) {
    console.error('Error scheduling test notification:', error);
    Alert.alert('Error', 'Failed to schedule test notification.');
    return false;
  }
}; 