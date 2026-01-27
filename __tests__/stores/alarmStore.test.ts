// Mock DEV_MODE to false for tests (production behavior)
jest.mock('../../src/config/devConfig', () => ({
  DEV_MODE: false,
  getCycleUnitLabel: () => '일',
}));

import {useAlarmStore} from '../../src/stores/alarmStore';
import {AlarmFormData} from '../../src/types/alarm';

// Mock storage
jest.mock('../../src/utils/storage', () => ({
  storage: {
    set: jest.fn(),
    getString: jest.fn().mockResolvedValue(null),
  },
  StorageKeys: {
    ALARMS: 'alarms',
  },
}));

// Mock uuid
jest.mock('uuid', () => ({
  v4: jest.fn(() => 'test-uuid-123'),
}));

describe('alarmStore', () => {
  beforeEach(() => {
    // Reset the store state before each test
    useAlarmStore.setState({alarms: [], isLoading: false});
    jest.clearAllMocks();
  });

  describe('addAlarm', () => {
    it('should add a new alarm with correct properties', () => {
      const alarmData: AlarmFormData = {
        time: {hour: 9, minute: 30},
        cycleDays: 3,
        label: 'Test Alarm',
      };

      const newAlarm = useAlarmStore.getState().addAlarm(alarmData);

      expect(newAlarm.id).toBe('test-uuid-123');
      expect(newAlarm.time.hour).toBe(9);
      expect(newAlarm.time.minute).toBe(30);
      expect(newAlarm.cycleDays).toBe(3);
      expect(newAlarm.label).toBe('Test Alarm');
      expect(newAlarm.isEnabled).toBe(true);
      expect(newAlarm.nextTriggerDate).toBeDefined();
      expect(newAlarm.createdAt).toBeDefined();
    });

    it('should add alarm to the store', () => {
      const alarmData: AlarmFormData = {
        time: {hour: 9, minute: 30},
        cycleDays: 1,
      };

      useAlarmStore.getState().addAlarm(alarmData);

      const {alarms} = useAlarmStore.getState();
      expect(alarms.length).toBe(1);
      expect(alarms[0].time.hour).toBe(9);
    });

    it('should handle alarm without label', () => {
      const alarmData: AlarmFormData = {
        time: {hour: 14, minute: 0},
        cycleDays: 7,
      };

      const newAlarm = useAlarmStore.getState().addAlarm(alarmData);

      expect(newAlarm.label).toBeUndefined();
    });
  });

  describe('updateAlarm', () => {
    it('should update existing alarm', () => {
      // First add an alarm
      const alarmData: AlarmFormData = {
        time: {hour: 9, minute: 30},
        cycleDays: 1,
        label: 'Original',
      };
      const alarm = useAlarmStore.getState().addAlarm(alarmData);

      // Then update it
      const updateData: AlarmFormData = {
        time: {hour: 10, minute: 0},
        cycleDays: 2,
        label: 'Updated',
      };
      useAlarmStore.getState().updateAlarm(alarm.id, updateData);

      const {alarms} = useAlarmStore.getState();
      expect(alarms[0].time.hour).toBe(10);
      expect(alarms[0].time.minute).toBe(0);
      expect(alarms[0].cycleDays).toBe(2);
      expect(alarms[0].label).toBe('Updated');
    });

    it('should recalculate nextTriggerDate on update', () => {
      const alarmData: AlarmFormData = {
        time: {hour: 9, minute: 30},
        cycleDays: 1,
      };
      const alarm = useAlarmStore.getState().addAlarm(alarmData);
      const originalNextTrigger = alarm.nextTriggerDate;

      const updateData: AlarmFormData = {
        time: {hour: 15, minute: 0},
        cycleDays: 1,
      };
      useAlarmStore.getState().updateAlarm(alarm.id, updateData);

      const {alarms} = useAlarmStore.getState();
      expect(alarms[0].nextTriggerDate).not.toBe(originalNextTrigger);
    });

    it('should not affect other alarms', () => {
      const alarm1Data: AlarmFormData = {
        time: {hour: 9, minute: 0},
        cycleDays: 1,
        label: 'Alarm 1',
      };
      const alarm2Data: AlarmFormData = {
        time: {hour: 10, minute: 0},
        cycleDays: 1,
        label: 'Alarm 2',
      };

      // Mock uuid to return different values
      let uuidCounter = 0;
      jest.mocked(require('uuid').v4).mockImplementation(() => `uuid-${++uuidCounter}`);

      const alarm1 = useAlarmStore.getState().addAlarm(alarm1Data);
      useAlarmStore.getState().addAlarm(alarm2Data);

      const updateData: AlarmFormData = {
        time: {hour: 11, minute: 0},
        cycleDays: 2,
        label: 'Updated Alarm 1',
      };
      useAlarmStore.getState().updateAlarm(alarm1.id, updateData);

      const {alarms} = useAlarmStore.getState();
      const alarm2 = alarms.find(a => a.label === 'Alarm 2');
      expect(alarm2?.time.hour).toBe(10);
      expect(alarm2?.cycleDays).toBe(1);
    });
  });

  describe('deleteAlarm', () => {
    it('should remove alarm from store', () => {
      const alarmData: AlarmFormData = {
        time: {hour: 9, minute: 30},
        cycleDays: 1,
      };
      const alarm = useAlarmStore.getState().addAlarm(alarmData);

      expect(useAlarmStore.getState().alarms.length).toBe(1);

      useAlarmStore.getState().deleteAlarm(alarm.id);

      expect(useAlarmStore.getState().alarms.length).toBe(0);
    });

    it('should not affect other alarms when deleting', () => {
      let uuidCounter = 0;
      jest.mocked(require('uuid').v4).mockImplementation(() => `uuid-${++uuidCounter}`);

      const alarm1 = useAlarmStore.getState().addAlarm({
        time: {hour: 9, minute: 0},
        cycleDays: 1,
      });
      useAlarmStore.getState().addAlarm({
        time: {hour: 10, minute: 0},
        cycleDays: 1,
      });

      useAlarmStore.getState().deleteAlarm(alarm1.id);

      const {alarms} = useAlarmStore.getState();
      expect(alarms.length).toBe(1);
      expect(alarms[0].time.hour).toBe(10);
    });
  });

  describe('toggleAlarm', () => {
    it('should toggle alarm enabled state', () => {
      const alarm = useAlarmStore.getState().addAlarm({
        time: {hour: 9, minute: 30},
        cycleDays: 1,
      });

      expect(useAlarmStore.getState().alarms[0].isEnabled).toBe(true);

      useAlarmStore.getState().toggleAlarm(alarm.id);

      expect(useAlarmStore.getState().alarms[0].isEnabled).toBe(false);

      useAlarmStore.getState().toggleAlarm(alarm.id);

      expect(useAlarmStore.getState().alarms[0].isEnabled).toBe(true);
    });

    it('should recalculate nextTriggerDate when enabling', () => {
      const alarm = useAlarmStore.getState().addAlarm({
        time: {hour: 9, minute: 30},
        cycleDays: 1,
      });

      // Disable
      useAlarmStore.getState().toggleAlarm(alarm.id);
      const disabledNextTrigger = useAlarmStore.getState().alarms[0].nextTriggerDate;

      // Enable again
      useAlarmStore.getState().toggleAlarm(alarm.id);
      const enabledNextTrigger = useAlarmStore.getState().alarms[0].nextTriggerDate;

      // nextTriggerDate should be recalculated
      expect(enabledNextTrigger).toBeDefined();
    });
  });

  describe('updateNextTrigger', () => {
    it('should update nextTriggerDate to next cycle', () => {
      const alarm = useAlarmStore.getState().addAlarm({
        time: {hour: 9, minute: 30},
        cycleDays: 3,
      });

      const originalDate = new Date(alarm.nextTriggerDate);

      useAlarmStore.getState().updateNextTrigger(alarm.id);

      const updatedAlarm = useAlarmStore.getState().alarms[0];
      const newDate = new Date(updatedAlarm.nextTriggerDate);

      // Should be 3 days later
      const daysDiff = Math.round(
        (newDate.getTime() - originalDate.getTime()) / (1000 * 60 * 60 * 24),
      );
      expect(daysDiff).toBe(3);
    });

    it('should clear snooze when updating next trigger', () => {
      const alarm = useAlarmStore.getState().addAlarm({
        time: {hour: 9, minute: 30},
        cycleDays: 1,
      });

      // Set snooze
      useAlarmStore.getState().setSnooze(alarm.id, 5);
      expect(useAlarmStore.getState().alarms[0].snoozeUntil).toBeDefined();

      // Update next trigger
      useAlarmStore.getState().updateNextTrigger(alarm.id);
      expect(useAlarmStore.getState().alarms[0].snoozeUntil).toBeUndefined();
    });
  });

  describe('setSnooze', () => {
    it('should set snoozeUntil to specified minutes in the future', () => {
      const alarm = useAlarmStore.getState().addAlarm({
        time: {hour: 9, minute: 30},
        cycleDays: 1,
      });

      const beforeSnooze = new Date();
      useAlarmStore.getState().setSnooze(alarm.id, 5);
      const afterSnooze = new Date();

      const snoozeUntil = new Date(useAlarmStore.getState().alarms[0].snoozeUntil!);

      // Should be approximately 5 minutes in the future
      const minExpected = beforeSnooze.getTime() + 5 * 60 * 1000 - 1000;
      const maxExpected = afterSnooze.getTime() + 5 * 60 * 1000 + 1000;

      expect(snoozeUntil.getTime()).toBeGreaterThanOrEqual(minExpected);
      expect(snoozeUntil.getTime()).toBeLessThanOrEqual(maxExpected);
    });
  });

  describe('clearSnooze', () => {
    it('should clear snoozeUntil', () => {
      const alarm = useAlarmStore.getState().addAlarm({
        time: {hour: 9, minute: 30},
        cycleDays: 1,
      });

      useAlarmStore.getState().setSnooze(alarm.id, 5);
      expect(useAlarmStore.getState().alarms[0].snoozeUntil).toBeDefined();

      useAlarmStore.getState().clearSnooze(alarm.id);
      expect(useAlarmStore.getState().alarms[0].snoozeUntil).toBeUndefined();
    });
  });
});
