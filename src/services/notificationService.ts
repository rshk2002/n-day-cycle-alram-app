import notifee, {
  AndroidImportance,
  TriggerType,
  TimestampTrigger,
  AndroidCategory,
  AuthorizationStatus,
  AlarmType,
  IOSNotificationCategoryAction,
} from '@notifee/react-native';
import {Platform} from 'react-native';
import {Alarm} from '../types/alarm';
import {formatTime} from '../utils/dateUtils';
import {getCycleUnitLabel} from '../config/devConfig';

const CHANNEL_ID = 'alarm-channel';
const FOREGROUND_CHANNEL_ID = 'alarm-foreground-channel';
const ALARM_CATEGORY_ID = 'alarm-category';

// iOS action identifiers
export const ALARM_ACTION_DISMISS = 'dismiss';
export const ALARM_ACTION_SNOOZE = 'snooze';

export async function createNotificationChannel(): Promise<void> {
  if (Platform.OS === 'android') {
    await notifee.createChannel({
      id: CHANNEL_ID,
      name: '알람',
      importance: AndroidImportance.HIGH,
      sound: 'alarm_sound',
      vibration: true,
      vibrationPattern: [500, 1000, 500, 1000],
    });

    await notifee.createChannel({
      id: FOREGROUND_CHANNEL_ID,
      name: '알람 서비스',
      importance: AndroidImportance.LOW,
    });
  }

  // iOS: Create notification category with actions
  if (Platform.OS === 'ios') {
    await notifee.setNotificationCategories([
      {
        id: ALARM_CATEGORY_ID,
        actions: [
          {
            id: ALARM_ACTION_DISMISS,
            title: '해제',
            destructive: true,
          },
          {
            id: ALARM_ACTION_SNOOZE,
            title: '5분 후 다시 알림',
          },
        ] as IOSNotificationCategoryAction[],
      },
    ]);
  }
}

export async function requestPermissions(): Promise<boolean> {
  const settings = await notifee.requestPermission();

  if (settings.authorizationStatus === AuthorizationStatus.DENIED) {
    return false;
  }

  // Android: 정확한 알람 권한 확인 및 요청
  if (Platform.OS === 'android') {
    const batteryOptimizationEnabled =
      await notifee.isBatteryOptimizationEnabled();
    if (batteryOptimizationEnabled) {
      // 배터리 최적화 비활성화 요청 (선택적)
      await notifee.openBatteryOptimizationSettings();
    }
  }

  return true;
}

export async function checkPermissions(): Promise<boolean> {
  const settings = await notifee.getNotificationSettings();
  return settings.authorizationStatus >= AuthorizationStatus.AUTHORIZED;
}

export async function scheduleAlarmNotification(alarm: Alarm): Promise<void> {
  if (!alarm.isEnabled) {
    console.log('[Alarm] Skipping disabled alarm:', alarm.id);
    return;
  }

  const triggerDate = new Date(alarm.nextTriggerDate);
  const now = new Date();

  // Don't schedule if the date is in the past
  if (triggerDate <= now) {
    console.warn('[Alarm] Cannot schedule past alarm:', {
      id: alarm.id,
      triggerDate: triggerDate.toISOString(),
      now: now.toISOString(),
    });
    return;
  }

  console.log('[Alarm] Scheduling alarm:', {
    id: alarm.id,
    triggerDate: triggerDate.toISOString(),
    msUntilTrigger: triggerDate.getTime() - now.getTime(),
  });

  const trigger: TimestampTrigger = {
    type: TriggerType.TIMESTAMP,
    timestamp: triggerDate.getTime(),
    alarmManager: Platform.OS === 'android' ? {
      allowWhileIdle: true,
      type: AlarmType.SET_EXACT_AND_ALLOW_WHILE_IDLE,
    } : undefined,
  };

  const timeString = formatTime(alarm.time.hour, alarm.time.minute);
  const title = alarm.label || '알람';
  const body = `${timeString} - ${alarm.cycleDays}${getCycleUnitLabel()} 주기 알람`;

  await notifee.createTriggerNotification(
    {
      id: alarm.id,
      title,
      body,
      android: {
        channelId: CHANNEL_ID,
        importance: AndroidImportance.HIGH,
        category: AndroidCategory.ALARM,
        sound: 'alarm_sound',
        loopSound: true,
        pressAction: {
          id: 'default',
        },
        fullScreenAction: {
          id: 'default',
        },
        ongoing: true,
        autoCancel: false,
      },
      ios: {
        sound: 'alarm_sound.mp3',
        critical: true,
        criticalVolume: 1.0,
        interruptionLevel: 'critical',
        categoryId: ALARM_CATEGORY_ID,
      },
    },
    trigger,
  );
}

export async function cancelAlarmNotification(alarmId: string): Promise<void> {
  await notifee.cancelNotification(alarmId);
}

export async function cancelAllNotifications(): Promise<void> {
  await notifee.cancelAllNotifications();
}

export async function rescheduleAllAlarms(alarms: Alarm[]): Promise<void> {
  // Cancel all existing notifications first
  await cancelAllNotifications();

  // Schedule enabled alarms
  for (const alarm of alarms) {
    if (alarm.isEnabled) {
      await scheduleAlarmNotification(alarm);
    }
  }
}

// Alias for scheduleAlarmNotification for cleaner imports
export const scheduleAlarm = scheduleAlarmNotification;
