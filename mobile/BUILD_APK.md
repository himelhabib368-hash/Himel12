# APK build quick steps

1. Set API_URL in App.js to a reachable HTTPS backend URL for release builds.
2. `npm install`
3. `npx eas-cli login`
4. `npx eas-cli build:configure`
5. `npx eas-cli build --platform android --profile preview`

For local testing, use `npx expo start` first. Do not ship a production app pointing at a development computer IP.
