# Engum Taxi — React Native (Expo SDK 58)

Clean-room React Native ride-hailing app implementing the full feature set mapped from our static architecture blueprint, built with **Expo SDK 58**, **TypeScript**, **Expo Router**, **Zustand**, **AsyncStorage**, **expo-location**, and **react-native-svg**.

## Features Included
- **Onboarding & Auth:** 3-slide carousel, mobile OTP login with resend countdown (demo OTP: `1234`), profile setup (name, email, gender), and optional SOS contact
- **Home Map & Hub:** Zero-API-key stylized vector map (`EngumTaxiMap`) with city zone polygons (`Coimbatore`, `Chennai`, `Madurai`, `Trichy`, `Salem`), airport/rail/mall pickup hubs, nearby simulated cabs, GPS locator, city switcher, phone booking fallback, notifications bell, active ride banner, and SOS button
- **Location Search & Multi-Stop:** Pickup/drop swap, up to 3 intermediate stops with Up/Down reordering, ray-casting geofence validation, pickup-hub gate snapping, favorites & recents
- **Cab Selection & Fare Sheet:** `Local`, `Auto`, `Bike`, `Rental` (2h/4h/8h/12h), `Outstation` (One-Way / Round-Trip), vehicles (`Book Any`, `Mini EV`, `Sedan`, `Engum Pink`, `SUV`, `SUV Plus`, `Traveller`, `Auto`, `Bike`), Personal/Corporate profile switch with remarks, Book For Someone Else, Schedule Later, Engum Coins auto-redeem toggle, coupons (`ENGUM50`, `FIRST100`, `ECO20`), payment selector, and text + simulated voice note
- **Live Ride Tracking:** `SEARCHING → ASSIGNED → ARRIVING → OTP_VERIFY → IN_PROGRESS → COMPLETED / CANCELLED`, live moving driver marker, 4-digit OTP, Switch to Cash, Share Trip link, Try Another Vehicle while searching, Find Another Driver, Call Request Reasons, Cancel Reasons, SOS modal, and in-app Driver Chat
- **In-App Driver Chat:** Threaded messages, delivery ticks, quick-reply chips, and simulated voice notes
- **Booking Details & Rating:** Full fare breakdown, CO₂ & Coins summary, email invoice simulation, dynamic rating tags & feedback
- **Wallet, Engum Club & Help Center:** Wallet top-up + filtered transaction ledger, Engum Club tier progress + coin history, FAQs accordion, Support Tickets + threaded replies, Notifications center, About + Festival Icon Themes + Removal Feedback

## Running Locally
```powershell
cd D:\Engum_taxi\engum-taxi
npm start     # Scan QR with Expo Go (Android / iOS)
npm run web   # Launch in browser
```
Demo OTP: **`1234`** • Promo Codes: **`ENGUM50`**, **`FIRST100`**, **`ECO20`**.
