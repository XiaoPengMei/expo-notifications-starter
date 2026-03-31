import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  type PushRegistrationFailureCode,
  type PushRegistrationResult,
  registerForExpoPushToken,
} from './src/registerForPushToken';

const theme = {
  color: {
    background: '#071019',
    panel: '#0D1A2B',
    panelAlt: '#13263D',
    text: '#E8F1FA',
    textMuted: '#8EA3B7',
    accent: '#4DE3FF',
    success: '#79F7B5',
    danger: '#FF8F9F',
    border: '#1E3550',
  },
  space: {
    xs: 6,
    sm: 10,
    md: 16,
    lg: 24,
    xl: 32,
  },
  radius: {
    sm: 10,
    md: 16,
    lg: 24,
  },
} as const;

const failureCopy: Record<PushRegistrationFailureCode, { title: string; hint: string }> = {
  device_not_supported: {
    title: 'Physical Device Required',
    hint: 'Use an EAS development build on a real phone to prove token capture.',
  },
  project_id_missing: {
    title: 'Missing EAS Project ID',
    hint: 'Set EXPO_PUBLIC_EAS_PROJECT_ID before running the flow.',
  },
  permission_denied: {
    title: 'Permission Denied',
    hint: 'Open system settings and enable notifications for this app.',
  },
  network_unavailable: {
    title: 'Network Unavailable',
    hint: 'Reconnect internet and retry token fetch.',
  },
  token_fetch_failed: {
    title: 'Token Fetch Failed',
    hint: 'Re-check EAS linkage, then retry with stable network access.',
  },
};

export default function App() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [result, setResult] = useState<PushRegistrationResult | null>(null);

  const statusTone = useMemo(() => {
    if (!result) {
      return theme.color.textMuted;
    }

    return result.ok ? theme.color.success : theme.color.danger;
  }, [result]);

  const runRegistration = async () => {
    setIsRegistering(true);

    try {
      const next = await registerForExpoPushToken();
      setResult(next);
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>EXPO NOTIFICATIONS STARTER</Text>
          <Text style={styles.title}>Permission → Token Proof</Text>
          <Text style={styles.subtitle}>
            Single-screen validation for development-build push token capture with explicit, typed
            failure states.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Ordered Flow</Text>
          <Text style={styles.cardBody}>1) Physical device check</Text>
          <Text style={styles.cardBody}>2) EAS project ID resolve</Text>
          <Text style={styles.cardBody}>3) Android channel setup</Text>
          <Text style={styles.cardBody}>4) Permission grant</Text>
          <Text style={styles.cardBody}>5) Expo push token fetch</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          disabled={isRegistering}
          onPress={runRegistration}
          style={({ pressed }) => [
            styles.button,
            pressed && !isRegistering ? styles.buttonPressed : null,
            isRegistering ? styles.buttonDisabled : null,
          ]}
        >
          {isRegistering ? (
            <View style={styles.buttonBusyRow}>
              <ActivityIndicator color={theme.color.background} />
              <Text style={styles.buttonText}>Running registration…</Text>
            </View>
          ) : (
            <Text style={styles.buttonText}>Capture Expo Push Token</Text>
          )}
        </Pressable>

        <View style={styles.resultCard}>
          <Text style={styles.cardTitle}>Result</Text>
          {!result ? (
            <Text style={styles.placeholderText}>
              No run yet. Execute on a physical-device development build for meaningful proof.
            </Text>
          ) : result.ok ? (
            <>
              <Text style={[styles.statusText, { color: statusTone }]}>SUCCESS</Text>
              <Text style={styles.metaText}>Platform: {result.platform}</Text>
              <Text style={styles.metaText}>Permission: {result.permissionStatus}</Text>
              <Text style={styles.metaText}>Project ID: {result.projectId}</Text>
              <View style={styles.tokenBox}>
                <Text style={styles.tokenLabel}>Expo Push Token</Text>
                <Text selectable style={styles.tokenValue}>
                  {result.token}
                </Text>
              </View>
            </>
          ) : (
            <>
              <Text style={[styles.statusText, { color: statusTone }]}>FAILURE • {result.code}</Text>
              <Text style={styles.metaText}>{failureCopy[result.code].title}</Text>
              <Text style={styles.metaText}>{result.message}</Text>
              <Text style={styles.metaHint}>{failureCopy[result.code].hint}</Text>
              {result.detail ? <Text style={styles.metaHint}>Detail: {result.detail}</Text> : null}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.color.background,
  },
  content: {
    padding: theme.space.lg,
    paddingBottom: theme.space.xl,
    gap: theme.space.md,
  },
  hero: {
    backgroundColor: theme.color.panel,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.color.border,
    padding: theme.space.lg,
    gap: theme.space.sm,
  },
  eyebrow: {
    color: theme.color.accent,
    letterSpacing: 1.4,
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    color: theme.color.text,
    fontSize: 30,
    lineHeight: 34,
    fontWeight: '800',
  },
  subtitle: {
    color: theme.color.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  card: {
    backgroundColor: theme.color.panelAlt,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.color.border,
    padding: theme.space.md,
    gap: theme.space.xs,
  },
  cardTitle: {
    color: theme.color.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: theme.space.xs,
  },
  cardBody: {
    color: theme.color.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  button: {
    borderRadius: theme.radius.md,
    backgroundColor: theme.color.accent,
    paddingVertical: 14,
    paddingHorizontal: theme.space.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: {
    opacity: 0.9,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonBusyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
  },
  buttonText: {
    color: theme.color.background,
    fontSize: 15,
    fontWeight: '800',
  },
  resultCard: {
    backgroundColor: theme.color.panel,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.color.border,
    padding: theme.space.md,
    gap: theme.space.xs,
  },
  placeholderText: {
    color: theme.color.textMuted,
    lineHeight: 20,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  metaText: {
    color: theme.color.text,
    fontSize: 13,
    lineHeight: 19,
  },
  metaHint: {
    color: theme.color.textMuted,
    fontSize: 13,
    lineHeight: 19,
  },
  tokenBox: {
    marginTop: theme.space.sm,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.color.border,
    backgroundColor: theme.color.background,
    padding: theme.space.sm,
    gap: theme.space.xs,
  },
  tokenLabel: {
    color: theme.color.textMuted,
    fontSize: 12,
    letterSpacing: 0.4,
    fontWeight: '700',
  },
  tokenValue: {
    color: theme.color.text,
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Courier',
  },
});
