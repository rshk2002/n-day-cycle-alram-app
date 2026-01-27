import React, {useState, useEffect} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Switch} from 'react-native';
import {Alarm} from '../types/alarm';
import {formatTime, formatDate, formatTimeUntil, getTimeUntil} from '../utils/dateUtils';
import {getCycleUnitLabel} from '../config/devConfig';

interface AlarmCardProps {
  alarm: Alarm;
  onPress: () => void;
  onToggle: () => void;
  onPreview: () => void;
}

export function AlarmCard({alarm, onPress, onToggle, onPreview}: AlarmCardProps) {
  const timeString = formatTime(alarm.time.hour, alarm.time.minute);
  const nextDate = new Date(alarm.nextTriggerDate);
  const dateString = formatDate(nextDate);

  // 스누즈 상태 확인
  const isSnoozing = alarm.snoozeUntil && new Date(alarm.snoozeUntil) > new Date();
  const snoozeDate = alarm.snoozeUntil ? new Date(alarm.snoozeUntil) : null;

  const [timeUntilText, setTimeUntilText] = useState(
    isSnoozing && snoozeDate
      ? formatTimeUntil(snoozeDate)
      : formatTimeUntil(nextDate),
  );

  useEffect(() => {
    const updateTimeUntil = () => {
      const now = new Date();
      const currentSnoozeDate = alarm.snoozeUntil
        ? new Date(alarm.snoozeUntil)
        : null;
      const currentlySnoozing =
        currentSnoozeDate && currentSnoozeDate > now;

      if (currentlySnoozing && currentSnoozeDate) {
        setTimeUntilText(formatTimeUntil(currentSnoozeDate));
      } else {
        const newNextDate = new Date(alarm.nextTriggerDate);
        setTimeUntilText(formatTimeUntil(newNextDate));
      }
    };

    // nextTriggerDate가 변경되면 즉시 업데이트
    updateTimeUntil();

    if (!alarm.isEnabled) {
      return;
    }

    // 최신 nextTriggerDate 기준으로 인터벌 계산
    const currentNextDate = new Date(alarm.nextTriggerDate);
    const currentSnoozeDate = alarm.snoozeUntil ? new Date(alarm.snoozeUntil) : null;
    const currentlySnoozing = currentSnoozeDate && currentSnoozeDate > new Date();
    const targetDate = currentlySnoozing && currentSnoozeDate ? currentSnoozeDate : currentNextDate;
    const {totalSeconds} = getTimeUntil(targetDate);

    // 2분 미만이면 1초마다, 그 이상이면 1분마다 업데이트
    const interval = totalSeconds < 120 || currentlySnoozing ? 1000 : 60000;

    const timer = setInterval(updateTimeUntil, interval);

    return () => clearInterval(timer);
  }, [alarm.nextTriggerDate, alarm.isEnabled, alarm.snoozeUntil]);

  return (
    <TouchableOpacity
      style={[styles.container, !alarm.isEnabled && styles.disabled]}
      onPress={onPress}
      activeOpacity={0.7}>
      <View style={styles.leftContent}>
        <Text style={[styles.time, !alarm.isEnabled && styles.disabledText]}>
          {timeString}
        </Text>
        {alarm.label && (
          <Text style={[styles.label, !alarm.isEnabled && styles.disabledText]}>
            {alarm.label}
          </Text>
        )}
        <View style={styles.infoRow}>
          <Text style={[styles.cycle, !alarm.isEnabled && styles.disabledText]}>
            {alarm.cycleDays}{getCycleUnitLabel()} 주기
          </Text>
          <Text style={styles.dot}>•</Text>
          <Text style={[styles.nextDate, !alarm.isEnabled && styles.disabledText]}>
            {alarm.isEnabled ? dateString : '비활성화됨'}
          </Text>
        </View>
        {alarm.isEnabled && (
          <View style={styles.timeUntilContainer}>
            {isSnoozing && (
              <Text style={styles.snoozeLabel}>스누즈 중 - </Text>
            )}
            <Text style={[styles.timeUntil, isSnoozing && styles.snoozeTimeUntil]}>
              {timeUntilText}
            </Text>
          </View>
        )}
        <TouchableOpacity
          style={styles.previewButton}
          onPress={onPreview}
          activeOpacity={0.7}>
          <Text style={styles.previewButtonText}>미리보기</Text>
        </TouchableOpacity>
      </View>
      <Switch
        value={alarm.isEnabled}
        onValueChange={onToggle}
        trackColor={{false: '#e0e0e0', true: '#81b0ff'}}
        thumbColor={alarm.isEnabled ? '#2196F3' : '#f4f3f4'}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  disabled: {
    backgroundColor: '#f5f5f5',
  },
  leftContent: {
    flex: 1,
  },
  time: {
    fontSize: 32,
    fontWeight: '600',
    color: '#212121',
  },
  label: {
    fontSize: 16,
    color: '#424242',
    marginTop: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  cycle: {
    fontSize: 14,
    color: '#757575',
  },
  dot: {
    fontSize: 14,
    color: '#bdbdbd',
    marginHorizontal: 8,
  },
  nextDate: {
    fontSize: 14,
    color: '#757575',
  },
  timeUntilContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  timeUntil: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '500',
  },
  snoozeLabel: {
    fontSize: 14,
    color: '#FF9800',
    fontWeight: '500',
  },
  snoozeTimeUntil: {
    color: '#FF9800',
  },
  disabledText: {
    color: '#9e9e9e',
  },
  previewButton: {
    marginTop: 10,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#e3f2fd',
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  previewButtonText: {
    fontSize: 13,
    color: '#1976D2',
    fontWeight: '500',
  },
});
