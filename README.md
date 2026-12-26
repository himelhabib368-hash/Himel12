# HIMEL AI — Android starter

A runnable MVP starter for a Bengali/English AI chat app.

## Stack
- Mobile: Expo + React Native (Android)
- Backend: Node.js + Express
- AI: Google Gemini API (use a model available to your account/free tier)
- Optional next step: Supabase Auth + Postgres for accounts and synced chat history

## 1) Run the backend
1. Install Node.js 20+
2. `cd backend && npm install`
3. Copy `.env.example` to `.env` and add your Gemini API key.
4. `npm run dev`

The API key stays on the server. Do not put it in the Android app.

## 2) Run the Android app
1. Install Node.js 20+ and Expo Go, or Android Studio.
2. `cd mobile && npm install`
3. Edit `mobile/App.js`: set `API_URL` to your computer's LAN IP, e.g. `http://192.168.1.10:8787`.
   - Android emulator: `http://10.0.2.2:8787`
   - Physical phone: phone and computer must be on the same Wi-Fi.
4. `npx expo start`
5. Press `a` for Android emulator, or scan the QR code with Expo Go.

## 3) Build an APK
For a cloud APK build:
1. `cd mobile`
2. `npx eas-cli build:configure`
3. `npx eas-cli build --platform android --profile preview`
4. Download the APK from the EAS build page.

You need an Expo account. EAS build may have usage limits or paid tiers.

## Important
- A free API tier has quotas, rate limits, and model availability restrictions; these can change.
- Never promise ChatGPT-level intelligence from a prompt alone. Quality depends on the selected model, context window, system prompt, and backend.
- This starter implements chat only. Image generation, voice, file/PDF analysis, web search, login, cloud history, subscriptions, and moderation are separate integrations.
- Add authentication, rate limiting, abuse protection, logging, privacy policy, and secure storage before public release.
