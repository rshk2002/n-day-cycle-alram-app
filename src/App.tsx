import React, {useEffect, useState, useRef} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {
  createNativeStackNavigator,
  NativeStackNavigationProp,
} from '@react-navigation/native-stack';
import notifee, {EventType} from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {HomeScreen} from './screens/HomeScreen';
import {AlarmEditScreen} from './screens/AlarmEditScreen';
import {AlarmRingScreen} from './screens/AlarmRingScreen';
import {PermissionScreen} from './screens/PermissionScreen';
import {useAlarmStore} from './stores/alarmStore';
import {storage, StorageKeys} from './utils/storage';
import {checkPermissions} from './services/notificationService';

export type RootStackParamList = {
  Home: undefined;
  AlarmEdit: {alarmId?: string};
  AlarmRing: {alarmId: string};
};

const Stack = createNativeStackNavigator<RootStackParamList>();

// Store pending alarm ID for navigation
let pendingAlarmId: string | null = null;

// Handle background events
notifee.onBackgroundEvent(async ({type, detail}) => {
  if (type === EventType.DELIVERED) {
    const {notification} = detail;
    if (notification?.id) {
      // Store the alarm ID to navigate to AlarmRingScreen when app opens
      pendingAlarmId = notification.id;
    }
  }
  if (type === EventType.PRESS) {
    const {notification} = detail;
    if (notification?.id) {
      pendingAlarmId = notification.id;
    }
  }
});

function App(): React.JSX.Element {
  const [showPermission, setShowPermission] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [initialAlarmId, setInitialAlarmId] = useState<string | null>(null);
  const navigationRef = useRef<any>(null);
  const {loadAlarms, updateNextTrigger} = useAlarmStore();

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
        setInitialAlarmId(pendingAlarmId);
        pendingAlarmId = null;
      }

      // Check initial notification (app opened from notification)
      const initialNotification = await notifee.getInitialNotification();
      if (initialNotification?.notification?.id) {
        setInitialAlarmId(initialNotification.notification.id);
      }

      setIsReady(true);
    };

    initialize();

    // Handle foreground events
    const unsubscribe = notifee.onForegroundEvent(({type, detail}) => {
      if (type === EventType.DELIVERED) {
        const {notification} = detail;
        if (notification?.id) {
          // Navigate to AlarmRingScreen when alarm fires in foreground
          if (navigationRef.current) {
            navigationRef.current.navigate('AlarmRing', {alarmId: notification.id});
          }
        }
      }
      if (type === EventType.PRESS) {
        const {notification} = detail;
        if (notification?.id) {
          if (navigationRef.current) {
            navigationRef.current.navigate('AlarmRing', {alarmId: notification.id});
          }
        }
      }
    });

    return () => unsubscribe();
  }, [loadAlarms, updateNextTrigger]);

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

  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={() => {
        // Navigate to alarm screen if app was opened from notification
        if (initialAlarmId && navigationRef.current) {
          navigationRef.current.navigate('AlarmRing', {alarmId: initialAlarmId});
          setInitialAlarmId(null);
        }
      }}>
      <Stack.Navigator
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
