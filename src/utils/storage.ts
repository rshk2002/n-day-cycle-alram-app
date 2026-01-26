import AsyncStorage from '@react-native-async-storage/async-storage';

export const StorageKeys = {
  ALARMS: 'alarms',
  PERMISSION_REQUESTED: 'permission_requested',
} as const;

export const storage = {
  getString: async (key: string): Promise<string | null> => {
    return await AsyncStorage.getItem(key);
  },

  set: async (key: string, value: string | boolean): Promise<void> => {
    const stringValue = typeof value === 'boolean' ? JSON.stringify(value) : value;
    await AsyncStorage.setItem(key, stringValue);
  },

  getBoolean: async (key: string): Promise<boolean> => {
    const value = await AsyncStorage.getItem(key);
    return value === 'true';
  },

  remove: async (key: string): Promise<void> => {
    await AsyncStorage.removeItem(key);
  },
};
