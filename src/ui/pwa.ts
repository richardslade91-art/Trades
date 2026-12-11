/**
 * In the Pocket (v1.33): installable PWA + offline cache.
 * Presentation only — nothing here is read by the sim, no save
 * field changes, and a career plays byte-identically installed,
 * in a tab, online or off (proven in docs/balance.md).
 *
 * Everything ships as text because the GitHub connector channel
 * is text-only: the manifest, service worker and SVG icon are
 * built from the strings below, and the PNG icons ride as base64
 * in pwaIcons.ts. The Vite plugin in vite.config.ts emits them
 * as real files into dist/ at build time — manifest.webmanifest,
 * sw.js, icon-192.png, icon-512.png, icon-maskable-512.png,
 * icon.svg — beside index.html, so every path stays relative and
 * the game installs from any folder, including the GitHub Pages
 * project site at /Trades/.
 *
 * The save already lives in localStorage, so offline play needs
 * no new storage: cache the shell and the career is simply there.
 * There is still no cloud save and no push service; installing
 * does not change either, and the settings copy says so.
 */

/** Injected from package.json "version" by the Vite define in
 * vite.config.ts, so the service-worker cache name can never go
 * stale silently. The fallback covers vite.config.ts itself,
 * which imports this module outside the define's reach and passes
 * the version to serviceWorkerSource explicitly. */
declare const __APP_VERSION__: string;
export const APP_VERSION: string =
  typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "0.0.0";

/** Act I palette anchors (styles.css --bg / --accent). */
export const THEME_COLOUR = "#14181d";
export const ACCENT_COLOUR = "#ff8a1f";

/** Versioned cache: every release gets a fresh cache, the old
 * one is deleted on activate, and no build can strand a player. */
export const cacheName = (version: string): string => `trades-idle-v${version}`;

/** App shell precached on install. All relative: the worker's
 * scope is the folder the game was served from. The hashed JS/CSS
 * bundle names are not known here, so they join the cache at
 * runtime on first load (stale-while-revalidate below). */
export const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
] as const;

export function manifestObject(): Record<string, unknown> {
  return {
    name: "Trades Idle",
    short_name: "Trades Idle",
    description:
      "A solo, mobile-first idle RPG about life in the skilled trades — labourer to contractor, one town at a time. Plays offline once installed.",
    lang: "en-CA",
    dir: "ltr",
    // Relative id/start_url/scope: installable from /Trades/ on
    // GitHub Pages or any other folder the static build lands in.
    id: "./",
    start_url: "./",
    scope: "./",
    display: "standalone",
    orientation: "any",
    theme_color: THEME_COLOUR,
    background_color: THEME_COLOUR,
    categories: ["games"],
    icons: [
      { src: "icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      { src: "icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}

export const manifestJson = (): string => JSON.stringify(manifestObject(), null, 2) + "\n";

/** The logo mark as a standalone SVG icon: orange tile, hard hat
 * over framed studs — the same geometry the PNG icons draw. */
export const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <rect width="24" height="24" rx="5.3" fill="${ACCENT_COLOUR}"/>
  <path d="M6.2 15.2a5.8 5.8 0 0 1 4.3-5.6V8.2a1.5 1.5 0 0 1 3 0v1.4a5.8 5.8 0 0 1 4.3 5.6Z" fill="${THEME_COLOUR}"/>
  <rect x="4.4" y="15.2" width="15.2" height="2.4" rx="1.2" fill="${THEME_COLOUR}"/>
  <path d="M7.2 18.6h1.2v2.8H7.2zM11.4 18.6h1.2v2.8h-1.2zM15.6 18.6h1.2v2.8h-1.2zM6.2 21.4h11.6v.8H6.2z" fill="${THEME_COLOUR}"/>
</svg>
`;

/**
 * Service worker source, emitted as sw.js at build time.
 *
 * Strategy, kept deliberately plain:
 * - install: precache the shell (each URL best-effort, so one
 *   missing file never blocks the rest), then skipWaiting.
 * - activate: delete every older trades-idle cache, claim clients.
 *   A new build therefore takes over on the next load at the
 *   latest; the page toasts once that a new version landed.
 * - navigations: network-first (fresh HTML wins), cache fallback
 *   to the shell offline.
 * - same-origin assets (the hashed bundle): stale-while-
 *   revalidate — instant from cache, refreshed behind the scenes.
 * - cross-origin (Google Fonts): cache-first, filled on first
 *   load, so the installed game keeps its type offline too.
 * Only GET, only http(s). Failures fall through to the network
 * error the browser would have shown anyway.
 */
export function serviceWorkerSource(version: string = APP_VERSION): string {
  return `// Trades Idle service worker — v${version} (generated; see src/ui/pwa.ts)
const CACHE = ${JSON.stringify(cacheName(version))};
const SHELL = ${JSON.stringify([...PRECACHE_URLS])};

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => Promise.all(SHELL.map((url) => cache.add(url).catch(() => {}))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("trades-idle-") && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.protocol !== "http:" && url.protocol !== "https:") return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put("./index.html", copy));
          return response;
        })
        .catch(() =>
          caches
            .match("./index.html")
            .then((cached) => cached || caches.match("./"))
            .then((cached) => cached || Response.error()),
        ),
    );
    return;
  }

  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.open(CACHE).then((cache) =>
        cache.match(request).then((cached) => {
          const network = fetch(request)
            .then((response) => {
              if (response.ok) cache.put(request, response.clone());
              return response;
            })
            .catch(() => cached || Response.error());
          return cached || network;
        }),
      ),
    );
    return;
  }

  // Cross-origin (fonts): cache-first, filled on first load.
  event.respondWith(
    caches.open(CACHE).then((cache) =>
      cache.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            cache.put(request, response.clone());
            return response;
          }),
      ),
    ),
  );
});
`;
}

/* ------------------------------------------------------------------ */
/* Install prompt state (pure)                                        */
/* ------------------------------------------------------------------ */

export type InstallState = "button" | "installed" | "manual";

/** What the settings card offers: already installed, a captured
 * beforeinstallprompt to fire, or honest manual instructions. */
export function installState(opts: { hasPrompt: boolean; standalone: boolean }): InstallState {
  if (opts.standalone) return "installed";
  if (opts.hasPrompt) return "button";
  return "manual";
}

/** iOS Safari never fires beforeinstallprompt; its manual route
 * (Share → Add to Home Screen) differs from Android's menu. */
export function isIos(userAgent: string, maxTouchPoints = 0): boolean {
  return (
    /iPad|iPhone|iPod/.test(userAgent) ||
    // iPadOS reports as a Mac; touch points give it away.
    (/Macintosh/.test(userAgent) && maxTouchPoints > 1)
  );
}

/** Running as an installed app (home-screen launch), either the
 * standard display-mode or iOS Safari's navigator.standalone. */
export function isStandalone(): boolean {
  try {
    if (typeof window === "undefined") return false;
    if (window.matchMedia?.("(display-mode: standalone)").matches) return true;
    return (window.navigator as { standalone?: boolean }).standalone === true;
  } catch {
    return false;
  }
}

/** The slice of beforeinstallprompt the game uses. */
export interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/* ------------------------------------------------------------------ */
/* Registration (browser wrapper, silent on any failure)              */
/* ------------------------------------------------------------------ */

export interface ServiceWorkerHooks {
  /** A worker is active: the offline cache is ready. */
  onReady?: () => void;
  /** A newer build took over an already-controlled page. */
  onUpdate?: () => void;
}

/**
 * Register ./sw.js beside the page (scope: this folder). Guarded
 * to secure contexts — https, or localhost for preview — and
 * feature-detected; every failure is silent, because the game
 * must play exactly the same where service workers cannot run
 * (dev server, file://, an old browser).
 */
export function registerServiceWorker(hooks: ServiceWorkerHooks = {}): void {
  try {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    const { protocol, hostname } = window.location;
    const secure =
      protocol === "https:" || hostname === "localhost" || hostname === "127.0.0.1";
    if (!secure) return;
    const hadController = !!navigator.serviceWorker.controller;
    let updateFired = false;
    const fireUpdate = (): void => {
      if (!hadController || updateFired) return;
      updateFired = true;
      hooks.onUpdate?.();
    };
    navigator.serviceWorker.addEventListener("controllerchange", fireUpdate);
    void navigator.serviceWorker
      .register("./sw.js", { scope: "./" })
      .then((registration) => {
        if (registration.active) hooks.onReady?.();
        if (registration.waiting && hadController) fireUpdate();
        registration.addEventListener("updatefound", () => {
          const worker = registration.installing;
          if (!worker) return;
          worker.addEventListener("statechange", () => {
            if (worker.state === "activated") hooks.onReady?.();
            if (worker.state === "installed" && hadController) fireUpdate();
          });
        });
        return navigator.serviceWorker.ready;
      })
      .then(() => hooks.onReady?.())
      .catch(() => {
        /* No worker, no drama: the tab game is the whole game. */
      });
  } catch {
    /* Registration is an enhancement, never a requirement. */
  }
}
