import type { ExpoConfig } from "expo/config";
import { version } from "./package.json";

/** The real site. For testing on this PC: TARAZU_SERVER=http://localhost:3000 */
const server = process.env.TARAZU_SERVER ?? "https://tarazuapp.com";

/** 1.2.3 becomes 10203. Android needs a number that only grows. */
const [major, minor, patch] = version.split(".").map(Number) as [number, number, number];

const plex = (weight: string) => `node_modules/@expo-google-fonts/ibm-plex-sans/${weight}/IBMPlexSans_${weight}.ttf`;
const nastaliq = (weight: string) => `node_modules/@expo-google-fonts/noto-nastaliq-urdu/${weight}/NotoNastaliqUrdu_${weight}.ttf`;

const config: ExpoConfig = {
  name: "Tarazu",
  slug: "tarazu",
  version,
  scheme: "tarazu",
  orientation: "portrait",
  userInterfaceStyle: "light",
  icon: "./assets/icon.png",
  extra: { server, supportsRTL: true },
  android: {
    // Never change this. It is how a phone knows that a new file is the same app.
    package: "com.tarazuapp",
    versionCode: major * 10_000 + minor * 100 + patch,
    adaptiveIcon: { foregroundImage: "./assets/icon-front.png", monochromeImage: "./assets/icon-one-colour.png", backgroundColor: "#ffffff" },
    // The phone's own backup must not copy a shop's data to someone's Google account.
    allowBackup: false,
    permissions: ["android.permission.BLUETOOTH_CONNECT", "android.permission.BLUETOOTH"],
    blockedPermissions: ["android.permission.RECORD_AUDIO", "android.permission.READ_EXTERNAL_STORAGE", "android.permission.WRITE_EXTERNAL_STORAGE", "android.permission.SYSTEM_ALERT_WINDOW"],
  },
  plugins: [
    ["expo-router", { root: "./src/app" }],
    ["expo-splash-screen", { image: "./assets/splash.png", imageWidth: 160, backgroundColor: "#ffffff" }],
    ["expo-font", { fonts: [plex("400Regular"), plex("500Medium"), plex("600SemiBold"), plex("700Bold"), nastaliq("400Regular"), nastaliq("700Bold")] }],
    ["expo-sqlite", { useSQLCipher: true }],
    ["expo-secure-store", { configureAndroidBackup: false }],
    ["expo-camera", { recordAudioAndroid: false, cameraPermission: "Tarazu uses the camera to scan barcodes." }],
    ["expo-image-picker", { microphonePermission: false }],
    ["expo-notifications", { icon: "./assets/icon-one-colour.png", color: "#161b1a" }],
    ["expo-build-properties", { android: { usesCleartextTraffic: server.startsWith("http://"), enableMinifyInReleaseBuilds: true, enableShrinkResourcesInReleaseBuilds: true, buildArchs: process.env.TARAZU_ARCHS?.split(",") } }],
    "expo-localization",
    "expo-background-task",
    "@react-native-community/datetimepicker",
    "./plugins/look.js",
    "./plugins/short-paths.js",
    "./plugins/signing.js",
  ],
  // The short names in tsconfig.json are for the types. metro.config.js finds the real files.
  experiments: { typedRoutes: true, reactCompiler: false, tsconfigPaths: false },
};

export default config;
