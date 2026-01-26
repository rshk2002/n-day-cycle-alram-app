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
}

export interface AlarmFormData {
  time: {
    hour: number;
    minute: number;
  };
  cycleDays: number;
  label?: string;
}
