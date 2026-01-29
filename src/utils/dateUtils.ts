import {DEV_MODE} from '../config/devConfig';

export function calculateNextTriggerDate(
  hour: number,
  minute: number,
  cycleDays: number,
  fromDate: Date = new Date(),
  startDate?: Date,
): Date {
  if (DEV_MODE) {
    // 개발 모드: startDate가 있으면 해당 날짜 기준으로 분 단위 주기 계산
    if (startDate) {
      return calculateNextTriggerFromStartDateDev(cycleDays, startDate, fromDate);
    }
    // startDate가 없으면 현재 시간 + cycleDays 분 후
    const next = new Date(fromDate);
    next.setMinutes(next.getMinutes() + cycleDays);
    next.setSeconds(0, 0);
    return next;
  }

  // 프로덕션: startDate가 있으면 해당 날짜 기준으로 주기 계산
  if (startDate) {
    return calculateNextTriggerFromStartDate(hour, minute, cycleDays, startDate, fromDate);
  }

  // startDate가 없으면 기존 로직: 오늘 또는 내일
  const next = new Date(fromDate);
  next.setHours(hour, minute, 0, 0);

  // If the time has already passed today, start from tomorrow
  if (next <= fromDate) {
    next.setDate(next.getDate() + 1);
  }

  return next;
}

/**
 * 개발 모드용: startDate를 기준으로 다음 알람 시간을 계산 (분 단위)
 */
export function calculateNextTriggerFromStartDateDev(
  cycleDays: number,
  startDate: Date,
  fromDate: Date = new Date(),
): Date {
  const start = new Date(startDate);
  start.setSeconds(0, 0);

  // 시작 날짜가 미래인 경우 그대로 반환
  if (start > fromDate) {
    return start;
  }

  // 시작 날짜부터 지금까지 경과한 분 계산
  const diffTime = fromDate.getTime() - start.getTime();
  const diffMinutes = Math.floor(diffTime / (1000 * 60));

  // 다음 주기 계산
  const cyclesPassed = Math.floor(diffMinutes / cycleDays);

  // 다음 알람 시간 계산
  const next = new Date(start);
  next.setMinutes(next.getMinutes() + cyclesPassed * cycleDays);

  // 만약 계산된 시간이 이미 지났다면 다음 주기로
  if (next <= fromDate) {
    next.setMinutes(next.getMinutes() + cycleDays);
  }

  return next;
}

/**
 * startDate를 기준으로 다음 알람 시간을 계산
 * startDate에서 cycleDays 간격으로 반복되는 날짜 중 현재 시간 이후의 가장 가까운 날짜 반환
 */
export function calculateNextTriggerFromStartDate(
  hour: number,
  minute: number,
  cycleDays: number,
  startDate: Date,
  fromDate: Date = new Date(),
): Date {
  // 시작 날짜에 시간 설정
  const start = new Date(startDate);
  start.setHours(hour, minute, 0, 0);

  // 시작 날짜가 미래인 경우 그대로 반환
  if (start > fromDate) {
    return start;
  }

  // 시작 날짜부터 지금까지 경과한 일수 계산
  const diffTime = fromDate.getTime() - start.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  // 다음 주기 날짜 계산
  const cyclesPassed = Math.floor(diffDays / cycleDays);
  let nextCycle = cyclesPassed;

  // 다음 알람 날짜 계산
  const next = new Date(start);
  next.setDate(next.getDate() + nextCycle * cycleDays);

  // 만약 계산된 날짜가 이미 지났다면 다음 주기로
  if (next <= fromDate) {
    next.setDate(next.getDate() + cycleDays);
  }

  return next;
}

export function calculateNextCycleDate(
  currentTriggerDate: Date,
  cycleDays: number,
): Date {
  const next = new Date(currentTriggerDate);

  if (DEV_MODE) {
    // 개발 모드: cycleDays를 분 단위로 처리
    next.setMinutes(next.getMinutes() + cycleDays);
  } else {
    // 프로덕션: cycleDays를 일 단위로 처리
    next.setDate(next.getDate() + cycleDays);
  }

  return next;
}

export function formatTime(hour: number, minute: number): string {
  const period = hour >= 12 ? '오후' : '오전';
  const displayHour = hour % 12 || 12;
  const displayMinute = minute.toString().padStart(2, '0');
  return `${period} ${displayHour}:${displayMinute}`;
}

export function formatDate(date: Date): string {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
  const weekday = weekdays[date.getDay()];
  return `${month}월 ${day}일 (${weekday})`;
}

export function getDaysUntil(targetDate: Date): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(targetDate);
  target.setHours(0, 0, 0, 0);
  const diffTime = target.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function getTimeUntil(targetDate: Date): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
} {
  const now = new Date();
  const diffMs = targetDate.getTime() - now.getTime();

  if (diffMs <= 0) {
    return {days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds: 0};
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / (60 * 60 * 24));
  const hours = Math.floor((totalSeconds % (60 * 60 * 24)) / (60 * 60));
  const minutes = Math.floor((totalSeconds % (60 * 60)) / 60);
  const seconds = totalSeconds % 60;

  return {days, hours, minutes, seconds, totalSeconds};
}

export function formatTimeUntil(
  targetDate: Date,
  showSeconds: boolean = false,
): string {
  const {days, hours, minutes, seconds, totalSeconds} = getTimeUntil(targetDate);

  // 이미 지났거나 0초면 "곧 울림" 반환
  if (totalSeconds <= 0) {
    return '곧 울림';
  }

  // 1분 미만이면 초 단위 표시
  if (totalSeconds < 60) {
    return `${seconds}초 후`;
  }

  const parts: string[] = [];
  if (days > 0) {
    parts.push(`${days}일`);
  }
  if (hours > 0) {
    parts.push(`${hours}시간`);
  }
  if (minutes > 0) {
    parts.push(`${minutes}분`);
  }
  // showSeconds가 true이고 1분 이상일 때 초도 표시
  if (showSeconds && seconds > 0 && totalSeconds < 60 * 60) {
    parts.push(`${seconds}초`);
  }

  if (parts.length === 0) {
    return '곧 울림';
  }

  return parts.join(' ') + ' 후';
}
