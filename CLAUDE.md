# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

N일 주기로 반복되는 알람 앱 (React Native)

### 1차 MVP 구현 목표

- [ ] 사용자가 알람을 생성하고 정확한 시간에 울리게 할 수 있다.
- [ ] N일 주기로 울리게 할 수 있다.
- [ ] 앱을 닫아도 정해진 시간에 울린다.

## 지원 os

android, ios

- 기능 수정 시 두 os에서 모두 동작하도록 수정

## 개발 명령어

```bash
# Metro 개발 서버 시작
npm start

# iOS 실행 (첫 실행 시 bundle install && bundle exec pod install 필요)
npm run ios

# Android 실행
npm run android

# 린트
npm run lint

# 테스트
npm test

# iOS 특정 시뮬레이터 실행
npm run ios -- --simulator="iPhone 16"

# Android 특정 에뮬레이터 실행
npm run android -- --deviceId=<에뮬레이터_이름>
```

## 아키텍처

### 상태 관리

- **Zustand** (`src/stores/alarmStore.ts`): 알람 CRUD 및 상태 관리
- **AsyncStorage**: 알람 데이터 영속화

### 알림 시스템

- **Notifee** (`src/services/notificationService.ts`): 알람 스케줄링 및 알림 처리
- 포그라운드/백그라운드 이벤트 처리는 `App.tsx`에서 담당

### 네비게이션

React Navigation Native Stack 사용:

- `Home` → `AlarmEdit` (모달)
- `Home` → `AlarmRing` (전체화면 모달, 알람 발동 시)

### 알람 울림 화면 (AlarmRingScreen)

알람 발동 시 전체화면으로 표시되며 진동이 계속 울림:

- **해제(dismiss)**: 알람 끄고 다음 주기로 업데이트
- **스누즈(snooze)**: 5분 후 다시 알림

## 개발 모드 (테스트용 빠른 주기)

`src/config/devConfig.ts`에서 개발/프로덕션 모드를 제어합니다.

### 동작 방식

- **개발 모드 (`__DEV__` = true)**: 주기가 **분 단위**로 동작

  - 예: `cycleDays = 2` → 2분마다 알람
  - UI에 "분마다", "2분 주기" 표시
  - 시뮬레이터/`npm run ios`로 실행 시 자동 적용

- **프로덕션 모드 (`__DEV__` = false)**: 주기가 **일 단위**로 동작
  - 예: `cycleDays = 2` → 2일마다 알람
  - UI에 "일마다", "2일 주기" 표시
  - Release 빌드 시 자동 적용

### 수동 전환 방법

`src/config/devConfig.ts`에서 `DEV_MODE` 값을 직접 변경:

```typescript
// 강제로 프로덕션 모드 (일 단위)
export const DEV_MODE = false;

// 강제로 개발 모드 (분 단위)
export const DEV_MODE = true;

// 자동 감지 (기본값, 권장)
export const DEV_MODE = __DEV__ ?? false;
```

### 테스트 시나리오

1분 주기로 빠른 테스트:

1. 알람 생성 (주기: 1분) → 약 59초 후 알람 울림
2. "해제" → 홈 화면에서 "59초 후" 표시
3. 1분 후 다시 알람 울림
4. 반복...

## 용어

`.claude/TERMINOLOGY.md` 참조. 주요 용어:

- **Alarm**: 소리/진동이 계속되는 알람 (push 알림 아님)
- **cycleDays**: 알람 반복 주기 (일 단위)
- **nextTriggerDate**: 다음 알람 발동 일시

## 커밋 컨벤션

```
<type>: <subject>
```

### Type

- `feat`: 새로운 기능
- `fix`: 버그 수정
- `docs`: 문서 변경
- `refactor`: 리팩토링
- `test`: 테스트 추가/수정
- `style`: 스타일 수정
- `chore`: 빌드, 설정 등 기타 변경

### 규칙

- 상세 메시지 작성 안 함 (제목만)
- 기능별로 커밋 분리

## 작업 지침

- 작업 시작: `.claude/TODO.md`의 "진행 중" 섹션에 기록 (수정 파일, 남은 작업, 이슈)
- 작업 완료: "진행 중" → "완료"로 이동, 이 파일 "현재 진행 상황" 업데이트
- 세션 종료 전: 진행 중인 작업 상태 저장

## 현재 진행 상황

마지막 작업: 프로젝트 문서화 완료

다음 작업: `.claude/TODO.md` 예정 항목 참조
