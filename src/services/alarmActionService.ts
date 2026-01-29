import {useAlarmStore} from '../stores/alarmStore';
import {scheduleAlarm, cancelAlarmNotification} from './notificationService';

const SNOOZE_MINUTES = 5;

/**
 * Mark alarm as "ringing" state - called when notification is delivered
 * This sets the alarm to a pending state waiting for user action
 */
export async function handleAlarmDelivered(alarmId: string): Promise<void> {
  const {alarms, setRinging} = useAlarmStore.getState();
  const alarm = alarms.find(a => a.id === alarmId);

  if (!alarm) {
    console.log('[AlarmAction] Alarm not found for delivered:', alarmId);
    return;
  }

  // Mark as ringing (waiting for user action)
  if (setRinging) {
    setRinging(alarmId, true);
  }
  console.log('[AlarmAction] Alarm delivered, marked as ringing:', alarmId);
}

/**
 * Handle alarm dismiss action
 * Updates the next trigger time and reschedules the alarm
 */
export async function handleAlarmDismiss(alarmId: string): Promise<void> {
  const {alarms, updateNextTrigger, setRinging} = useAlarmStore.getState();
  const alarm = alarms.find(a => a.id === alarmId);

  if (!alarm) {
    console.log('[AlarmAction] Alarm not found:', alarmId);
    return;
  }

  // Cancel the current notification
  await cancelAlarmNotification(alarmId);

  // Clear ringing state
  setRinging(alarmId, false);

  // Update next trigger time
  updateNextTrigger(alarmId);

  // Schedule next alarm
  const updatedAlarms = useAlarmStore.getState().alarms;
  const updatedAlarm = updatedAlarms.find(a => a.id === alarmId);
  if (updatedAlarm && updatedAlarm.isEnabled) {
    await scheduleAlarm(updatedAlarm);
    console.log('[AlarmAction] Next alarm scheduled:', updatedAlarm.nextTriggerDate);
  }
}

/**
 * Handle alarm snooze action
 * Schedules a temporary alarm for SNOOZE_MINUTES later
 */
export async function handleAlarmSnooze(alarmId: string): Promise<void> {
  const {alarms, setSnooze, setRinging} = useAlarmStore.getState();
  const alarm = alarms.find(a => a.id === alarmId);

  if (!alarm) {
    console.log('[AlarmAction] Alarm not found for snooze:', alarmId);
    return;
  }

  // Cancel the current notification
  await cancelAlarmNotification(alarmId);

  // Clear ringing state
  setRinging(alarmId, false);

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

  console.log('[AlarmAction] Snooze scheduled for:', snoozeTime.toISOString());
}
