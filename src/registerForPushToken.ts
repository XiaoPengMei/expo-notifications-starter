import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Network from 'expo-network';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export type PushRegistrationFailureCode =
  | 'device_not_supported'
  | 'project_id_missing'
  | 'permission_denied'
  | 'network_unavailable'
  | 'token_fetch_failed';

type PermissionState = 'granted' | 'denied' | 'undetermined';

export type PushRegistrationSuccess = {
  ok: true;
  token: string;
  projectId: string;
  permissionStatus: PermissionState;
  platform: 'ios' | 'android';
};

export type PushRegistrationFailure = {
  ok: false;
  code: PushRegistrationFailureCode;
  message: string;
  detail?: string;
};

export type PushRegistrationResult = PushRegistrationSuccess | PushRegistrationFailure;

const resolveProjectId = (): string | null => {
  const easConfigId = Constants.easConfig?.projectId;
  const expoConfigId =
    (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas?.projectId;
  const candidate = easConfigId ?? expoConfigId;

  return candidate && candidate.trim().length > 0 ? candidate.trim() : null;
};

const isNetworkError = (error: unknown): boolean => {
  if (!(error instanceof Error)) {
    return false;
  }

  const message = error.message.toLowerCase();
  const networkPatterns = [
    'network',
    'offline',
    'internet',
    'timed out',
    'timeout',
    'econn',
    'ehost',
    'enotfound',
    'eai_again',
    'failed to fetch',
  ];

  return networkPatterns.some((pattern) => message.includes(pattern));
};

const ensureAndroidChannel = async (): Promise<void> => {
  if (Platform.OS !== 'android') {
    return;
  }

  await Notifications.setNotificationChannelAsync('default', {
    name: 'default',
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 250, 180, 250],
    lightColor: '#4DE3FF',
  });
};

const toPermissionState = (status: Notifications.PermissionStatus): PermissionState => {
  if (status === 'granted' || status === 'denied' || status === 'undetermined') {
    return status;
  }

  return 'undetermined';
};

const fail = (
  code: PushRegistrationFailureCode,
  message: string,
  detail?: string,
): PushRegistrationFailure => ({
  ok: false,
  code,
  message,
  ...(detail ? { detail } : {}),
});

export const registerForExpoPushToken = async (): Promise<PushRegistrationResult> => {
  if (!Device.isDevice) {
    return fail(
      'device_not_supported',
      'Push token capture requires a physical device development build.',
      'Simulators and emulators cannot provide a production-valid Expo push token path.',
    );
  }

  const projectId = resolveProjectId();

  if (!projectId) {
    return fail(
      'project_id_missing',
      'EAS project ID is missing in app config.',
      'Set EXPO_PUBLIC_EAS_PROJECT_ID (or extra.eas.projectId) before fetching tokens.',
    );
  }

  await ensureAndroidChannel();

  const networkState = await Network.getNetworkStateAsync();
  const connected = networkState.isConnected;
  const internetReachable = networkState.isInternetReachable;

  if (!connected || internetReachable === false) {
    return fail(
      'network_unavailable',
      'No network connectivity for Expo token exchange.',
      'Reconnect and retry so the client can contact Expo push services.',
    );
  }

  let permission = await Notifications.getPermissionsAsync();

  if (permission.status !== 'granted') {
    permission = await Notifications.requestPermissionsAsync();
  }

  if (permission.status !== 'granted') {
    return fail(
      'permission_denied',
      'Notification permission was not granted.',
      'Enable notification permission in system settings, then try again.',
    );
  }

  try {
    const tokenResponse = await Notifications.getExpoPushTokenAsync({ projectId });
    const token = tokenResponse.data;

    if (!token) {
      return fail(
        'token_fetch_failed',
        'Expo returned an empty token payload.',
        'Retry after confirming network access and valid EAS project linkage.',
      );
    }

    return {
      ok: true,
      token,
      projectId,
      permissionStatus: toPermissionState(permission.status),
      platform: Platform.OS === 'android' ? 'android' : 'ios',
    };
  } catch (error) {
    if (isNetworkError(error)) {
      return fail(
        'network_unavailable',
        'Network error while requesting Expo push token.',
        error instanceof Error ? error.message : 'Unknown network error.',
      );
    }

    return fail(
      'token_fetch_failed',
      'Unable to capture Expo push token.',
      error instanceof Error ? error.message : 'Unknown token fetch error.',
    );
  }
};
