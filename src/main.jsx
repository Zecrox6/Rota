import React from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/google-sans-flex/rond.css";
import "./index.css";
import { Capacitor } from "@capacitor/core";
import App from "./App.jsx";
createRoot(document.getElementById("root")).render(<React.StrictMode><App /></React.StrictMode>);

// Version web installable : ouverture hors connexion (l'APK et le fichier PC n'en ont pas besoin)
if ("serviceWorker" in navigator && location.protocol.startsWith("http") && !Capacitor.isNativePlatform()) {
  const sw = navigator.serviceWorker;
  const opened = Date.now();
  const hadVersion = !!sw.controller; // faux à la toute première ouverture : rien à remplacer
  let reloading = false;
  const busy = () => /^(INPUT|TEXTAREA)$/.test((document.activeElement && document.activeElement.tagName) || "") || !!document.querySelector("[data-overlay]");
  const reload = () => {
    if (reloading) return;
    reloading = true;
    location.reload();
  };
  sw.addEventListener("controllerchange", () => {
    if (!hadVersion) return;
    // À peine ouverte et rien en cours de saisie : on passe à la nouvelle version tout de suite.
    // Sinon un message le propose, et ça se fait seul dès que l'app passe en arrière-plan.
    if (Date.now() - opened < 10000 && !busy()) return reload();
    window.dispatchEvent(new CustomEvent("rota-update", { detail: reload }));
    document.addEventListener("visibilitychange", () => document.hidden && !busy() && reload());
  });
  sw.register("./sw.js", { updateViaCache: "none" })
    .then((reg) => {
      const check = () => !document.hidden && reg.update().catch(() => {});
      document.addEventListener("visibilitychange", check);
      setInterval(check, 30 * 60000);
    })
    .catch(() => {});
}
