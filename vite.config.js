import { createHash } from "node:crypto";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Version web : garde tous les fichiers de l'app sur l'appareil pour qu'elle s'ouvre hors connexion.
// Une nouvelle version se télécharge en arrière-plan puis prend la main tout de suite (voir main.jsx).
function offline() {
  return {
    name: "rota-offline",
    apply: "build",
    generateBundle(_, bundle) {
      const files = Object.keys(bundle).filter((f) => f !== "index.html" && !/\.woff2$/.test(f));
      const fonts = Object.keys(bundle).filter((f) => /google-sans-flex-latin(-ext)?-.*\.woff2$/.test(f));
      const list = ["./", ...files, ...fonts, "manifest.webmanifest", "icon-192.png", "icon-512.png"];
      const html = bundle["index.html"] ? String(bundle["index.html"].source) : "";
      const version = createHash("sha256").update(list.join() + html).digest("hex").slice(0, 12);
      this.emitFile({
        type: "asset",
        fileName: "sw.js",
        source: `const CACHE = "rota-app-${version}";
const FILES = ${JSON.stringify(list)};
self.addEventListener("install", (e) =>
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()))
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith("rota-app-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
);
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const key = e.request.mode === "navigate" ? "./" : e.request;
  e.respondWith(caches.open(CACHE).then((c) => c.match(key, { ignoreVary: true })).then((r) => r || fetch(e.request)));
});
`,
      });
    },
  };
}

export default defineConfig({ plugins: [react(), offline()], base: "" });
