import React, {useEffect, useCallback, useState, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAlarmStore} from '../stores/alarmStore';
import {AlarmCard} from '../components/AlarmCard';
import {
  scheduleAlarmNotification,
  cancelAlarmNotification,
  createNotificationChannel,
} from '../services/notificationService';
import {RootStackParamList} from '../App';
import {Alarm} from '../types/alarm';
import {formatTimeUntil} from '../utils/dateUtils';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

export function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const {alarms, isLoading, loadAlarms, toggleAlarm} = useAlarmStore();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    createNotificationChannel();
    loadAlarms();
  }, [loadAlarms]);

  useFocusEffect(
    useCallback(() => {
      loadAlarms();
    }, [loadAlarms]),
  );

  // 남은 시간 표시를 위한 1초 간격 업데이트
  useEffect(() => {
    const interval = setInterval(() => {
      setTick(t => t + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // 가장 가까운 활성화된 알람 찾기
  const nextAlarm = useMemo(() => {
    const enabledAlarms = alarms.filter(a => a.isEnabled);
    if (enabledAlarms.length === 0) {
      return null;
    }

    return enabledAlarms.reduce((closest, alarm) => {
      const alarmTime = new Date(alarm.snoozeUntil || alarm.nextTriggerDate);
      const closestTime = new Date(
        closest.snoozeUntil || closest.nextTriggerDate,
      );
      return alarmTime < closestTime ? alarm : closest;
    });
  }, [alarms]);

  const nextAlarmTimeText = useMemo(() => {
    if (!nextAlarm) {
      return null;
    }
    const targetDate = new Date(
      nextAlarm.snoozeUntil || nextAlarm.nextTriggerDate,
    );
    const timeUntil = formatTimeUntil(targetDate);
    // "N분 후" → "N분 후 울림"
    return timeUntil.replace(/ 후$/, ' 후 울림').replace(/^곧 울림$/, '곧 울림');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextAlarm, tick]);

  const handleToggleAlarm = async (alarm: Alarm) => {
    if (alarm.isEnabled) {
      // Currently enabled, will be disabled
      toggleAlarm(alarm.id);
      await cancelAlarmNotification(alarm.id);
    } else {
      // Currently disabled, will be enabled
      // toggleAlarm 호출 후 스토어에서 업데이트된 알람을 가져와야 함
      toggleAlarm(alarm.id);
      // 스토어에서 최신 상태 가져오기
      const updatedAlarms = useAlarmStore.getState().alarms;
      const updatedAlarm = updatedAlarms.find(a => a.id === alarm.id);
      if (updatedAlarm) {
        await scheduleAlarmNotification(updatedAlarm);
      }
    }
  };

  const handleAlarmPress = (alarm: Alarm) => {
    navigation.navigate('AlarmEdit', {alarmId: alarm.id});
  };

  const handleAddAlarm = () => {
    navigation.navigate('AlarmEdit', {});
  };

  const handlePreviewAlarm = (alarm: Alarm) => {
    navigation.navigate('AlarmRing', {alarmId: alarm.id});
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>알람</Text>
        {nextAlarmTimeText && (
          <Text style={styles.nextAlarmText}>{nextAlarmTimeText}</Text>
        )}
      </View>

      {alarms.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>등록된 알람이 없습니다</Text>
          <Text style={styles.emptySubtext}>
            + 버튼을 눌러 새 알람을 추가하세요
          </Text>
        </View>
      ) : (
        <FlatList
          data={alarms}
          keyExtractor={item => item.id}
          renderItem={({item}) => (
            <AlarmCard
              alarm={item}
              onPress={() => handleAlarmPress(item)}
              onToggle={() => handleToggleAlarm(item)}
              onPreview={() => handlePreviewAlarm(item)}
            />
          )}
          contentContainerStyle={styles.listContent}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={handleAddAlarm}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#212121',
  },
  nextAlarmText: {
    fontSize: 16,
    color: '#757575',
    marginTop: 12,
    marginLeft: 4,
  },
  listContent: {
    paddingBottom: 100,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#757575',
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9e9e9e',
    textAlign: 'center',
    marginTop: 8,
  },
  fab: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  fabText: {
    fontSize: 32,
    color: '#ffffff',
    fontWeight: '300',
    marginTop: -2,
  },
});
