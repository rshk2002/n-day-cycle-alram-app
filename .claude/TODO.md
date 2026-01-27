# TODO

구현할 기능 리스트입니다.

## 예정

- [ ] 알람 주기의 시작 날짜를 정하는 UI를 알람 편집 화면에 추가
- [ ] 사용자가 설정한 주기마다, 설정한 시각에 알람이 울린다. (설정한 시각이 되었는데도 알람이 울리지 않는 현상이 있음.)
- [ ] 알림이 울린 후에, 알람카드에 다음 울릴 시간으로 남은시간이 바로 업데이트 된다. (현재 "0초 후" 상태로 남아있는 현상이 있음)
- [ ] 앱 아이콘 추가

## 진행 중

### iOS 알람 사운드 재생 기능

- **상태**: 빌드 성공, 사운드 재생 안 됨 (테스트 중)
- **수정 파일**:
  - `src/services/soundService.ts` - react-native-sound 사용
  - `node_modules/react-native-sound/RNSound.podspec` - AVFoundation, AVFAudio 프레임워크 추가
  - `ios/NDayCycleAlarm/alarm_sound.mp3` - 사운드 파일 존재

- **현재 이슈**:
  - `alarm_sound.mp3` 파일이 iOS 폴더에 있지만 **Xcode 프로젝트에 번들 리소스로 등록되지 않음**
  - 파일이 빌드에 포함되지 않아 앱에서 찾을 수 없음

- **다음 작업**:
  1. Xcode에서 `ios/NDayCycleAlarm.xcworkspace` 열기
  2. 왼쪽 네비게이터에서 **NDayCycleAlarm** 폴더 우클릭
  3. **Add Files to "NDayCycleAlarm"...** 선택
  4. `alarm_sound.mp3` 선택
  5. **"Copy items if needed"** 체크 해제
  6. **"Add to targets: NDayCycleAlarm"** 체크 확인
  7. **Add** 클릭
  8. `Cmd + R`로 재빌드하여 iPhone에 설치
  9. 알람 테스트하여 사운드 재생 확인

- **참고사항**:
  - react-native-sound가 npm에서 제거되었다가 다시 설치됨
  - RNSound.podspec에 `s.frameworks = "AVFoundation", "AVFAudio"` 수동 추가함
  - pod install 완료됨
  - iOS 빌드 성공 (BUILD SUCCEEDED)
  - 앱 설치 및 실행 확인됨 (진동은 동작함)

## 완료

- [x] 알람 생성/수정/삭제
- [x] N일 주기 반복
- [x] 알람 활성화/비활성화
- [x] 알람 울림 화면 (해제/스누즈)
- [x] 알림 권한 요청
- [x] 알람 미리보기 버튼
- [x] 알람이 울릴 때 지속적인 사운드 울림 (notifee loopSound)
- [x] 홈 화면에 남은 시간 표시 (일/시간/분/초)
- [x] 알람 카드에 1분 미만 시 초 단위 표시
- [x] 스누즈 시 5분 후 알람 시간 표시 (주황색 "스누즈 중" 표시)
- [x] Android 빌드 환경 설정 (JDK 17, Android SDK)
- [x] iOS 실제 기기 빌드 및 설치 (개발자 서명 설정)
