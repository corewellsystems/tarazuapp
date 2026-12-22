/*
 * Lets the sale screen open without internet.
 *
 * It keeps three things on the device: the program files, the last sale screen,
 * and item pictures. Every other page always comes from the server, so nobody
 * sees an old balance or report by mistake. Bills made without internet are kept
 * by src/lib/outbox.ts, not here.
 */
const files = "tarazu-files-v1";
const pages = "tarazu-pages-v1";
const pictures = "tarazu-pictures-v1";
const salePage = "/app/sell";
const offlinePage = "/offline";

self.addEventListener("install", (event) => {
  event.waitUntil(keepPage(offlinePage).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  const current = [files, pages, pictures];
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => !current.includes(name)).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "keep-sale-page") event.waitUntil(keepPage(salePage));
  // Signing out removes everything that could show one person's shop to another.
  if (event.data === "forget-shop") event.waitUntil(Promise.all([caches.delete(pages), caches.delete(pictures)]).then(() => keepPage(offlinePage)));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/scan/")) event.respondWith(fromDevice(request, files));
  else if (url.pathname.startsWith("/api/v1/files/")) event.respondWith(fromDevice(request, pictures));
  else if (request.mode === "navigate" && url.pathname.startsWith("/app")) event.respondWith(openPage(request, url));
});

/** Files with these addresses never change, so the copy on the device is always right. */
async function fromDevice(request, cacheName) {
  const cache = await caches.open(cacheName);
  const kept = await cache.match(request);
  if (kept) return kept;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

async function openPage(request, url) {
  try {
    return await fetch(request);
  } catch {
    const cache = await caches.open(pages);
    const kept = await cache.match(url.pathname === salePage ? salePage : offlinePage);
    return kept ?? Response.error();
  }
}

/** Keeps a page and every program file it uses. A redirect, such as to sign in, is not kept. */
async function keepPage(path) {
  const response = await fetch(path, { credentials: "same-origin" });
  if (!response.ok || response.redirected) return;
  const html = await response.clone().text();
  const needed = [...new Set(html.match(/\/_next\/static\/[^"'\\\s)]+/g) ?? [])];
  const cache = await caches.open(files);
  await Promise.all(
    needed.map(async (file) => {
      if (!(await cache.match(file))) await cache.add(file).catch(() => {});
    }),
  );
  await (await caches.open(pages)).put(path, response);
}
