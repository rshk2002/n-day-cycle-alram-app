// Mock DEV_MODE to false for tests (production behavior)
jest.mock('../../src/config/devConfig', () => ({
  DEV_MODE: false,
  getCycleUnitLabel: () => '일',
}));

import {
  calculateNextTriggerDate,
  calculateNextCycleDate,
  calculateNextTriggerFromStartDate,
  formatTime,
  formatDate,
  getDaysUntil,
  getTimeUntil,
  formatTimeUntil,
} from '../../src/utils/dateUtils';

describe('dateUtils', () => {
  describe('calculateNextTriggerDate', () => {
    it('should return today if the time has not passed yet', () => {
      const now = new Date('2024-01-15T10:00:00');
      const result = calculateNextTriggerDate(14, 30, 1, now);

      expect(result.getHours()).toBe(14);
      expect(result.getMinutes()).toBe(30);
      expect(result.getDate()).toBe(15);
    });

    it('should return tomorrow if the time has already passed today', () => {
      const now = new Date('2024-01-15T16:00:00');
      const result = calculateNextTriggerDate(14, 30, 1, now);

      expect(result.getHours()).toBe(14);
      expect(result.getMinutes()).toBe(30);
      expect(result.getDate()).toBe(16);
    });

    it('should handle midnight correctly', () => {
      const now = new Date('2024-01-15T23:30:00');
      const result = calculateNextTriggerDate(0, 0, 1, now);

      expect(result.getHours()).toBe(0);
      expect(result.getMinutes()).toBe(0);
      expect(result.getDate()).toBe(16);
    });

    it('should set seconds to 0', () => {
      const now = new Date('2024-01-15T10:00:30');
      const result = calculateNextTriggerDate(14, 30, 1, now);

      expect(result.getSeconds()).toBe(0);
      expect(result.getMilliseconds()).toBe(0);
    });

    it('should use startDate when provided', () => {
      const now = new Date('2024-01-20T10:00:00');
      const startDate = new Date('2024-01-15T00:00:00');
      const result = calculateNextTriggerDate(14, 30, 3, now, startDate);

      // startDate: 1/15, cycleDays: 3
      // Cycle dates: 1/15, 1/18, 1/21, 1/24...
      // Now is 1/20 10:00, so next is 1/21 14:30
      expect(result.getDate()).toBe(21);
      expect(result.getHours()).toBe(14);
      expect(result.getMinutes()).toBe(30);
    });
  });

  describe('calculateNextTriggerFromStartDate', () => {
    it('should return startDate if it is in the future', () => {
      const now = new Date('2024-01-10T10:00:00');
      const startDate = new Date('2024-01-15T00:00:00');
      const result = calculateNextTriggerFromStartDate(14, 30, 3, startDate, now);

      expect(result.getDate()).toBe(15);
      expect(result.getHours()).toBe(14);
      expect(result.getMinutes()).toBe(30);
    });

    it('should calculate next cycle date based on startDate', () => {
      const now = new Date('2024-01-20T10:00:00');
      const startDate = new Date('2024-01-15T00:00:00');
      const result = calculateNextTriggerFromStartDate(14, 30, 3, startDate, now);

      // startDate: 1/15, cycleDays: 3
      // Cycle dates: 1/15 14:30, 1/18 14:30, 1/21 14:30...
      // Now is 1/20 10:00, so next is 1/21 14:30
      expect(result.getDate()).toBe(21);
      expect(result.getHours()).toBe(14);
      expect(result.getMinutes()).toBe(30);
    });

    it('should return next cycle if current cycle has passed', () => {
      const now = new Date('2024-01-18T16:00:00');
      const startDate = new Date('2024-01-15T00:00:00');
      const result = calculateNextTriggerFromStartDate(14, 30, 3, startDate, now);

      // 1/18 14:30 has passed (now is 16:00), so next is 1/21 14:30
      expect(result.getDate()).toBe(21);
    });

    it('should return current cycle date if time has not passed', () => {
      const now = new Date('2024-01-18T10:00:00');
      const startDate = new Date('2024-01-15T00:00:00');
      const result = calculateNextTriggerFromStartDate(14, 30, 3, startDate, now);

      // Now is 1/18 10:00, 14:30 hasn't passed yet
      expect(result.getDate()).toBe(18);
      expect(result.getHours()).toBe(14);
      expect(result.getMinutes()).toBe(30);
    });

    it('should handle month boundaries', () => {
      const now = new Date('2024-02-05T10:00:00');
      const startDate = new Date('2024-01-28T00:00:00');
      const result = calculateNextTriggerFromStartDate(9, 0, 5, startDate, now);

      // startDate: 1/28, cycleDays: 5
      // Cycle dates: 1/28, 2/2, 2/7...
      // Now is 2/5 10:00, so next is 2/7 9:00
      expect(result.getMonth()).toBe(1); // February
      expect(result.getDate()).toBe(7);
    });

    it('should work with 1 day cycle', () => {
      const now = new Date('2024-01-20T10:00:00');
      const startDate = new Date('2024-01-15T00:00:00');
      const result = calculateNextTriggerFromStartDate(14, 30, 1, startDate, now);

      // 1 day cycle means every day at 14:30
      expect(result.getDate()).toBe(20);
      expect(result.getHours()).toBe(14);
      expect(result.getMinutes()).toBe(30);
    });
  });

  describe('calculateNextCycleDate', () => {
    it('should add cycle days to the current date', () => {
      const current = new Date('2024-01-15T14:30:00');
      const result = calculateNextCycleDate(current, 3);

      expect(result.getDate()).toBe(18);
      expect(result.getHours()).toBe(14);
      expect(result.getMinutes()).toBe(30);
    });

    it('should handle month boundaries', () => {
      const current = new Date('2024-01-30T10:00:00');
      const result = calculateNextCycleDate(current, 5);

      expect(result.getMonth()).toBe(1); // February
      expect(result.getDate()).toBe(4);
    });

    it('should handle year boundaries', () => {
      const current = new Date('2024-12-30T10:00:00');
      const result = calculateNextCycleDate(current, 5);

      expect(result.getFullYear()).toBe(2025);
      expect(result.getMonth()).toBe(0); // January
      expect(result.getDate()).toBe(4);
    });

    it('should work with 1 day cycle', () => {
      const current = new Date('2024-01-15T10:00:00');
      const result = calculateNextCycleDate(current, 1);

      expect(result.getDate()).toBe(16);
    });
  });

  describe('formatTime', () => {
    it('should format morning time correctly', () => {
      expect(formatTime(9, 30)).toBe('오전 9:30');
    });

    it('should format afternoon time correctly', () => {
      expect(formatTime(14, 30)).toBe('오후 2:30');
    });

    it('should format midnight as 오전 12:00', () => {
      expect(formatTime(0, 0)).toBe('오전 12:00');
    });

    it('should format noon as 오후 12:00', () => {
      expect(formatTime(12, 0)).toBe('오후 12:00');
    });

    it('should pad minutes with leading zero', () => {
      expect(formatTime(9, 5)).toBe('오전 9:05');
    });
  });

  describe('formatDate', () => {
    it('should format date with month, day and weekday', () => {
      const date = new Date('2024-01-15T10:00:00'); // Monday
      expect(formatDate(date)).toBe('1월 15일 (월)');
    });

    it('should handle Sunday correctly', () => {
      const date = new Date('2024-01-14T10:00:00'); // Sunday
      expect(formatDate(date)).toBe('1월 14일 (일)');
    });
  });

  describe('getDaysUntil', () => {
    it('should return 0 for today', () => {
      const now = new Date();
      const target = new Date(now);
      target.setHours(23, 59, 59);

      expect(getDaysUntil(target)).toBe(0);
    });

    it('should return 1 for tomorrow', () => {
      const now = new Date();
      const target = new Date(now);
      target.setDate(target.getDate() + 1);

      expect(getDaysUntil(target)).toBe(1);
    });

    it('should return correct number of days', () => {
      const now = new Date();
      const target = new Date(now);
      target.setDate(target.getDate() + 5);

      expect(getDaysUntil(target)).toBe(5);
    });
  });

  describe('getTimeUntil', () => {
    it('should return zeros for past dates', () => {
      const past = new Date();
      past.setHours(past.getHours() - 1);

      const result = getTimeUntil(past);
      expect(result.days).toBe(0);
      expect(result.hours).toBe(0);
      expect(result.minutes).toBe(0);
      expect(result.seconds).toBe(0);
      expect(result.totalSeconds).toBe(0);
    });

    it('should calculate time components correctly', () => {
      const now = new Date();
      const future = new Date(now);
      future.setDate(future.getDate() + 1);
      future.setHours(future.getHours() + 2);
      future.setMinutes(future.getMinutes() + 30);

      const result = getTimeUntil(future);
      expect(result.days).toBe(1);
      expect(result.hours).toBe(2);
      expect(result.minutes).toBe(30);
    });
  });

  describe('formatTimeUntil', () => {
    it('should show seconds for less than 1 minute', () => {
      const now = new Date();
      const future = new Date(now.getTime() + 30 * 1000);

      const result = formatTimeUntil(future);
      expect(result).toMatch(/\d+초 후/);
    });

    it('should show minutes for times less than an hour', () => {
      const now = new Date();
      const future = new Date(now.getTime() + 30 * 60 * 1000);

      const result = formatTimeUntil(future);
      expect(result).toMatch(/\d+분 후/);
    });

    it('should show hours and minutes', () => {
      const now = new Date();
      const future = new Date(now.getTime() + 2 * 60 * 60 * 1000 + 30 * 60 * 1000);

      const result = formatTimeUntil(future);
      expect(result).toMatch(/\d+시간/);
      expect(result).toMatch(/\d+분 후/);
    });

    it('should show days for times more than a day', () => {
      const now = new Date();
      const future = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);

      const result = formatTimeUntil(future);
      expect(result).toMatch(/\d+일/);
    });

    it('should return 0초 후 for times under 1 second', () => {
      const now = new Date();
      const future = new Date(now.getTime() + 500); // 0.5 seconds

      const result = formatTimeUntil(future);
      expect(result).toBe('0초 후');
    });

    it('should return 0초 후 for past times (as totalSeconds is 0)', () => {
      const now = new Date();
      const past = new Date(now.getTime() - 1000); // 1 second ago

      const result = formatTimeUntil(past);
      // getTimeUntil returns 0 for past dates, and 0 < 60, so it shows "0초 후"
      expect(result).toBe('0초 후');
    });
  });
});
