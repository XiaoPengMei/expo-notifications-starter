# expo-notifications-starter

Deliberately small Expo + TypeScript starter built to prove one end-to-end **permission → Expo push token** path in a **physical-device development build**, with explicit typed failure states.

## Scope

- Single-screen demo (`App.tsx`)
- One registration helper (`src/registerForPushToken.ts`)
- `expo-notifications` plugin wiring in `app.config.ts`
- Explicit `extra.eas.projectId` handling
- Failure-state normalization for:
  - `device_not_supported`
  - `project_id_missing`
  - `permission_denied`
  - `network_unavailable`
  - `token_fetch_failed`

## Quick start

1. Install dependencies:

   ```bash
   npm install
   ```

2. Provide EAS project id (recommended via env):

   ```bash
   export EXPO_PUBLIC_EAS_PROJECT_ID="your-eas-project-id"
   ```

3. Build and install a development build on a physical device (not Expo Go). This repo includes `expo-dev-client` for that path:

   ```bash
   eas build --profile development --platform ios
   # or
   eas build --profile development --platform android
   ```

4. Launch app, tap **Capture Expo Push Token**, and observe success/failure details on screen.

## Why this is intentionally narrow

This starter proves token capture readiness only. It does **not** include push delivery backend, inbox UI, topic routing, or multi-screen flows.

## Verification commands

```bash
npm run typecheck
npm run config:check
npx expo export --platform ios --platform android
```

## Runtime notes

- Simulators/emulators can trigger `device_not_supported`.
- Missing any resolved project ID (`EXPO_PUBLIC_EAS_PROJECT_ID`, `EAS_PROJECT_ID`, or `extra.eas.projectId`) triggers `project_id_missing`.
- Android notification channel setup is executed before token fetch.
- Network outages are surfaced as `network_unavailable`.
