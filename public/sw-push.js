/* Push-only service worker.
 * Subscriptions must be created against THIS registration so push events land here,
 * even if next-pwa's /sw.js is also registered for caching.
 */

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  if (!event.data) return;

  let payload = {};
  try {
    payload = event.data.json();
  } catch {
    payload = { title: "Barba Club", body: event.data.text() };
  }

  const title = payload.title || "Barba Club";
  const options = {
    body: payload.body || "",
    // Large image inside the notification card (full-color OK).
    icon: payload.icon || "/icon.png",
    // Android status-bar / tray glyph: white silhouette on transparent only.
    badge: payload.badge || "/icons/notification-badge.png",
    vibrate: [100, 50, 100],
    data: {
      url: payload.url || "/",
    },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification?.data?.url || "/";

  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if ("focus" in client) {
            if ("navigate" in client) {
              client.navigate(url);
            }
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow(url);
        }
      })
  );
});
