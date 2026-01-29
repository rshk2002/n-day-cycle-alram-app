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
import {getCycleUnitLabel, DEV_MODE} from '../config/devConfig';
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
  const [startDate, setStartDate] = useState<Date | null>(() => {
    if (existingAlarm?.startDate) {
      return new Date(existingAlarm.startDate);
    }
    return null;
  });
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  // Android에서 DEV_MODE일 때 날짜 선택 후 시간 선택을 위한 상태
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);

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
      startDate: startDate ? startDate.toISOString() : undefined,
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
        new Date(),
        startDate || undefined,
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

  const handleStartDateChange = (_: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowStartDatePicker(false);
      // Android + DEV_MODE: 날짜 선택 후 시간 picker 표시
      if (selectedDate && DEV_MODE) {
        setStartDate(selectedDate);
        setTimeout(() => setShowStartTimePicker(true), 100);
        return;
      }
    }
    if (selectedDate) {
      setStartDate(selectedDate);
    }
  };

  const handleStartTimeChange = (_: any, selectedTime?: Date) => {
    setShowStartTimePicker(false);
    if (selectedTime && startDate) {
      const combined = new Date(startDate);
      combined.setHours(selectedTime.getHours(), selectedTime.getMinutes(), 0, 0);
      setStartDate(combined);
    }
  };

  const clearStartDate = () => {
    setStartDate(null);
    setShowStartDatePicker(false);
  };

  const formatStartDate = (date: Date): string => {
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
    const weekday = weekdays[date.getDay()];

    // 빠른 주기 모드(DEV_MODE)일 때만 시간 표시
    if (DEV_MODE) {
      const hour = date.getHours();
      const minute = date.getMinutes().toString().padStart(2, '0');
      const period = hour >= 12 ? '오후' : '오전';
      const displayHour = hour % 12 || 12;
      return `${date.getFullYear()}년 ${month}월 ${day}일 (${weekday}) ${period} ${displayHour}:${minute}`;
    }

    return `${date.getFullYear()}년 ${month}월 ${day}일 (${weekday})`;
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
              display={Platform.OS === 'ios' ? 'spinner' : 'spinner'}
              onChange={handleTimeChange}
              style={styles.timePicker}
              themeVariant="light"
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
          <Text style={styles.sectionTitle}>시작 날짜 (선택)</Text>
          <Text style={styles.sectionDescription}>
            주기의 기준이 되는 날짜입니다. 설정하지 않으면 오늘부터 시작합니다.
          </Text>
          {startDate ? (
            <View style={styles.startDateContainer}>
              <Text style={styles.startDateText}>
                {formatStartDate(startDate)}
              </Text>
              <View style={styles.startDateButtons}>
                <Button
                  title="변경"
                  variant="secondary"
                  onPress={() => setShowStartDatePicker(true)}
                  style={styles.startDateButton}
                />
                <Button
                  title="초기화"
                  variant="secondary"
                  onPress={clearStartDate}
                  style={styles.startDateButton}
                />
              </View>
            </View>
          ) : (
            <Button
              title="시작 날짜 설정"
              variant="secondary"
              onPress={() => {
                setStartDate(new Date());
                setShowStartDatePicker(true);
              }}
            />
          )}
          {showStartDatePicker && (
            <DateTimePicker
              value={startDate || new Date()}
              mode={Platform.OS === 'ios' && DEV_MODE ? 'datetime' : 'date'}
              display="spinner"
              onChange={handleStartDateChange}
              style={styles.dateTimePicker}
              themeVariant="light"
            />
          )}
          {/* Android DEV_MODE: 날짜 선택 후 시간 선택 */}
          {showStartTimePicker && Platform.OS === 'android' && (
            <DateTimePicker
              value={startDate || new Date()}
              mode="time"
              display="spinner"
              onChange={handleStartTimeChange}
              themeVariant="light"
            />
          )}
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
    marginBottom: 4,
  },
  sectionDescription: {
    fontSize: 13,
    color: '#9e9e9e',
    marginBottom: 12,
  },
  timePicker: {
    height: 200,
  },
  datePicker: {
    height: 200,
    marginTop: 12,
  },
  dateTimePicker: {
    height: 200,
    marginTop: 12,
  },
  startDateContainer: {
    flexDirection: 'column',
  },
  startDateText: {
    fontSize: 18,
    color: '#212121',
    fontWeight: '500',
    marginBottom: 12,
  },
  startDateButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  startDateButton: {
    flex: 1,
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
