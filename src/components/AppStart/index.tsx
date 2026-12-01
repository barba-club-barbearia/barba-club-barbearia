"use client";

import { getSubscription } from "@/services/api";
import { useUserStore } from "@/store/useUser";
import { useEffect } from "react";

export const AppStart = ({ user }: any) => {
  const setUser = useUserStore((s) => s.setUser);
  const setSubscription = useUserStore((s) => s.setSubscription);

  useEffect(() => {
    if (!user) return;

    setUser({
      id: user.id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      barberId: user.barberId,
    });

    const syncSubscription = async (userId: string) => {
      const subscriptions = await getSubscription({ userId });
      if (!subscriptions?.length || !("serviceWorker" in navigator)) return;

      const registration = await navigator.serviceWorker.register("/sw-push.js");
      const subscriptionBrowser =
        await registration.pushManager.getSubscription();

      const matched = subscriptions.find(
        (s) => s.endpoint === subscriptionBrowser?.endpoint
      );

      if (matched) {
        setSubscription(matched as any);
      }
    };

    syncSubscription(user.id);
  }, [user, setSubscription, setUser]);

  return null;
};
