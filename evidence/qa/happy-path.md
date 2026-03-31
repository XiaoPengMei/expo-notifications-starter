# QA happy path

## Preconditions

- Physical iOS/Android device
- Development build installed (EAS profile: `development`)
- Valid `EXPO_PUBLIC_EAS_PROJECT_ID`
- Internet available

## Steps

1. Launch app.
2. Tap **Capture Expo Push Token**.
3. Grant notification permission when prompted.

## Expected

- Status shows `SUCCESS`.
- Screen displays:
  - platform
  - permission status (`granted`)
  - resolved project id
  - non-empty Expo push token string

## Evidence to capture

- Record the actual device/platform used.
- Save one screenshot showing the success state and non-empty token.
