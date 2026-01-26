import React from 'react';
import {View, Text, StyleSheet, SafeAreaView, Platform} from 'react-native';
import {Button} from '../components/Button';
import {usePermissions} from '../hooks/usePermissions';

interface PermissionScreenProps {
  onComplete: () => void;
}

export function PermissionScreen({onComplete}: PermissionScreenProps) {
  const {
    hasNotificationPermission,
    requestNotificationPermission,
    openSettings,
    openBatterySettings,
  } = usePermissions();

  const handleRequestPermission = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      onComplete();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>🔔</Text>
        </View>

        <Text style={styles.title}>알림 권한이 필요합니다</Text>

        <Text style={styles.description}>
          알람이 정확한 시간에 울리려면 알림 권한이 필요합니다.
          {Platform.OS === 'android' &&
            '\n\n또한, 배터리 최적화를 해제하면 앱이 백그라운드에서도 정상 작동합니다.'}
        </Text>

        <View style={styles.buttonContainer}>
          {!hasNotificationPermission ? (
            <Button title="알림 권한 허용" onPress={handleRequestPermission} />
          ) : (
            <>
              <View style={styles.permissionGranted}>
                <Text style={styles.checkMark}>✓</Text>
                <Text style={styles.grantedText}>알림 권한이 허용되었습니다</Text>
              </View>
              <View style={styles.buttonSpacer} />
              <Button title="계속하기" onPress={onComplete} />
            </>
          )}

          {Platform.OS === 'android' && (
            <>
              <View style={styles.buttonSpacer} />
              <Button
                title="배터리 최적화 설정"
                variant="secondary"
                onPress={openBatterySettings}
              />
            </>
          )}

          <View style={styles.buttonSpacer} />
          <Button
            title="설정에서 권한 관리"
            variant="secondary"
            onPress={openSettings}
          />
        </View>

        <Text style={styles.hint}>
          나중에 설정에서 언제든지 권한을 변경할 수 있습니다.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  icon: {
    fontSize: 56,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: '#757575',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
  },
  buttonContainer: {
    width: '100%',
  },
  buttonSpacer: {
    height: 12,
  },
  permissionGranted: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e8f5e9',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  checkMark: {
    fontSize: 20,
    color: '#4caf50',
    marginRight: 8,
  },
  grantedText: {
    fontSize: 16,
    color: '#4caf50',
    fontWeight: '500',
  },
  hint: {
    fontSize: 14,
    color: '#9e9e9e',
    textAlign: 'center',
    marginTop: 24,
  },
});
