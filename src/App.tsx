import React, {useEffect, useState} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import notifee, {EventType} from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {HomeScreen} from './screens/HomeScreen';
import {AlarmEditScreen} from './screens/AlarmEditScreen';
import {PermissionScreen} from './screens/PermissionScreen';
import {useAlarmStore} from './stores/alarmStore';
import {storage, StorageKeys} from './utils/storage';
import {checkPermissions} from './services/notificationService';

export type RootStackParamList = {
  Home: undefined;
  AlarmEdit: {alarmId?: string};
};

const Stack = createNativeStackNavigator<RootStackParamList>();

// Handle background events
notifee.onBackgroundEvent(async ({type, detail}) => {
  if (type === EventType.PRESS || type === EventType.DELIVERED) {
    const {notification} = detail;
    if (notification?.id) {
      // Update next trigger for the alarm
      const alarmsJson = await AsyncStorage.getItem(StorageKeys.ALARMS);
      if (alarmsJson) {
        const alarms = JSON.parse(alarmsJson);
        const updatedAlarms = alarms.map((alarm: any) => {
          if (alarm.id === notification.id) {
            const currentDate = new Date(alarm.nextTriggerDate);
            currentDate.setDate(currentDate.getDate() + alarm.cycleDays);
            return {...alarm, nextTriggerDate: currentDate.toISOString()};
          }
          return alarm;
        });
        await AsyncStorage.setItem(StorageKeys.ALARMS, JSON.stringify(updatedAlarms));
      }
    }
  }
});

function App(): React.JSX.Element {
  const [showPermission, setShowPermission] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const {loadAlarms, updateNextTrigger} = useAlarmStore();

  useEffect(() => {
    const initialize = async () => {
      const hasPermission = await checkPermissions();
      const hasRequestedBefore = await storage.getBoolean(StorageKeys.PERMISSION_REQUESTED);

      if (!hasPermission && !hasRequestedBefore) {
        setShowPermission(true);
      }

      await loadAlarms();
      setIsReady(true);
    };

    initialize();

    // Handle foreground events
    const unsubscribe = notifee.onForegroundEvent(({type, detail}) => {
      if (type === EventType.DELIVERED) {
        const {notification} = detail;
        if (notification?.id) {
          updateNextTrigger(notification.id);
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
    <NavigationContainer>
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
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default App;
