# PickApp Driver

The PickApp app for taxi drivers in Nigeria. Drivers sign up with WhatsApp, get their identity and vehicle verified, then take calls from passengers at the airport or nearby. Passengers can't book in the app: they call, and the two agree the pickup between themselves.

Built with React Native and Expo (SDK 58), from the [Figma designs](https://www.figma.com/design/GHRwoSRNUhxrYmxgdLk5SS?node-id=2-2).

## Run it

You need Node 22 or later.

```bash
npm install
npm start
```

Then scan the QR code with Expo Go on your phone, or press `w` to open the app in a browser. Expo Go has to support SDK 58.

| Command | What it does |
| --- | --- |
| `npm run ios` / `npm run android` | Opens the app in a simulator or emulator |
| `npm test` | Runs the tests for the sign-up, checking, listing, vehicle and report rules |
| `npm run typecheck` | Checks the types |
| `npm run lint` | Checks the code style |

## What is sample data

There is no backend yet, so nothing leaves the phone and closing the app resets it.

- **WhatsApp code:** any 6 digits are accepted. No message is sent.
- **Documents and airport permits:** the buttons add a sample file with a pretend upload. The camera and file picker are not connected for these.
- **Licence, selfie, profile and vehicle photos:** these use the phone's real camera or photo picker, and stay on the phone. In a browser the shutter button adds a sample picture instead.
- **Terms and Privacy Policy:** the sign-up screen mentions them, but they are not written yet. Link them before release.
- **Pictures:** the driver, car and vehicle photos in `assets/images` were made with AI. The map on the home screen is a drawing.
- **Checking:** one document is approved every two seconds, then the insurance photo is turned down, so every screen can be seen.
- **Calls, reviews, ratings, notifications and expiry dates:** made up, in `src/data/sample.ts`.
- **Reports:** kept in memory only. Nobody receives them yet.
- **Subscription:** no payment is taken. The price and the length of the free trial aren't decided, so `plans` in `src/data/sample.ts` has them as `null`. A verified driver without a plan can't go available.
- **Notifications:** the list and the settings work, but nothing is sent to the phone, WhatsApp or email.
- **Your phones:** the second phone is made up.
- **Extra vehicles:** a second vehicle is approved after six seconds.

The driver's location is real. The app asks for it when the driver goes available with "Show me to people nearby" on, follows it only while the app is open, and stops when they hide. It isn't sent anywhere until there is a backend.
- **Support number:** `SUPPORT_NUMBER` in `src/data/sample.ts` is a placeholder. Change it before release.

## Where things are

| Folder | Contents |
| --- | --- |
| `src/app` | One file per screen (Expo Router) |
| `src/components` | Shared parts: buttons, rows, icons, number pad |
| `src/state` | Driver state and the rules around it |
| `src/models.ts` | The shapes of the data, named as in the backend plan |
| `src/data` | Sample data |
| `src/theme.ts` | Colours, fonts and text styles from Figma |
