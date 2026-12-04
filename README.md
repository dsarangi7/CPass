# BorderPass

BorderPass prepares reusable traveller and journey details for mainland China arrivals. The app runs on iOS and Android. It keeps profiles, household groups, trips and user-entered confirmation references in a local SQLCipher database. SecureStore holds the database key. Device authentication unlocks the UI. Opening the NIA website and copying a field are explicit user actions.

## Development

Use Node 24 and npm 11. From the project directory, run `npm ci`, `npm run typecheck` and `npm test`. Run `npx expo export --platform all` to bundle the JavaScript for both platforms.

A native development build is required for SQLCipher and OCR. With a configured Android SDK and device, run `npx expo run:android`. On macOS with Xcode and CocoaPods, run `npx expo run:ios --device`. Use a device with a passcode. After installation, run `npm start` for Metro. Rebuild the development client when native dependencies or config plugins change.

The scanner reads TD3 passport MRZ lines using Apple Vision or Google ML Kit and checks the document, birth, expiry, optional-data and composite digits. Android OCR uses the Play Services recognition model, whose first installation can require connectivity. Manual entry works independently. Dates inferred from a two-digit year require visual confirmation. Temporary photos are deleted after processing.

## Scope and verification

The supplied project brief ends during section 11. The original `China Arivals app.txt` is preserved byte-for-byte. It ends inside the header’s Split button. The fragment contains bilingual branding, an empty profile selector, compact-mode controls, copy feedback, dark-theme styles and print styles. It contains no traveller schema, arrival-card fields, persistence logic or working event handlers. BorderPass implements these workflows independently with native controls. Wallet entries store confirmation references entered by the user. A prepared journey does not submit an immigration form.

The official NIA website returned HTTP 403 in the onboarding environment. Guidance remains undetermined across traveller categories pending dated verification. Ports in the route configuration are itinerary suggestions. Official dropdown values and exemptions require confirmation from the NIA before activation.

Before release, exercise camera capture, low-quality scans, SQLCipher reopen, background locking, device authentication, deletion, clipboard and offline use on real devices. Time a repeat journey from the unlocked Home screen through confirmation on a small phone.

For the provisioned Codex Linux machine, run `bash scripts/cloud-android-setup.sh` to refresh Android tools. Generate the local native project with `npx expo prebuild --platform android --no-install`, then run `python3 scripts/cloud-android-build.py` for the ARM64 debug build. The helper uses the environment's HTTPS proxy, system Java trust store and workspace-local SDK.
