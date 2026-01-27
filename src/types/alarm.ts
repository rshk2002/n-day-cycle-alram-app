export interface Alarm {
  id: string;
  time: {
    hour: number;
    minute: number;
  };
  cycleDays: number;
  nextTriggerDate: string; // ISO string for serialization
  isEnabled: boolean;
  label?: string;
  createdAt: string;
  snoozeUntil?: string; // ISO string - if set, alarm is snoozed until this time
}

export interface AlarmFormData {
  time: {
    hour: number;
    minute: number;
  };
  cycleDays: number;
  label?: string;
}
