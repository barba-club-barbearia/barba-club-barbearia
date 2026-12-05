"use client";

import {
  Bell,
  ChevronRight,
  Loader2,
  LogOut,
  PlusSquare,
  Share,
  User,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import React, { useEffect, useState } from "react";
import { Switch } from "@/components/ui/switch";

import { usePushNotification } from "@/hooks/usePushNotification";
import { useUserStore } from "@/store/useUser";

function isIosDevice() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const iOS = /iPad|iPhone|iPod/.test(ua);
  const iPadOs =
    navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return iOS || iPadOs;
}

function isStandalonePwa() {
  if (typeof window === "undefined") return false;
  const displayStandalone = window.matchMedia(
    "(display-mode: standalone)"
  ).matches;
  const iosStandalone =
    "standalone" in navigator && Boolean((navigator as any).standalone);
  return displayStandalone || iosStandalone;
}

const SettingsPage = ({ session }: { session: any }) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [needsIosInstall, setNeedsIosInstall] = useState(false);
  const { subscribeToPush, unsubscribeFromPush, subscription } =
    usePushNotification();
  const user = useUserStore((s) => s.user);

  useEffect(() => {
    setNeedsIosInstall(isIosDevice() && !isStandalonePwa());
  }, []);

  const handleSignOut = async () => {
    await signOut({ callbackUrl: "/entrar" });
  };

  const handleToggleNotifications = async (checked: boolean) => {
    if (!user) return;

    if (checked && needsIosInstall) {
      alert(
        "No iPhone, instale o Barba Club na Tela de Início antes de ligar as notificações."
      );
      return;
    }

    setIsLoading(true);
    try {
      if (checked) {
        await subscribeToPush(user.id);
      } else {
        await unsubscribeFromPush(user.id);
      }
    } catch (error) {
      console.error("Error toggling notifications:", error);
      const message =
        error instanceof Error
          ? error.message
          : "Não foi possível atualizar as notificações";
      alert(message);
    }
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col gap-4 p-4 bg-black">
      <div className="flex items-center gap-2 text-white">
        <User className="w-5 h-5" />
        <span>Perfil</span>
      </div>
      <div className="bg-zinc-900/60 rounded-lg p-4">
        <h2 className="text-white font-medium">{session?.user?.name}</h2>
        <span className="text-zinc-400">{session?.user?.email}</span>
      </div>

      <div className="text-white">Configurações</div>
      <div className="bg-zinc-900/60 rounded-lg">
        {needsIosInstall && (
          <div className="p-4 border-b border-zinc-800 bg-amber-500/10">
            <p className="text-sm font-medium text-amber-300">
              iPhone: instale o app antes
            </p>
            <p className="text-sm text-amber-200/80 mt-2">
              No iPhone as notificações só funcionam depois de adicionar o Barba
              Club à Tela de Início.
            </p>
            <ol className="mt-3 space-y-2 text-sm text-zinc-300">
              <li className="flex items-start gap-2">
                <Share className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                <span>
                  Toque em <strong className="text-white">Compartilhar</strong>{" "}
                  no Safari
                </span>
              </li>
              <li className="flex items-start gap-2">
                <PlusSquare className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                <span>
                  Escolha{" "}
                  <strong className="text-white">
                    Adicionar à Tela de Início
                  </strong>
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Bell className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                <span>Abra pelo ícone novo e ligue as notificações aqui</span>
              </li>
            </ol>
          </div>
        )}

        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white">
            <Bell className="w-5 h-5" />
            <span>Notificações</span>
          </div>
          <div className="flex items-center gap-2">
            {isLoading && (
              <Loader2 className="w-4 h-4 animate-spin text-white" />
            )}
            <Switch
              checked={!!subscription}
              onCheckedChange={handleToggleNotifications}
              disabled={isLoading || needsIosInstall}
              className="data-[state=checked]:bg-orange-500"
            />
          </div>
        </div>
        {needsIosInstall && (
          <p className="px-4 pb-4 text-xs text-zinc-500">
            O interruptor fica bloqueado até o app estar instalado.
          </p>
        )}
        {user?.isAdmin && (
          <button
            type="button"
            className="w-full p-4 flex items-center justify-between text-white border-t border-zinc-800 hover:bg-zinc-800/40 transition-colors"
            onClick={() => router.push("/usuarios")}
          >
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#F5A524]" />
              <span>Usuários</span>
            </div>
            <ChevronRight className="w-5 h-5 text-zinc-500" />
          </button>
        )}
        <button
          type="button"
          className="w-full p-4 flex items-center gap-2 text-red-500 border-t border-zinc-800"
          onClick={handleSignOut}
        >
          <LogOut className="w-5 h-5" />
          <span>Sair</span>
        </button>
      </div>
    </div>
  );
};

export default SettingsPage;
