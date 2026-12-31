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
| `npm test` | Runs the tests for the driver rules and for the connection to the backend |
| `npm run typecheck` | Checks the types |
| `npm run lint` | Checks the code style |

## Connect it to the backend

Without a backend address the app runs on sample data, which is good for looking at the screens. To use the real [PickApp backend](https://github.com/vodiahco/pickapp-be):

1. Start the backend as its README describes, with `npm run seed` for the cities and airports.
2. Copy `.env.example` to `.env.local` and set `EXPO_PUBLIC_API_URL`.
3. Restart with `npm start -- --clear`.

On a phone, `localhost` is the phone itself. Use your computer's address on the same Wi-Fi instead, such as `http://192.168.1.20:4000`, both here and as `PUBLIC_URL` in the backend's `.env`, because uploads use that one. In a browser, the backend's `CORS_ORIGINS` has to include the app's address.

In the backend's test mode no WhatsApp message is sent, and the app shows the code on the screen. A new driver is only approved once someone approves each item in the backend's admin API.

What to know about the connected app:

- **Logging in:** the session is kept in the phone's secure storage. In a browser it is in `localStorage`, which is only meant for development.
- **Photos** are turned into JPEGs of at most 2000 pixels before they are sent. Documents can also be PDFs.
- **Location:** sent while the driver is available and shown to people nearby, only with the app open. The backend keeps a history of it.
- **Calls, reviews and notifications:** the newest 50 of each.
- **Push notifications** aren't set up yet, so nothing shows on the lock screen. The backend uses WhatsApp or email instead.
- **Reports:** the app only remembers which calls and reviews were reported until it is closed.

## Sample version

- **WhatsApp code:** any 6 digits are accepted. No message is sent.
- **Documents and airport permits:** the buttons add a sample file with a pretend upload.
- **Photos:** these use the phone's real camera or photo picker, and stay on the phone. In a browser the shutter button adds a sample picture instead.
- **Checking:** one document is approved every second and a half, then the insurance photo is turned down, so every screen can be seen. A second vehicle is approved after six seconds.
- **Subscription:** it starts by itself 15 seconds after a driver is verified.
- **Everything else** is in `src/data/sample.ts`. Closing the app resets it.

## Before release

- **Terms and Privacy Policy:** the sign-up screen mentions them, but they are not written yet. The policy has to cover the location history.
- **Support number:** `SUPPORT_NUMBER` in `src/data/sample.ts` is a placeholder.
- **Subscription:** drivers pay monthly with Paystack on a PickApp web page. The app shows only the status, with no price, pay button or link to pay, because Apple doesn't allow those for this kind of subscription ([its guidelines](https://developer.apple.com/app-store/review/guidelines/#in-app-purchase), section 3.1.1). It shows nothing about payments while the backend has them turned off.
- **Pictures:** the driver, car and vehicle photos in `assets/images` were made with AI. The map on the home screen is a drawing.

## Where things are

| Folder | Contents |
| --- | --- |
| `src/app` | One file per screen (Expo Router) |
| `src/components` | Shared parts: buttons, rows, icons, number pad |
| `src/state` | The driver, the rules around them, and `store.ts`, which every change goes through |
| `src/api` | Talks to the backend and turns its replies into the app's own shapes |
| `src/models.ts` | The shapes of the data |
| `src/data` | Sample data |
| `src/theme.ts` | Colours, fonts and text styles from Figma |
