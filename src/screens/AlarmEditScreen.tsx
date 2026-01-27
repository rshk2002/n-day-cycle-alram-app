import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  SafeAreaView,
  Alert,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAlarmStore} from '../stores/alarmStore';
import {Button} from '../components/Button';
import {
  scheduleAlarmNotification,
  cancelAlarmNotification,
} from '../services/notificationService';
import {calculateNextTriggerDate} from '../utils/dateUtils';
import {getCycleUnitLabel} from '../config/devConfig';
import {RootStackParamList} from '../App';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'AlarmEdit'>;
type AlarmEditRouteProp = RouteProp<RootStackParamList, 'AlarmEdit'>;

export function AlarmEditScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<AlarmEditRouteProp>();
  const {alarmId} = route.params || {};

  const {alarms, addAlarm, updateAlarm, deleteAlarm} = useAlarmStore();
  const existingAlarm = alarmId ? alarms.find(a => a.id === alarmId) : null;

  const [time, setTime] = useState(() => {
    if (existingAlarm) {
      const date = new Date();
      date.setHours(existingAlarm.time.hour, existingAlarm.time.minute, 0, 0);
      return date;
    }
    return new Date();
  });

  const [cycleDays, setCycleDays] = useState(
    existingAlarm?.cycleDays.toString() || '1',
  );
  const [label, setLabel] = useState(existingAlarm?.label || '');
  const [showPicker, setShowPicker] = useState(Platform.OS === 'ios');

  const isEditing = !!existingAlarm;

  const handleSave = async () => {
    const cycleNumber = parseInt(cycleDays, 10);
    if (isNaN(cycleNumber) || cycleNumber < 1) {
      Alert.alert('오류', '주기는 1일 이상이어야 합니다');
      return;
    }

    const alarmData = {
      time: {
        hour: time.getHours(),
        minute: time.getMinutes(),
      },
      cycleDays: cycleNumber,
      label: label.trim() || undefined,
    };

    if (isEditing && alarmId) {
      await cancelAlarmNotification(alarmId);
      updateAlarm(alarmId, alarmData);
      // Calculate the new nextTriggerDate for the updated time
      const nextTriggerDate = calculateNextTriggerDate(
        alarmData.time.hour,
        alarmData.time.minute,
        alarmData.cycleDays,
      );
      const updatedAlarm = {
        ...existingAlarm!,
        ...alarmData,
        isEnabled: true,
        nextTriggerDate: nextTriggerDate.toISOString(),
      };
      await scheduleAlarmNotification(updatedAlarm);
    } else {
      const newAlarm = addAlarm(alarmData);
      await scheduleAlarmNotification(newAlarm);
    }

    navigation.goBack();
  };

  const handleDelete = () => {
    if (!alarmId) return;

    Alert.alert('알람 삭제', '이 알람을 삭제하시겠습니까?', [
      {text: '취소', style: 'cancel'},
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          await cancelAlarmNotification(alarmId);
          deleteAlarm(alarmId);
          navigation.goBack();
        },
      },
    ]);
  };

  const handleTimeChange = (_: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowPicker(false);
    }
    if (selectedDate) {
      setTime(selectedDate);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>
            {isEditing ? '알람 수정' : '새 알람'}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>시간</Text>
          {Platform.OS === 'android' && !showPicker && (
            <Button
              title={time.toLocaleTimeString('ko-KR', {
                hour: '2-digit',
                minute: '2-digit',
              })}
              variant="secondary"
              onPress={() => setShowPicker(true)}
            />
          )}
          {showPicker && (
            <DateTimePicker
              value={time}
              mode="time"
              is24Hour={false}
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleTimeChange}
              style={styles.timePicker}
            />
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>반복 주기</Text>
          <View style={styles.cycleInputContainer}>
            <TextInput
              style={styles.cycleInput}
              value={cycleDays}
              onChangeText={setCycleDays}
              keyboardType="number-pad"
              placeholder="1"
              maxLength={3}
            />
            <Text style={styles.cycleUnit}>{getCycleUnitLabel()}마다</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>라벨 (선택)</Text>
          <TextInput
            style={styles.labelInput}
            value={label}
            onChangeText={setLabel}
            placeholder="알람 이름을 입력하세요"
            maxLength={30}
          />
        </View>

        <View style={styles.buttonContainer}>
          <Button title="저장" onPress={handleSave} />
          <View style={styles.buttonSpacer} />
          <Button
            title="취소"
            variant="secondary"
            onPress={() => navigation.goBack()}
          />
          {isEditing && (
            <>
              <View style={styles.buttonSpacer} />
              <Button title="삭제" variant="danger" onPress={handleDelete} />
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#212121',
  },
  section: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 20,
    borderRadius: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#757575',
    marginBottom: 12,
  },
  timePicker: {
    height: 200,
  },
  cycleInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cycleInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 24,
    fontWeight: '600',
    color: '#212121',
    width: 80,
    textAlign: 'center',
  },
  cycleUnit: {
    fontSize: 18,
    color: '#424242',
    marginLeft: 12,
  },
  labelInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#212121',
  },
  buttonContainer: {
    padding: 20,
    marginTop: 20,
  },
  buttonSpacer: {
    height: 12,
  },
});
