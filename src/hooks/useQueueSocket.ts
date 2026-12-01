"use client";

import { useEffect, useRef, useState } from "react";
import io, { Socket } from "socket.io-client";

const SOCKET_URL = process.env.NEXT_PUBLIC_BASE_URL_WEB_SOCKET;

interface QueueItem {
  id: string;
  position: number;
  user: {
    id: string;
    name: string;
  };
  createdAt: string;
}

type BarberStatusPayload = {
  isOpen: boolean;
  isOnBreak?: boolean;
  breakUntil?: string | null;
};

type UseQueueSocketProps = {
  initialQueue?: QueueItem[] | null;
  initialStatus?: boolean;
  barberId?: string;
};

function resolveBreakUntil(breakUntil?: string | null) {
  if (!breakUntil) return null;
  const date = new Date(breakUntil);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export const useQueueSocket = ({
  initialQueue = null,
  initialStatus,
  barberId,
}: UseQueueSocketProps) => {
  const [queue, setQueue] = useState<QueueItem[] | null>(initialQueue);
  const [isOpen, setIsOpen] = useState<boolean | null>(
    typeof initialStatus === "boolean" ? initialStatus : null
  );
  const [isOnBreak, setIsOnBreak] = useState(false);
  const [breakUntil, setBreakUntil] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!SOCKET_URL) return;

    const query: Record<string, string> = {};
    if (barberId) {
      query.barberId = barberId;
    }

    const socket = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
      query,
    });
    socketRef.current = socket;

    socket.on("QUEUE_UPDATED", (nextQueue: QueueItem[]) => {
      setQueue(nextQueue ?? []);
      setIsLoading(false);
    });

    socket.on("BARBER_STATUS", (payload: BarberStatusPayload) => {
      setIsOpen(payload.isOpen);
      setIsOnBreak(Boolean(payload.isOnBreak));
      setBreakUntil(resolveBreakUntil(payload.breakUntil));
      setIsLoading(false);
    });

    socket.on("connect", () => {
      console.log("Connected using:", socket.io.engine.transport.name);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [barberId]);

  const handleBarberStatus = () => {
    setIsLoading(true);
    socketRef.current?.emit("BARBER_STATUS");
  };

  const startLunchBreak = (until: string) => {
    setIsLoading(true);
    socketRef.current?.emit("START_LUNCH_BREAK", { until });
  };

  const endLunchBreak = () => {
    setIsLoading(true);
    socketRef.current?.emit("END_LUNCH_BREAK");
  };

  const addToQueue = (userId: string) => {
    if (!barberId) {
      console.error("barberId ausente — selecione um barbeiro antes de entrar na fila");
      return;
    }
    setIsLoading(true);
    socketRef.current?.emit("ADD_TO_QUEUE", { userId, barberId });
  };

  const removeFromQueue = (id: string) => {
    if (!barberId) return;
    setIsLoading(true);
    socketRef.current?.emit("REMOVE_TO_QUEUE", { id, barberId });
  };

  return {
    queue,
    isOpen,
    isOnBreak,
    breakUntil,
    addToQueue,
    removeFromQueue,
    isLoading,
    handleBarberStatus,
    startLunchBreak,
    endLunchBreak,
  };
};
