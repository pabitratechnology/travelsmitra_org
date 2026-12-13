# Travels Mitra — Android / Mobile App (React Native + Expo)

Native mobile companion for **Travels Mitra**, connected directly to the NestJS backend (`/api/v1`).

## Features
- **Home**: Hero search, Odisha & India quick destinations, live featured hotels, partner CTA.
- **Hotels & Resorts**: Live search, pull-to-refresh, hotel details, room categories, and free hotel enquiry form.
- **Weddings & Events**: Live partner venues & packages from `/hotels/events/marketplace`.
- **Guest Registration & Login**: Email/password login + Customer signup with **Email OTP verification**.
- **Business Owner Registration & Portal**: Full hotel partner onboarding with GST/PAN/address + Email OTP, plus **Partner Dashboard** (approval status, commission rate, registered business profile, listed properties, enquiries).
- **Separate Support Desks**: Guest Support & Priority Partner Support (emails admin + requester).

## Run on Android
1. Make sure the backend is running in `../backend` (`npm run start:dev`, port `4000`).
2. Install dependencies:
   ```bash
   cd mobile
   npm install
   ```
3. Start Expo:
   ```bash
   npx expo start --android
   ```
   - **Android Emulator** automatically connects to `http://10.0.2.2:4000/api/v1`.
   - **Physical Android Phone (Expo Go on same Wi-Fi)**: set your PC LAN IP before starting:
     ```powershell
     $env:EXPO_PUBLIC_API_URL="http://192.168.X.X:4000/api/v1"; npx expo start
     ```

## Build Standalone Android APK (EAS)
```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```
