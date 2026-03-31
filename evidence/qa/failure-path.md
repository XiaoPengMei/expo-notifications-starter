# QA failure path

## `device_not_supported`

- Run on simulator/emulator or unsupported environment.
- Expected: failure code shown with physical-device requirement hint.

## `project_id_missing`

- Remove `EXPO_PUBLIC_EAS_PROJECT_ID` and ensure no fallback in config extra.
- Expected: failure code shown with project-id setup guidance.

## `permission_denied`

- Deny notification permission request.
- Expected: failure code shown with settings recovery hint.

## `network_unavailable`

- Disable network and trigger token capture.
- Expected: failure code shown with reconnect guidance.

## `token_fetch_failed`

- Keep device/network available but force token fetch failure (e.g., invalid project linkage).
- Expected: failure code shown with raw detail text if available.

## Evidence to capture

- Record which failure code was exercised.
- Save one screenshot per demonstrated failure state when validating on device/simulator.
