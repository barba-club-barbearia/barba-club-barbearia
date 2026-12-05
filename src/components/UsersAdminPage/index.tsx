"use client";

import { ArrowLeft, Loader2, Trash2, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useUserStore } from "@/store/useUser";

type AdminUser = {
  id: string;
  name: string | null;
  email: string | null;
  isAdmin: boolean;
};

export default function UsersAdminPage() {
  const router = useRouter();
  const currentUser = useUserStore((s) => s.user);
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setError(null);
    const response = await fetch("/api/admin/users");
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setError(data.error || "Não foi possível carregar os usuários");
      setUsers([]);
      return;
    }
    const data = await response.json();
    setUsers(data);
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleToggleAdmin = async (user: AdminUser, checked: boolean) => {
    setLoadingId(user.id);
    setError(null);
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAdmin: checked }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Falha ao atualizar administrador");
      }
      setUsers(
        (prev) =>
          prev?.map((item) =>
            item.id === user.id ? { ...item, isAdmin: checked } : item
          ) ?? null
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao atualizar");
    } finally {
      setLoadingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setLoadingId(deleteTarget.id);
    setError(null);
    try {
      const response = await fetch(`/api/admin/users/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Falha ao excluir usuário");
      }
      setUsers(
        (prev) => prev?.filter((item) => item.id !== deleteTarget.id) ?? null
      );
      setDeleteTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao excluir");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 bg-black min-h-full">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => router.push("/configuracoes")}
          className="h-9 w-9 rounded-lg bg-zinc-900/60 flex items-center justify-center text-zinc-300 hover:bg-zinc-800"
          aria-label="Voltar"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2 text-white">
          <Users className="w-5 h-5 text-[#F5A524]" />
          <span className="font-medium">Usuários</span>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {users === null ? (
        <div className="bg-zinc-900/60 rounded-lg p-6 flex items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-zinc-400" />
        </div>
      ) : users.length === 0 ? (
        <div className="bg-zinc-900/60 rounded-lg p-6 text-center text-sm text-zinc-400">
          Nenhum usuário cadastrado
        </div>
      ) : (
        <div className="bg-zinc-900/60 rounded-lg divide-y divide-zinc-800">
          {users.map((user) => {
            const isSelf = user.id === currentUser?.id;
            const busy = loadingId === user.id;
            return (
              <div key={user.id} className="p-4 flex items-start gap-3">
                <div className="h-10 w-10 rounded-full bg-[#F5A524]/15 text-[#F5A524] flex items-center justify-center font-semibold shrink-0">
                  {(user.name || user.email || "?").charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-white font-medium truncate">
                        {user.name || "Sem nome"}
                      </p>
                      <p className="text-sm text-zinc-400 truncate">
                        {user.email || "Sem email"}
                      </p>
                    </div>
                    {user.isAdmin && (
                      <Badge className="bg-[#F5A524]/15 text-[#F5A524] hover:bg-[#F5A524]/15 shrink-0">
                        Admin
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-sm text-zinc-300">
                      <span>Administrador</span>
                      {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      <Switch
                        checked={user.isAdmin}
                        disabled={busy}
                        onCheckedChange={(checked) =>
                          handleToggleAdmin(user, checked)
                        }
                        className="data-[state=checked]:bg-orange-500"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={busy || isSelf}
                      onClick={() => setDeleteTarget(user)}
                      className="text-red-400 hover:text-red-300 disabled:opacity-40 disabled:cursor-not-allowed p-2 rounded-lg hover:bg-red-500/10"
                      title={
                        isSelf
                          ? "Você não pode excluir a própria conta"
                          : "Excluir"
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent className="bg-[#1a1a1a] border-zinc-800 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">
              Excluir usuário
            </AlertDialogTitle>
            <AlertDialogDescription className="text-zinc-400">
              Tem certeza que deseja excluir{" "}
              <span className="text-zinc-200">
                {deleteTarget?.name || deleteTarget?.email}
              </span>
              ? Essa ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-transparent border-zinc-700 text-zinc-300 hover:bg-zinc-900 hover:text-white">
              Cancelar
            </AlertDialogCancel>
            <Button
              onClick={handleConfirmDelete}
              disabled={Boolean(loadingId)}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {loadingId ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Excluir"
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
