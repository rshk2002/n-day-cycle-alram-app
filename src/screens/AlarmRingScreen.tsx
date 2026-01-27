import React, {useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Vibration,
  Platform,
  StatusBar,
} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../App';
import {useAlarmStore} from '../stores/alarmStore';
import {formatTime} from '../utils/dateUtils';
import {scheduleAlarm} from '../services/notificationService';
import {playAlarmSound, stopAlarmSound} from '../services/soundService';
import {getCycleUnitLabel} from '../config/devConfig';

type AlarmRingRouteProp = RouteProp<RootStackParamList, 'AlarmRing'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export function AlarmRingScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<AlarmRingRouteProp>();
  const {alarmId} = route.params;
  const {alarms, updateNextTrigger, setSnooze} = useAlarmStore();

  const alarm = alarms.find(a => a.id === alarmId);

  useEffect(() => {
    let vibrationInterval: NodeJS.Timeout | null = null;

    const startAlarm = () => {
      // Start alarm sound
      playAlarmSound();

      // Start vibration pattern
      const VIBRATION_PATTERN = [500, 1000, 500, 1000];

      if (Platform.OS === 'android') {
        Vibration.vibrate(VIBRATION_PATTERN, true);
      } else {
        // iOS: Use repeating vibration
        Vibration.vibrate(1000);
        vibrationInterval = setInterval(() => {
          Vibration.vibrate(1000);
        }, 2000);
      }
    };

    startAlarm();

    return () => {
      // Cleanup
      Vibration.cancel();
      stopAlarmSound();
      if (vibrationInterval) {
        clearInterval(vibrationInterval);
      }
    };
  }, []);

  const stopAlarm = () => {
    Vibration.cancel();
    stopAlarmSound();
  };

  const handleDismiss = async () => {
    stopAlarm();
    if (alarm) {
      updateNextTrigger(alarmId);
      // Schedule next alarm
      const updatedAlarms = useAlarmStore.getState().alarms;
      const updatedAlarm = updatedAlarms.find(a => a.id === alarmId);
      if (updatedAlarm && updatedAlarm.isEnabled) {
        await scheduleAlarm(updatedAlarm);
      }
    }
    navigation.goBack();
  };

  const handleSnooze = async () => {
    stopAlarm();
    const SNOOZE_MINUTES = 5;

    if (alarm) {
      // Set snooze state
      setSnooze(alarmId, SNOOZE_MINUTES);

      // Schedule a temporary notification for snooze
      const snoozeTime = new Date();
      snoozeTime.setMinutes(snoozeTime.getMinutes() + SNOOZE_MINUTES);

      await scheduleAlarm({
        ...alarm,
        time: {
          hour: snoozeTime.getHours(),
          minute: snoozeTime.getMinutes(),
        },
        nextTriggerDate: snoozeTime.toISOString(),
      });
    }
    navigation.goBack();
  };

  const currentTime = new Date();
  const timeString = formatTime(currentTime.getHours(), currentTime.getMinutes());

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />
      <View style={styles.content}>
        <Text style={styles.time}>{timeString}</Text>
        {alarm?.label && <Text style={styles.label}>{alarm.label}</Text>}
        <Text style={styles.cycleInfo}>{alarm?.cycleDays}{getCycleUnitLabel()} 주기 알람</Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.snoozeButton]}
          onPress={handleSnooze}
          activeOpacity={0.8}>
          <Text style={styles.snoozeButtonText}>5분 후 다시 알림</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.dismissButton]}
          onPress={handleDismiss}
          activeOpacity={0.8}>
          <Text style={styles.dismissButtonText}>해제</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    justifyContent: 'space-between',
    paddingVertical: 60,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  time: {
    fontSize: 72,
    fontWeight: '200',
    color: '#ffffff',
    marginBottom: 16,
  },
  label: {
    fontSize: 28,
    color: '#e0e0e0',
    marginBottom: 12,
  },
  cycleInfo: {
    fontSize: 18,
    color: '#9e9e9e',
  },
  buttonContainer: {
    paddingHorizontal: 32,
    gap: 16,
  },
  button: {
    borderRadius: 30,
    paddingVertical: 18,
    alignItems: 'center',
  },
  snoozeButton: {
    backgroundColor: '#2d2d44',
    borderWidth: 1,
    borderColor: '#4a4a6a',
  },
  snoozeButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '500',
  },
  dismissButton: {
    backgroundColor: '#ff5252',
  },
  dismissButtonText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '600',
  },
});
