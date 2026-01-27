import Sound from 'react-native-sound';

// Enable playback in silence mode (iOS)
Sound.setCategory('Playback');

let alarmSound: Sound | null = null;

export function playAlarmSound(): void {
  // Stop any existing sound first
  stopAlarmSound();

  // Load sound from bundle
  alarmSound = new Sound('alarm_sound.mp3', Sound.MAIN_BUNDLE, error => {
    if (error) {
      console.log('Failed to load alarm sound:', error);
      return;
    }

    // Set to loop infinitely
    alarmSound?.setNumberOfLoops(-1);
    alarmSound?.setVolume(1.0);

    // Play the sound
    alarmSound?.play(success => {
      if (!success) {
        console.log('Sound playback failed');
      }
    });
  });
}

export function stopAlarmSound(): void {
  if (alarmSound) {
    alarmSound.stop();
    alarmSound.release();
    alarmSound = null;
  }
}
