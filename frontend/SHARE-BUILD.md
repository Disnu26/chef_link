# Share ChefLink with a friend (EAS build)

## Project linked

- **Expo project:** [@disnu26/cheflink](https://expo.dev/accounts/disnu26/projects/cheflink)
- **Project ID:** `86eb5358-2815-4149-931e-00a26f2df4d7` (already in `app.json`)

Push notifications and EAS builds use this ID.

---

## Android APK (easiest for friends)

Run these in **PowerShell** from `D:\my_prod\frontend`:

### 1. One-time: Android signing (interactive)

```powershell
cd D:\my_prod\frontend
npx eas-cli credentials:configure-build -p android -e preview
```

When prompted:

- **Generate a new Android Keystore?** → **Yes**
- Let Expo store credentials on their servers (default)

### 2. Start the build (~10–20 min, cloud)

```powershell
npx eas-cli build --platform android --profile preview
```

Or:

```powershell
npm run build:android
```

### 3. Share with your friend

1. Open https://expo.dev/accounts/disnu26/projects/cheflink/builds
2. Open the finished **preview** build
3. Copy the **Install** / **Download APK** link
4. Send the link (WhatsApp, email, etc.)

**Friend installs on Android:**

1. Open the link on their phone
2. Download the APK
3. Allow **Install unknown apps** if Android asks
4. Install and open **ChefLink**

`.env` values (`EXPO_PUBLIC_*`) are baked into the build at compile time — your current Supabase/Razorpay/Cloudinary config is included.

---

## iPhone (harder)

iOS builds need an **Apple Developer account** ($99/year) and usually **TestFlight** to share with friends. If you only need a quick demo, use **Android APK** above.

---

## After changing `.env`

Rebuild and send a new APK link:

```powershell
npm run build:android
```
