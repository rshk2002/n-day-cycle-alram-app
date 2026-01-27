import {create} from 'zustand';
import {v4 as uuidv4} from 'uuid';
import {Alarm, AlarmFormData} from '../types/alarm';
import {storage, StorageKeys} from '../utils/storage';
import {calculateNextTriggerDate, calculateNextCycleDate} from '../utils/dateUtils';

interface AlarmState {
  alarms: Alarm[];
  isLoading: boolean;
  loadAlarms: () => Promise<void>;
  addAlarm: (data: AlarmFormData) => Alarm;
  updateAlarm: (id: string, data: AlarmFormData) => void;
  deleteAlarm: (id: string) => void;
  toggleAlarm: (id: string) => void;
  updateNextTrigger: (id: string) => void;
  setSnooze: (id: string, minutes: number) => void;
  clearSnooze: (id: string) => void;
}

const persistAlarms = async (alarms: Alarm[]) => {
  await storage.set(StorageKeys.ALARMS, JSON.stringify(alarms));
};

const loadAlarmsFromStorage = async (): Promise<Alarm[]> => {
  const data = await storage.getString(StorageKeys.ALARMS);
  if (data) {
    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  }
  return [];
};

export const useAlarmStore = create<AlarmState>((set, get) => ({
  alarms: [],
  isLoading: true,

  loadAlarms: async () => {
    const alarms = await loadAlarmsFromStorage();
    set({alarms, isLoading: false});
  },

  addAlarm: (data: AlarmFormData) => {
    const nextTriggerDate = calculateNextTriggerDate(
      data.time.hour,
      data.time.minute,
      data.cycleDays,
    );

    const newAlarm: Alarm = {
      id: uuidv4(),
      time: data.time,
      cycleDays: data.cycleDays,
      nextTriggerDate: nextTriggerDate.toISOString(),
      isEnabled: true,
      label: data.label,
      createdAt: new Date().toISOString(),
    };

    set(state => {
      const newAlarms = [...state.alarms, newAlarm];
      persistAlarms(newAlarms);
      return {alarms: newAlarms};
    });

    return newAlarm;
  },

  updateAlarm: (id: string, data: AlarmFormData) => {
    set(state => {
      const newAlarms = state.alarms.map(alarm => {
        if (alarm.id === id) {
          const nextTriggerDate = calculateNextTriggerDate(
            data.time.hour,
            data.time.minute,
            data.cycleDays,
          );
          return {
            ...alarm,
            time: data.time,
            cycleDays: data.cycleDays,
            label: data.label,
            nextTriggerDate: nextTriggerDate.toISOString(),
          };
        }
        return alarm;
      });
      persistAlarms(newAlarms);
      return {alarms: newAlarms};
    });
  },

  deleteAlarm: (id: string) => {
    set(state => {
      const newAlarms = state.alarms.filter(alarm => alarm.id !== id);
      persistAlarms(newAlarms);
      return {alarms: newAlarms};
    });
  },

  toggleAlarm: (id: string) => {
    set(state => {
      const newAlarms = state.alarms.map(alarm => {
        if (alarm.id === id) {
          const isEnabled = !alarm.isEnabled;
          let nextTriggerDate = alarm.nextTriggerDate;

          if (isEnabled) {
            nextTriggerDate = calculateNextTriggerDate(
              alarm.time.hour,
              alarm.time.minute,
              alarm.cycleDays,
            ).toISOString();
          }

          return {...alarm, isEnabled, nextTriggerDate};
        }
        return alarm;
      });
      persistAlarms(newAlarms);
      return {alarms: newAlarms};
    });
  },

  updateNextTrigger: (id: string) => {
    set(state => {
      const newAlarms = state.alarms.map(alarm => {
        if (alarm.id === id) {
          const currentDate = new Date(alarm.nextTriggerDate);
          const nextDate = calculateNextCycleDate(currentDate, alarm.cycleDays);
          return {...alarm, nextTriggerDate: nextDate.toISOString(), snoozeUntil: undefined};
        }
        return alarm;
      });
      persistAlarms(newAlarms);
      return {alarms: newAlarms};
    });
  },

  setSnooze: (id: string, minutes: number) => {
    set(state => {
      const snoozeTime = new Date();
      snoozeTime.setMinutes(snoozeTime.getMinutes() + minutes);

      const newAlarms = state.alarms.map(alarm => {
        if (alarm.id === id) {
          return {...alarm, snoozeUntil: snoozeTime.toISOString()};
        }
        return alarm;
      });
      persistAlarms(newAlarms);
      return {alarms: newAlarms};
    });
  },

  clearSnooze: (id: string) => {
    set(state => {
      const newAlarms = state.alarms.map(alarm => {
        if (alarm.id === id) {
          return {...alarm, snoozeUntil: undefined};
        }
        return alarm;
      });
      persistAlarms(newAlarms);
      return {alarms: newAlarms};
    });
  },
}));
