"use client";

import React, { createContext, useContext, ReactNode } from "react";
import { useQueueSocket } from "@/hooks/useQueueSocket";
import { QueueItem } from "@/app/types";

interface BarbershopContextData {
  queue: QueueItem[] | null;
  isLoading: boolean;
  isOpen: boolean | null;
  isOnBreak: boolean;
  breakUntil: string | null;
  handleBarberStatus: () => void;
  startLunchBreak: (until: string) => void;
  endLunchBreak: () => void;
  removeFromQueue: (id: string) => void;
  addToQueue: (userId: string) => void;
}

interface BarberShopProviderProps {
  children: ReactNode;
  initialStatus?: boolean;
  initialQueue?: QueueItem[] | null;
  barberId?: string;
}

const BarbershopContext = createContext<BarbershopContextData | undefined>(
  undefined
);

export const useBarbershop = (): BarbershopContextData => {
  const context = useContext(BarbershopContext);
  if (!context) {
    throw new Error("useBarbershop must be used within a BarbershopProvider");
  }
  return context;
};

export const BarbershopProvider = ({
  children,
  initialStatus,
  initialQueue = null,
  barberId,
}: BarberShopProviderProps) => {
  const {
    handleBarberStatus,
    startLunchBreak,
    endLunchBreak,
    removeFromQueue,
    addToQueue,
    isOpen,
    isOnBreak,
    breakUntil,
    queue,
    isLoading,
  } = useQueueSocket({ initialQueue, initialStatus, barberId });

  return (
    <BarbershopContext.Provider
      value={{
        handleBarberStatus,
        startLunchBreak,
        endLunchBreak,
        removeFromQueue,
        addToQueue,
        isLoading,
        isOpen,
        isOnBreak,
        breakUntil,
        queue,
      }}
    >
      {children}
    </BarbershopContext.Provider>
  );
};
