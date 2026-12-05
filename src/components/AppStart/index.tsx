"use client";

import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { getSubscription } from "@/services/api";
import { useUserStore } from "@/store/useUser";

export const AppStart = ({ user }: any) => {
  const { data: session } = useSession();
  const setUser = useUserStore((s) => s.setUser);
  const setSubscription = useUserStore((s) => s.setSubscription);

  const activeUser = session?.user ?? user;

  useEffect(() => {
    if (!activeUser?.id) return;

    setUser({
      id: activeUser.id,
      name: activeUser.name,
      email: activeUser.email,
      isAdmin: Boolean(activeUser.isAdmin),
      barberId: activeUser.barberId,
    });
  }, [activeUser, setUser]);

  useEffect(() => {
    if (!activeUser?.id || !("serviceWorker" in navigator)) return;

    const syncSubscription = async (userId: string) => {
      const subscriptions = await getSubscription({ userId });
      if (!subscriptions?.length) return;

      const registration =
        await navigator.serviceWorker.register("/sw-push.js");
      const subscriptionBrowser =
        await registration.pushManager.getSubscription();

      const matched = subscriptions.find(
        (s) => s.endpoint === subscriptionBrowser?.endpoint
      );

      if (matched) {
        setSubscription(matched as any);
      }
    };

    syncSubscription(activeUser.id);
  }, [activeUser?.id, setSubscription]);

  return null;
};
