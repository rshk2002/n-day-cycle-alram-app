export function calculateNextTriggerDate(
  hour: number,
  minute: number,
  cycleDays: number,
  fromDate: Date = new Date(),
): Date {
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
  next.setDate(next.getDate() + cycleDays);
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
