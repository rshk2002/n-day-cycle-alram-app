import {useState, useEffect, useCallback} from 'react';
import {Platform, Linking} from 'react-native';
import notifee from '@notifee/react-native';
import {checkPermissions, requestPermissions} from '../services/notificationService';

interface PermissionState {
  hasNotificationPermission: boolean;
  hasExactAlarmPermission: boolean;
  isLoading: boolean;
}

export function usePermissions() {
  const [state, setState] = useState<PermissionState>({
    hasNotificationPermission: false,
    hasExactAlarmPermission: true, // Assume true for iOS
    isLoading: true,
  });

  const checkAllPermissions = useCallback(async () => {
    setState(prev => ({...prev, isLoading: true}));

    const hasNotification = await checkPermissions();

    let hasExactAlarm = true;
    if (Platform.OS === 'android') {
      const powerManagerInfo = await notifee.getPowerManagerInfo();
      hasExactAlarm = !powerManagerInfo.activity; // If no activity, permissions are OK
    }

    setState({
      hasNotificationPermission: hasNotification,
      hasExactAlarmPermission: hasExactAlarm,
      isLoading: false,
    });
  }, []);

  const requestNotificationPermission = useCallback(async () => {
    const granted = await requestPermissions();
    setState(prev => ({...prev, hasNotificationPermission: granted}));
    return granted;
  }, []);

  const openSettings = useCallback(async () => {
    if (Platform.OS === 'ios') {
      await Linking.openURL('app-settings:');
    } else {
      await notifee.openNotificationSettings();
    }
  }, []);

  const openBatterySettings = useCallback(async () => {
    if (Platform.OS === 'android') {
      await notifee.openBatteryOptimizationSettings();
    }
  }, []);

  useEffect(() => {
    checkAllPermissions();
  }, [checkAllPermissions]);

  return {
    ...state,
    checkAllPermissions,
    requestNotificationPermission,
    openSettings,
    openBatterySettings,
  };
}
