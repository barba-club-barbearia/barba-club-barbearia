import { deleteSubscription, saveSubscription } from "@/services/api";
import { useUserStore } from "@/store/useUser";
import { urlBase64ToUint8Array } from "@/utils/urlBase64ToUint8Array";

const PUSH_SW_URL = "/sw-push.js";

async function getPushRegistration() {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
    throw new Error("Push notifications não são suportadas neste navegador");
  }

  if (!window.isSecureContext) {
    throw new Error("Notificações exigem HTTPS (ou localhost)");
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error("Permissão de notificação negada");
  }

  // Dedicated SW registration so push events are not swallowed by next-pwa's cache SW.
  return navigator.serviceWorker.register(PUSH_SW_URL);
}

export function usePushNotification() {
  const subscription = useUserStore((s) => s.subscription);
  const setSubscription = useUserStore((s) => s.setSubscription);

  async function subscribeToPush(userId: string) {
    const registration = await getPushRegistration();
    await registration.update();

    const existing = await registration.pushManager.getSubscription();
    const pushSubscription =
      existing ??
      (await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(
          process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!
        ),
      }));

    await saveSubscription({
      userId,
      subscription: pushSubscription,
    });

    setSubscription(pushSubscription);
  }

  async function unsubscribeFromPush(userId: string) {
    const registration = await navigator.serviceWorker.register(PUSH_SW_URL);
    const current = await registration.pushManager.getSubscription();

    await current?.unsubscribe();
    await deleteSubscription({ userId, endpoint: current?.endpoint });
    setSubscription(null);
  }

  return {
    subscribeToPush,
    unsubscribeFromPush,
    subscription,
  };
}
