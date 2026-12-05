"use client";

export const FallbackWithoutBarber = () => {
  return (
    <div className="flex justify-center items-center h-full bg-black text-zinc-400">
      <p>Não foi possível carregar a fila. Tente sair e entrar de novo.</p>
    </div>
  );
};
