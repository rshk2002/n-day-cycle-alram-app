/**
 * 개발 모드 설정
 *
 * DEV_MODE가 true일 때:
 * - 주기가 "일" 대신 "분" 단위로 동작
 * - 예: cycleDays = 1이면 1분 후에 다음 알람
 *
 * 프로덕션 배포 시 DEV_MODE를 false로 변경하세요.
 */

export const DEV_MODE = __DEV__ ?? false;

// 개발 모드에서 1일 = 1분으로 변환
export const DEV_CYCLE_MULTIPLIER = 60 * 1000; // 1분 (밀리초)
export const PROD_CYCLE_MULTIPLIER = 24 * 60 * 60 * 1000; // 1일 (밀리초)

export function getCycleMultiplier(): number {
  return DEV_MODE ? DEV_CYCLE_MULTIPLIER : PROD_CYCLE_MULTIPLIER;
}

// 주기 단위 라벨
export function getCycleUnitLabel(): string {
  return DEV_MODE ? '분' : '일';
}
