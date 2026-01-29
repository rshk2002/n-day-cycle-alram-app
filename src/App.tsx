import React, {useEffect, useState, useRef} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {AppState, AppStateStatus} from 'react-native';
import notifee, {EventType, EventDetail} from '@notifee/react-native';
import {HomeScreen} from './screens/HomeScreen';
import {AlarmEditScreen} from './screens/AlarmEditScreen';
import {AlarmRingScreen} from './screens/AlarmRingScreen';
import {PermissionScreen} from './screens/PermissionScreen';
import {useAlarmStore} from './stores/alarmStore';
import {storage, StorageKeys} from './utils/storage';
import {
  checkPermissions,
  ALARM_ACTION_DISMISS,
  ALARM_ACTION_SNOOZE,
} from './services/notificationService';
import {
  handleAlarmDismiss,
  handleAlarmSnooze,
  handleAlarmDelivered,
} from './services/alarmActionService';

export type RootStackParamList = {
  Home: undefined;
  AlarmEdit: {alarmId?: string};
  AlarmRing: {alarmId: string};
};

const Stack = createNativeStackNavigator<RootStackParamList>();

// Store pending alarm ID for navigation
let pendingAlarmId: string | null = null;

// Helper to extract alarm ID from event
function getAlarmIdFromEvent(type: EventType, detail: EventDetail): string | null {
  const {notification, pressAction} = detail;

  // FULL_SCREEN_ACTION is triggered when fullScreenAction launches the app
  if (type === EventType.FULL_SCREEN_ACTION && notification?.id) {
    console.log('[Event] FULL_SCREEN_ACTION:', notification.id);
    return notification.id;
  }

  if (type === EventType.DELIVERED && notification?.id) {
    console.log('[Event] DELIVERED:', notification.id);
    return notification.id;
  }

  if (type === EventType.PRESS && notification?.id) {
    console.log('[Event] PRESS:', notification.id);
    return notification.id;
  }

  return null;
}

// Handle background events
notifee.onBackgroundEvent(async ({type, detail}) => {
  const {notification, pressAction} = detail;

  const alarmId = getAlarmIdFromEvent(type, detail);
  if (alarmId) {
    await handleAlarmDelivered(alarmId);
    pendingAlarmId = alarmId;
  }

  // Handle iOS notification action buttons (dismiss/snooze) in background
  if (type === EventType.ACTION_PRESS && notification?.id && pressAction?.id) {
    console.log('[Background] Action pressed:', pressAction.id);

    if (pressAction.id === ALARM_ACTION_DISMISS) {
      await handleAlarmDismiss(notification.id);
    } else if (pressAction.id === ALARM_ACTION_SNOOZE) {
      await handleAlarmSnooze(notification.id);
    }
  }
});

function App(): React.JSX.Element {
  const [showPermission, setShowPermission] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [initialAlarmId, setInitialAlarmId] = useState<string | null>(null);
  const navigationRef = useRef<any>(null);
  const {loadAlarms, getRingingAlarmId} = useAlarmStore();

  useEffect(() => {
    const initialize = async () => {
      const hasPermission = await checkPermissions();
      const hasRequestedBefore = await storage.getBoolean(StorageKeys.PERMISSION_REQUESTED);

      if (!hasPermission && !hasRequestedBefore) {
        setShowPermission(true);
      }

      await loadAlarms();

      // Check if there's a pending alarm from background event
      if (pendingAlarmId) {
        console.log('[Init] Found pendingAlarmId:', pendingAlarmId);
        setInitialAlarmId(pendingAlarmId);
        pendingAlarmId = null;
      } else {
        // Check initial notification (app opened from notification)
        const initialNotification = await notifee.getInitialNotification();
        if (initialNotification?.notification?.id) {
          console.log('[Init] Found initialNotification:', initialNotification.notification.id);
          setInitialAlarmId(initialNotification.notification.id);
        } else {
          // Check if any alarm is in "ringing" state (persisted)
          const ringingId = useAlarmStore.getState().alarms.find(a => a.isRinging)?.id;
          if (ringingId) {
            console.log('[Init] Found ringing alarm:', ringingId);
            setInitialAlarmId(ringingId);
          }
        }
      }

      setIsReady(true);
    };

    initialize();

    // Handle foreground events
    const unsubscribe = notifee.onForegroundEvent(async ({type, detail}) => {
      const {notification, pressAction} = detail;

      const alarmId = getAlarmIdFromEvent(type, detail);
      if (alarmId && navigationRef.current) {
        navigationRef.current.navigate('AlarmRing', {alarmId});
      }

      // Handle iOS notification action buttons (dismiss/snooze) in foreground
      if (type === EventType.ACTION_PRESS && notification?.id && pressAction?.id) {
        console.log('[Foreground] Action pressed:', pressAction.id);

        if (pressAction.id === ALARM_ACTION_DISMISS) {
          await handleAlarmDismiss(notification.id);
        } else if (pressAction.id === ALARM_ACTION_SNOOZE) {
          await handleAlarmSnooze(notification.id);
        }
      }
    });

    return () => unsubscribe();
  }, [loadAlarms]);

  // Handle app coming back to foreground - check for pending/ringing alarms
  useEffect(() => {
    const handleAppStateChange = async (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active' && navigationRef.current) {
        // First check pendingAlarmId (set by background event)
        if (pendingAlarmId) {
          console.log('[AppState] Navigating to pending alarm:', pendingAlarmId);
          navigationRef.current.navigate('AlarmRing', {alarmId: pendingAlarmId});
          pendingAlarmId = null;
          return;
        }

        // Then check if any alarm is in "ringing" state (persisted)
        const ringingAlarmId = getRingingAlarmId();
        if (ringingAlarmId) {
          console.log('[AppState] Found ringing alarm:', ringingAlarmId);
          navigationRef.current.navigate('AlarmRing', {alarmId: ringingAlarmId});
        }
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription.remove();
  }, [getRingingAlarmId]);

  const handlePermissionComplete = async () => {
    await storage.set(StorageKeys.PERMISSION_REQUESTED, true);
    setShowPermission(false);
  };

  if (!isReady) {
    return <></>;
  }

  if (showPermission) {
    return <PermissionScreen onComplete={handlePermissionComplete} />;
  }

  // If there's an initial alarm, start directly on AlarmRing screen
  const initialRouteName = initialAlarmId ? 'AlarmRing' : 'Home';
  const initialParams = initialAlarmId ? {alarmId: initialAlarmId} : undefined;

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator
        initialRouteName={initialRouteName}
        screenOptions={{
          headerShown: false,
        }}>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen
          name="AlarmEdit"
          component={AlarmEditScreen}
          options={{
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="AlarmRing"
          component={AlarmRingScreen}
          initialParams={initialParams}
          options={{
            presentation: 'fullScreenModal',
            gestureEnabled: false,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default App;
