import Sound from 'react-native-sound';
import {Platform} from 'react-native';

// Enable playback in silence mode and allow background playback (iOS)
// Second parameter 'true' enables mixing with other audio
Sound.setCategory('Playback', true);

let alarmSound: Sound | null = null;
let retryCount = 0;
const MAX_RETRIES = 3;

function tryPlaySound(): void {
  // Clean up previous instance before creating a new one (e.g. after load/play failure retry)
  if (alarmSound) {
    try {
      alarmSound.stop();
      alarmSound.release();
    } catch (e) {
      // Ignore if instance was in invalid state (e.g. failed to load)
    }
    alarmSound = null;
  }

  alarmSound = new Sound('alarm_sound.mp3', Sound.MAIN_BUNDLE, error => {
    if (error) {
      console.log('Failed to load alarm sound:', error, 'Retry:', retryCount);
      // Retry on Android if cold starting
      if (Platform.OS === 'android' && retryCount < MAX_RETRIES) {
        retryCount++;
        setTimeout(tryPlaySound, 500);
      }
      return;
    }

    retryCount = 0;

    // Set to loop infinitely
    alarmSound?.setNumberOfLoops(-1);
    alarmSound?.setVolume(1.0);

    // Play the sound
    alarmSound?.play(success => {
      if (!success) {
        console.log('Sound playback failed');
        // Retry if playback failed on Android
        if (Platform.OS === 'android' && retryCount < MAX_RETRIES) {
          retryCount++;
          setTimeout(tryPlaySound, 500);
        }
      }
    });
  });
}

export function playAlarmSound(): void {
  // Stop any existing sound first
  stopAlarmSound();
  retryCount = 0;

  // Add small delay on Android for cold start scenarios
  if (Platform.OS === 'android') {
    setTimeout(tryPlaySound, 100);
  } else {
    tryPlaySound();
  }
}

export function stopAlarmSound(): void {
  if (alarmSound) {
    alarmSound.stop();
    alarmSound.release();
    alarmSound = null;
  }
}
