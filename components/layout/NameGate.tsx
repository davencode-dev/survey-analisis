"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function NameGate() {
  const [name, setName] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    setErrorMessage(null);
    startTransition(async () => {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ display_name: trimmed }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setErrorMessage(body.error ?? "No se pudo guardar el nombre");
        return;
      }
      router.refresh();
    });
  };

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-stone-100/95 backdrop-blur-sm p-6"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-w-md w-full anim-fade-up">
        <div className="mb-8">
          <div className="text-amber-700 text-[10px] uppercase tracking-[0.28em] mb-4 font-mono">
            Antes de empezar
          </div>
          <h2 className="font-display text-4xl leading-tight text-stone-900 mb-4">
            ¿Cómo te llamas?
          </h2>
          <p className="text-stone-600 leading-relaxed text-[15px]">
            Tu nombre se mostrará junto a tus votos, acciones propuestas y
            ejemplos. Tus compañeros lo verán.
          </p>
        </div>
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="bg-white rounded-sm border border-stone-300 flex shadow-sm">
            <input
              type="text"
              autoFocus
              required
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tu nombre"
              className="flex-1 px-4 py-3.5 bg-transparent outline-none text-stone-900 placeholder:text-stone-400"
            />
            <button
              type="submit"
              disabled={isPending || !name.trim()}
              className="bg-stone-900 text-stone-50 px-6 py-3.5 font-medium text-sm tracking-wide hover:bg-amber-700 transition-colors disabled:bg-stone-400 disabled:cursor-not-allowed"
            >
              {isPending ? "Guardando…" : "Entrar"}
            </button>
          </div>
          {errorMessage && (
            <p className="text-xs font-mono text-red-600">{errorMessage}</p>
          )}
        </form>
      </div>
    </div>
  );
}
