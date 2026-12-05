"use client";

import { useEffect } from "react";

/**
 * next-pwa registers /sw.js for offline cache.
 * Also register /sw-push.js early so notification subscribe can reuse it.
 */
export default function RegisterSW() {
  useEffect(() => {
    if (
      !("serviceWorker" in navigator) ||
      process.env.NODE_ENV !== "production"
    ) {
      return;
    }

    navigator.serviceWorker.register("/sw-push.js").catch((error) => {
      console.error("Erro ao registrar o Service Worker de push:", error);
    });
  }, []);

  return null;
}
