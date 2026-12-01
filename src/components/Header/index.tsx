"use client";

import React, { useMemo, useState } from "react";
import { Loader2, Scissors, UtensilsCrossed } from "lucide-react";
import { useBarbershop } from "@/contexts/BarberShop";
import { useUserStore } from "@/store/useUser";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function defaultLunchTime() {
  const date = new Date();
  date.setMinutes(date.getMinutes() + 60);
  return date.toTimeString().slice(0, 5);
}

function formatBreakUntil(breakUntil: string | null) {
  if (!breakUntil) return "";
  return new Date(breakUntil).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

const Header = () => {
  const {
    isOpen,
    isOnBreak,
    breakUntil,
    isLoading,
    handleBarberStatus,
    startLunchBreak,
    endLunchBreak,
  } = useBarbershop();
  const isAdmin = useUserStore((s) => s.user?.isAdmin);
  const [lunchDialogOpen, setLunchDialogOpen] = useState(false);
  const [lunchTime, setLunchTime] = useState(defaultLunchTime);

  const statusLabel = useMemo(() => {
    if (isOpen === null) return "...";
    if (isOnBreak) return "Almoço";
    return isOpen ? "Aberta" : "Fechada";
  }, [isOpen, isOnBreak]);

  const statusClass = useMemo(() => {
    if (isOnBreak) return "bg-amber-500 hover:bg-amber-600 text-black";
    if (isOpen) return "bg-green-600 hover:bg-green-700 text-white";
    return "bg-red-600 hover:bg-red-700 text-white";
  }, [isOpen, isOnBreak]);

  const toggleStatus = () => {
    if (!isAdmin || isLoading) return;
    if (isOnBreak) {
      endLunchBreak();
      return;
    }
    handleBarberStatus();
  };

  const openLunchDialog = () => {
    setLunchTime(defaultLunchTime());
    setLunchDialogOpen(true);
  };

  const confirmLunchBreak = () => {
    if (!lunchTime) return;

    const [hours, minutes] = lunchTime.split(":").map(Number);
    const until = new Date();
    until.setHours(hours, minutes, 0, 0);
    if (until.getTime() <= Date.now()) {
      until.setDate(until.getDate() + 1);
    }

    startLunchBreak(until.toISOString());
    setLunchDialogOpen(false);
  };

  return (
    <>
      <header className="flex items-center justify-between gap-2 p-4 bg-black border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="bg-[#F5A524] rounded-lg p-2">
            <Scissors className="h-5 w-5 text-black" />
          </div>
          <div>
            <h1 className="font-medium text-white">Barba Club</h1>
            <p className="text-sm text-zinc-400">
              {isOnBreak
                ? `Almoço · volta às ${formatBreakUntil(breakUntil)}`
                : "Barbearia Premium"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isAdmin && isOpen && !isOnBreak && (
            <button
              type="button"
              onClick={openLunchDialog}
              disabled={isLoading}
              aria-label="Pausar para almoço"
              className="h-7 w-7 rounded-lg bg-amber-500/15 text-amber-400 hover:bg-amber-500/25 flex items-center justify-center transition-colors"
            >
              <UtensilsCrossed className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={toggleStatus}
            className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors min-w-[72px] h-7 flex items-center justify-center ${statusClass} ${
              !isAdmin ? "cursor-default opacity-80" : ""
            }`}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              statusLabel
            )}
          </button>
        </div>
      </header>

      <AlertDialog open={lunchDialogOpen} onOpenChange={setLunchDialogOpen}>
        <AlertDialogContent className="bg-[#1a1a1a] border-zinc-800 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">
              Pausar para almoço
            </AlertDialogTitle>
            <AlertDialogDescription className="text-zinc-400">
              A fila continua ativa e novos clientes podem entrar. Todo mundo vê
              que você saiu para almoçar e o horário de volta.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-2 py-2">
            <Label htmlFor="lunch-until" className="text-zinc-300">
              Volta às
            </Label>
            <Input
              id="lunch-until"
              type="time"
              value={lunchTime}
              onChange={(e) => setLunchTime(e.target.value)}
              className="bg-black border-zinc-700 text-white"
            />
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel className="bg-transparent border-zinc-700 text-zinc-300 hover:bg-zinc-900 hover:text-white">
              Cancelar
            </AlertDialogCancel>
            <Button
              onClick={confirmLunchBreak}
              className="bg-[#F5A524] text-black hover:bg-[#F5A524]/90"
            >
              Confirmar pausa
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default Header;
