import React from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/google-sans-flex/rond.css";
import "./index.css";
import { Capacitor } from "@capacitor/core";
import App from "./App.jsx";
createRoot(document.getElementById("root")).render(<React.StrictMode><App /></React.StrictMode>);

// Version web installable : ouverture hors connexion (l'APK et le fichier PC n'en ont pas besoin)
if ("serviceWorker" in navigator && location.protocol.startsWith("http") && !Capacitor.isNativePlatform()) {
  navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).catch(() => {});
}
