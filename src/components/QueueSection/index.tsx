"use client";

import {
  AlertCircle,
  CircleMinus,
  CirclePlus,
  Clock,
  Loader2,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import React, { useMemo } from "react";
import type { QueueItem } from "@/app/types";
import { Button } from "@/components/ui/button";
import { useBarbershop } from "@/contexts/BarberShop";
import type { User } from "@/types/user";
import { ClientItem } from "../ClientItem";
import { LoadingState } from "../LoadingState";

function formatBreakUntil(breakUntil: string | null) {
  if (!breakUntil) return "";
  return new Date(breakUntil).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

const QueueSection = ({ user }: { user: User }) => {
  const {
    queue,
    isOpen,
    isOnBreak,
    breakUntil,
    addToQueue,
    removeFromQueue,
    isLoading: isLoadingActionQueue,
  } = useBarbershop();

  const isLoadingQueue = queue === null || isOpen === null;

  const userInQueue = useMemo(
    () => queue?.find((item) => item.user.id === user?.id),
    [queue, user?.id]
  );

  if (isLoadingQueue || !user) {
    return <LoadingState />;
  }

  const handleOnClick = async () => {
    if (!userInQueue) {
      addToQueue(user.id);
    } else {
      removeFromQueue(userInQueue.id);
    }
  };

  const getQueueMessage = (items: QueueItem[]) =>
    items.length === 0
      ? "Nenhum cliente na fila"
      : `${items.length} cliente${items.length !== 1 ? "s" : ""} na fila`;

  const queueInteractive = isOpen;

  return (
    <div className="flex flex-col gap-4 p-4 bg-black text-white">
      {isOpen && !isOnBreak && (
        <div className="bg-[#1a1a1a] rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-yellow-400 shrink-0" />
            <p className="text-sm text-gray-300">
              Fique atento quando chegar sua vez na fila. Caso você não esteja
              presente quando for chamado, sua vez poderá ser passada para o
              próximo cliente.
            </p>
          </div>
        </div>
      )}

      <div className="bg-[#1a1a1a] rounded-lg p-4">
        <h2 className="text-lg font-semibold mb-3">Status da fila</h2>
        <div className="space-y-4">
          {queueInteractive && (
            <>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Clock className="h-4 w-4" />
                <span>
                  {isOnBreak
                    ? "Fila ativa · atendimento pausado"
                    : "Atualizado em tempo real"}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div
                  className={`p-3 rounded-lg ${
                    isOnBreak ? "bg-amber-500/10" : "bg-yellow-400/10"
                  }`}
                >
                  <Users
                    className={`h-6 w-6 ${
                      isOnBreak ? "text-amber-400" : "text-yellow-400"
                    }`}
                  />
                </div>
                <div>
                  <p className="text-gray-200 text-sm">
                    {getQueueMessage(queue ?? [])}
                  </p>
                  {userInQueue && (
                    <p className="text-sm text-gray-400">
                      Sua posição:{" "}
                      <span
                        className={
                          isOnBreak ? "text-amber-400" : "text-yellow-400"
                        }
                      >
                        #{userInQueue.position}º
                      </span>
                    </p>
                  )}
                </div>
              </div>
              <Button
                onClick={handleOnClick}
                disabled={isLoadingActionQueue}
                className={`w-full py-3 ${
                  userInQueue
                    ? "bg-red-500/10 text-red-400 hover:bg-red-500/20"
                    : isOnBreak
                      ? "bg-amber-500 text-black hover:bg-amber-500/90"
                      : "bg-yellow-400 text-black hover:bg-yellow-400/90"
                }`}
              >
                {isLoadingActionQueue ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    {userInQueue ? (
                      <>
                        <CircleMinus className="h-5 w-5" />
                        <span>Sair da fila</span>
                      </>
                    ) : (
                      <>
                        <CirclePlus className="h-5 w-5" />
                        <span>Entrar na fila</span>
                      </>
                    )}
                  </div>
                )}
              </Button>
            </>
          )}

          {!isOpen && (
            <div className="bg-[#1a1a1a] rounded-lg p-6 text-center">
              <div className="bg-red-500/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="h-6 w-6 text-red-400" />
              </div>
              <p className="text-gray-300 font-medium">
                A barbearia está fechada
              </p>
              <p className="text-sm text-gray-500 mt-1">Volte mais tarde</p>
            </div>
          )}
        </div>
      </div>

      {isOpen && ((queue?.length ?? 0) > 0 || isOnBreak) && (
        <div
          className={`relative bg-[#1a1a1a] rounded-lg overflow-hidden ${
            isOnBreak ? "min-h-[280px]" : ""
          }`}
        >
          <div className="p-4">
            <h2 className="text-lg font-semibold mb-3">Clientes na fila</h2>
            <div
              className={`space-y-3 ${
                isOnBreak ? "pointer-events-none select-none" : ""
              }`}
            >
              {(queue?.length ?? 0) > 0 ? (
                queue!.map((item, index) => (
                  <ClientItem
                    index={index}
                    key={item.id}
                    item={item}
                    removeFromQueue={removeFromQueue}
                    user={user}
                  />
                ))
              ) : (
                <div className="rounded-lg p-6 bg-[#2a2a2a] text-center text-sm text-zinc-500">
                  Nenhum cliente na fila ainda
                </div>
              )}
            </div>
          </div>

          {isOnBreak && (
            <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-black/75 backdrop-blur-[2px] p-4">
              <div className="w-full max-w-[220px] aspect-square rounded-2xl border border-amber-500/30 bg-[#1a1a1a] shadow-xl flex flex-col items-center justify-center text-center gap-3 px-4">
                <div className="h-14 w-14 rounded-xl bg-amber-500/15 flex items-center justify-center">
                  <UtensilsCrossed className="h-7 w-7 text-amber-400" />
                </div>
                <div>
                  <p className="text-base font-semibold text-amber-300">
                    Almoçando agora
                  </p>
                  <p className="text-sm text-zinc-300 mt-1">
                    {breakUntil
                      ? `Volta às ${formatBreakUntil(breakUntil)}`
                      : "Voltamos em breve"}
                  </p>
                  <p className="text-xs text-zinc-500 mt-2">
                    A fila continua ativa
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default QueueSection;
