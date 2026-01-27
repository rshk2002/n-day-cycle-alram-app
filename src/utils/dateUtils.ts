import {DEV_MODE} from '../config/devConfig';

export function calculateNextTriggerDate(
  hour: number,
  minute: number,
  cycleDays: number,
  fromDate: Date = new Date(),
): Date {
  if (DEV_MODE) {
    // 개발 모드: 현재 시간 + cycleDays 분 후
    const next = new Date(fromDate);
    next.setMinutes(next.getMinutes() + cycleDays);
    next.setSeconds(0, 0);
    return next;
  }

  // 프로덕션: 설정한 시각으로 알람
  const next = new Date(fromDate);
  next.setHours(hour, minute, 0, 0);

  // If the time has already passed today, start from tomorrow
  if (next <= fromDate) {
    next.setDate(next.getDate() + 1);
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
