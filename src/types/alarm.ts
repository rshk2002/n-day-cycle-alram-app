export interface Alarm {
  id: string;
  time: {
    hour: number;
    minute: number;
  };
  cycleDays: number;
  startDate?: string; // ISO string - cycle start date (optional, defaults to today)
  nextTriggerDate: string; // ISO string for serialization
  isEnabled: boolean;
  label?: string;
  createdAt: string;
  snoozeUntil?: string; // ISO string - if set, alarm is snoozed until this time
  isRinging?: boolean; // true when alarm has fired and waiting for user action
}

export interface AlarmFormData {
  time: {
    hour: number;
    minute: number;
  };
  cycleDays: number;
  startDate?: string; // ISO string - cycle start date (optional)
  label?: string;
}
