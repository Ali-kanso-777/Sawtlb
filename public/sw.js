// Service worker: keeps a copy of the app itself so it opens without internet.
// Songs saved with the download button are stored separately by the app.
const CACHE = "sawtlb-app-v1";
const CORE = [
  "/",
  "/manifest.json",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
];

async function precache() {
  const cache = await caches.open(CACHE);
  await cache.addAll(CORE);

  // Find the page's scripts, styles and fonts, and keep those too.
  const page = await cache.match("/");
  const html = await page.text();
  const assets = new Set(html.match(/\/_next\/static\/[^"'\s\\)<>]+/g) || []);

  for (const path of [...assets]) {
    if (!path.endsWith(".css")) continue;
    const css = await (await fetch(path)).text();
    for (const match of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      if (match[1].startsWith("data:")) continue;
      assets.add(new URL(match[1], new URL(path, self.location.origin)).pathname);
    }
  }

  await Promise.allSettled([...assets].map((path) => cache.add(path)));
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

async function saveCopy(key, response) {
  if (response.ok) {
    const cache = await caches.open(CACHE);
    await cache.put(key, response.clone());
  }
  return response;
}

// Newest page when online; saved page if the network is down or very slow.
async function loadPage(request) {
  const network = fetch(request).then((response) => saveCopy("/", response));
  const timeout = new Promise((resolve) => setTimeout(resolve, 4000));
  try {
    const first = await Promise.race([network, timeout]);
    if (first?.ok) return first;
  } catch {
    // Offline: fall through to the saved copy.
  }
  return (await caches.match("/")) || network;
}

async function cacheFirst(request) {
  return (await caches.match(request)) || fetch(request).then((response) => saveCopy(request, response));
}

async function networkFirst(request) {
  try {
    return await fetch(request).then((response) => saveCopy(request, response));
  } catch (error) {
    const copy = await caches.match(request);
    if (copy) return copy;
    throw error;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || request.headers.has("range")) return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/demo-audio/")) return;

  if (request.mode === "navigate") {
    if (url.pathname === "/") event.respondWith(loadPage(request));
  } else if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request));
  } else if (url.pathname.startsWith("/icons/") || url.pathname === "/manifest.json") {
    event.respondWith(networkFirst(request));
  }
});
