import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Switch} from 'react-native';
import {Alarm} from '../types/alarm';
import {formatTime, formatDate, getDaysUntil} from '../utils/dateUtils';

interface AlarmCardProps {
  alarm: Alarm;
  onPress: () => void;
  onToggle: () => void;
}

export function AlarmCard({alarm, onPress, onToggle}: AlarmCardProps) {
  const timeString = formatTime(alarm.time.hour, alarm.time.minute);
  const nextDate = new Date(alarm.nextTriggerDate);
  const dateString = formatDate(nextDate);
  const daysUntil = getDaysUntil(nextDate);

  const getDaysUntilText = () => {
    if (!alarm.isEnabled) return '비활성화됨';
    if (daysUntil === 0) return '오늘';
    if (daysUntil === 1) return '내일';
    return `${daysUntil}일 후`;
  };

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
            {alarm.cycleDays}일 주기
          </Text>
          <Text style={styles.dot}>•</Text>
          <Text style={[styles.nextDate, !alarm.isEnabled && styles.disabledText]}>
            {alarm.isEnabled ? dateString : '비활성화됨'}
          </Text>
        </View>
        <Text style={[styles.daysUntil, !alarm.isEnabled && styles.disabledText]}>
          {getDaysUntilText()}
        </Text>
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
  daysUntil: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '500',
    marginTop: 4,
  },
  disabledText: {
    color: '#9e9e9e',
  },
});
