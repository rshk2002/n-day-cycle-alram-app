# N일 주기 알람 앱

N일 주기로 반복되는 알람 앱입니다. React Native로 개발되어 iOS와 Android 모두 지원합니다.

## 프로젝트 구조

```
n-day-cycle-alram-app/
├── src/                    # 주요 소스 코드
│   ├── App.tsx            # 앱 진입점
│   ├── screens/           # 화면 컴포넌트
│   ├── components/        # 재사용 컴포넌트
│   ├── stores/            # Zustand 상태 관리
│   ├── services/          # 알림 등 네이티브 기능 연동
│   ├── types/             # TypeScript 타입 정의
│   └── utils/             # 유틸리티 함수
├── ios/                   # iOS 네이티브 코드 (Xcode 프로젝트)
├── android/               # Android 네이티브 코드 (Gradle 프로젝트)
├── index.js               # React Native 앱 등록 파일
└── package.json
```

## 시뮬레이터 실행 구조

웹 프론트엔드와 달리 React Native는 시뮬레이터/실기기에서 앱을 실행합니다.

```
┌─────────────────────────────────────────────────────────────┐
│  개발자 PC                                                   │
│  ┌──────────────┐      ┌──────────────────────────────────┐ │
│  │ 소스 코드     │ ───→ │ Metro 번들러 (npm start)          │ │
│  │ (src/*.tsx)  │      │ - JS 코드를 번들링                │ │
│  └──────────────┘      │ - Hot Reload 제공                 │ │
│                        └───────────────┬──────────────────┘ │
│                                        │ 번들 전송           │
│  ┌─────────────────────────────────────▼──────────────────┐ │
│  │ 시뮬레이터/에뮬레이터                                    │ │
│  │ ┌────────────────┐  ┌────────────────┐                 │ │
│  │ │ iOS Simulator  │  │ Android Emulator│                │ │
│  │ │ (Xcode 필요)   │  │ (Android Studio)│                │ │
│  │ └────────────────┘  └────────────────┘                 │ │
│  │ → 네이티브 앱 안에서 JS 코드 실행                        │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### 웹과 다른 점

| 웹 (React) | React Native |
|-----------|--------------|
| 브라우저에서 실행 | 시뮬레이터/실기기에서 실행 |
| `npm start` → localhost | `npm start` → Metro 번들러 |
| HTML/CSS | View, Text 등 네이티브 컴포넌트 |
| 바로 확인 가능 | 빌드 후 시뮬레이터에 설치 필요 |

### 필요한 도구

- **iOS 개발**: macOS + Xcode (Mac에서만 가능)
- **Android 개발**: Android Studio + 에뮬레이터 (Windows/Mac/Linux)

## 핵심 파일 역할

- `index.js`: 앱 시작점, AppRegistry에 앱 등록
- `src/App.tsx`: 네비게이션 설정, 알림 이벤트 핸들러
- `src/stores/alarmStore.ts`: 알람 데이터 관리 (CRUD)
- `src/services/notificationService.ts`: 푸시 알림 스케줄링

---

# Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

## Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

### IDE에서 직접 실행하기

#### Android Studio
1. Android Studio → `Open` → 프로젝트의 `android` 폴더 선택
2. 상단 기기 드롭다운에서 에뮬레이터 선택 (없으면 Device Manager에서 생성)
3. ▶️ Run 버튼 클릭
4. 별도 터미널에서 `npm start`로 Metro 서버 실행

#### Xcode
1. Xcode → `Open` → `ios/NDayCycleAlarm.xcworkspace` 선택
2. 상단에서 시뮬레이터 선택
3. ▶️ Run 버튼 클릭
4. 별도 터미널에서 `npm start`로 Metro 서버 실행

### 터미널 실행 시 주의사항

#### Android - 환경 변수 설정
터미널에서 실행 시 JAVA_HOME과 ANDROID_HOME이 필요합니다:
```sh
# Homebrew로 JDK 17 설치한 경우
export JAVA_HOME=$(brew --prefix openjdk@17)/libexec/openjdk.jdk/Contents/Home

# Android SDK 경로 (기본값)
export ANDROID_HOME=~/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools
```

#### Android - 에뮬레이터
`npm run android` 실행 전에 에뮬레이터가 실행 중이어야 합니다.
```sh
# 에뮬레이터 목록 확인
$ANDROID_HOME/emulator/emulator -list-avds

# 에뮬레이터 실행
$ANDROID_HOME/emulator/emulator -avd <에뮬레이터_이름>
```
또는 Android Studio → Device Manager에서 에뮬레이터를 먼저 실행하세요.

## 실제 기기에서 실행하기

시뮬레이터/에뮬레이터 대신 실제 iPhone이나 Android 기기에서 앱을 실행할 수 있습니다.

### iOS 실제 기기

#### 1. CocoaPods 설치 (처음 한 번만)

```bash
# gem으로 설치
sudo gem install cocoapods

# 또는 Homebrew로 설치
brew install cocoapods
```

#### 2. iOS 의존성 설치

```bash
cd ios
pod install
cd ..
```

#### 3. Xcode에서 프로젝트 열기

```bash
open ios/NDayCycleAlarm.xcworkspace
```

> **중요**: `.xcodeproj`가 아닌 `.xcworkspace` 파일을 열어야 합니다.

#### 4. 개발자 서명 설정

1. Xcode 왼쪽 패널에서 프로젝트(NDayCycleAlarm) 선택
2. **Signing & Capabilities** 탭 선택
3. **Team** 드롭다운에서 Apple ID 선택
   - Apple ID가 없으면 **Add Account**로 추가
   - 무료 Apple ID로도 개발용 빌드 가능 (7일 유효)
4. **Bundle Identifier**가 고유한지 확인 (충돌 시 변경)

#### 5. 기기 연결 및 실행

1. iPhone을 USB 케이블로 Mac에 연결
2. iPhone에서 "이 컴퓨터를 신뢰하시겠습니까?" → **신뢰**
3. Xcode 상단 기기 선택 드롭다운에서 연결된 iPhone 선택
4. ▶️ Run 버튼 클릭 (또는 `Cmd + R`)

#### 6. 기기에서 개발자 신뢰 (처음 한 번만)

앱 실행 시 "신뢰하지 않는 개발자" 오류가 나면:

1. iPhone **설정** 앱 열기
2. **일반** > **VPN 및 기기 관리** (또는 **프로파일 및 기기 관리**)
3. 개발자 앱 섹션에서 본인 Apple ID 선택
4. **"[Apple ID] 신뢰"** 탭

#### 터미널에서 실행 (Xcode 없이)

```bash
# 연결된 기기 이름으로 실행
npx react-native run-ios --device "iPhone 이름"

# 또는 기기 목록 확인 후 선택
npx react-native run-ios --device
```

### Android 실제 기기

#### 1. 개발자 옵션 활성화

1. **설정** > **휴대전화 정보**
2. **빌드 번호**를 7번 연속 탭
3. "개발자 모드가 활성화되었습니다" 메시지 확인

#### 2. USB 디버깅 활성화

1. **설정** > **개발자 옵션**
2. **USB 디버깅** 켜기

#### 3. 기기 연결 확인

```bash
# ADB로 연결된 기기 확인
adb devices

# 출력 예시:
# List of devices attached
# XXXXXXXXX    device
```

#### 4. 앱 실행

```bash
npx react-native run-android
```

연결된 기기가 있으면 에뮬레이터 대신 실제 기기에 설치됩니다.

### 무선 디버깅 (USB 없이)

#### iOS (Xcode 14+)

1. iPhone과 Mac이 같은 Wi-Fi에 연결
2. Xcode > **Window** > **Devices and Simulators**
3. 기기 선택 후 **"Connect via network"** 체크
4. 이후 USB 없이 무선으로 빌드/실행 가능

#### Android

```bash
# 1. USB로 연결된 상태에서
adb tcpip 5555

# 2. 기기의 IP 주소 확인 (설정 > Wi-Fi > 연결된 네트워크)
adb connect <기기_IP>:5555

# 3. USB 케이블 분리 후 무선으로 실행
npx react-native run-android
```

---

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [docs](https://reactnative.dev/docs/getting-started).

---

## 개발 모드 (DEV_MODE)

주기 알람 테스트를 위해 개발 모드를 지원합니다. 개발 모드에서는 주기 단위가 "일" 대신 "분"으로 동작합니다.

### 동작 방식

| 모드 | 주기 단위 | 예시 (3주기 알람) |
|------|----------|------------------|
| 개발 모드 (DEV_MODE=true) | 분 | 3분마다 알람 |
| 프로덕션 (DEV_MODE=false) | 일 | 3일마다 알람 |

### 자동 전환

기본적으로 React Native의 `__DEV__` 변수를 사용하여 자동 전환됩니다:
- `npm start` (개발 서버) → 개발 모드
- Release 빌드 → 프로덕션 모드

### 수동 전환

`src/config/devConfig.ts`에서 직접 설정할 수 있습니다:

```typescript
// 개발 모드 강제 적용
export const DEV_MODE = true;

// 프로덕션 모드 강제 적용
export const DEV_MODE = false;

// 자동 전환 (기본값)
export const DEV_MODE = __DEV__ ?? false;
```

### 테스트 시나리오

1. 개발 모드에서 1분 주기 알람 생성
2. 1분 후 알람 울림 확인
3. 해제 후 다시 1분 후 알람 울림 확인

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
