import type { ConfigContext, ExpoConfig } from 'expo/config';

type EasExtra = {
  projectId?: string;
};

const resolveProjectIdFromConfig = (config: Partial<ExpoConfig>): string | undefined => {
  const easFromExtra = (config.extra as { eas?: EasExtra } | undefined)?.eas;
  const envValue = process.env.EXPO_PUBLIC_EAS_PROJECT_ID ?? process.env.EAS_PROJECT_ID;
  const projectId = envValue ?? easFromExtra?.projectId;

  return projectId && projectId.trim().length > 0 ? projectId.trim() : undefined;
};

export default ({ config }: ConfigContext): ExpoConfig => {
  const projectId = resolveProjectIdFromConfig(config);

  return {
    ...config,
    name: 'expo-notifications-starter',
    slug: 'expo-notifications-starter',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'dark',
    newArchEnabled: true,
    splash: {
      image: './assets/splash-icon.png',
      resizeMode: 'contain',
      backgroundColor: '#071019',
    },
    ios: {
      supportsTablet: true,
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#071019',
      },
      edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: false,
    },
    web: {
      favicon: './assets/favicon.png',
    },
    plugins: ['expo-notifications'],
    extra: {
      ...(config.extra ?? {}),
      eas: {
        ...(((config.extra as { eas?: EasExtra } | undefined)?.eas ?? {}) as EasExtra),
        ...(projectId ? { projectId } : {}),
      },
    },
  };
};
