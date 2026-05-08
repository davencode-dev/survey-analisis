"use client";

import { useState, type FormEvent } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Status = "idle" | "sending" | "sent" | "error";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    setStatus("sending");
    setErrorMessage(null);
    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: trimmed,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setStatus("error");
      setErrorMessage(error.message);
      return;
    }
    setStatus("sent");
  };

  if (status === "sent") {
    return (
      <div className="bg-white border border-stone-300 rounded-sm p-5 shadow-sm">
        <div className="font-display text-2xl text-stone-900 mb-2">Revisa tu correo</div>
        <p className="text-stone-600 text-sm leading-relaxed">
          Hemos enviado un enlace a{" "}
          <span className="font-medium text-stone-800">{email}</span>. Ábrelo
          desde el mismo dispositivo donde estás ahora para entrar.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="bg-white rounded-sm border border-stone-300 flex shadow-sm">
        <input
          type="email"
          required
          autoFocus
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@empresa.com"
          className="flex-1 px-4 py-3.5 bg-transparent outline-none text-stone-900 placeholder:text-stone-400"
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className="bg-stone-900 text-stone-50 px-6 py-3.5 font-medium text-sm tracking-wide hover:bg-amber-700 transition-colors disabled:bg-stone-400 disabled:cursor-not-allowed"
        >
          {status === "sending" ? "Enviando…" : "Enviar enlace"}
        </button>
      </div>
      {errorMessage && (
        <p className="text-xs font-mono text-red-600">{errorMessage}</p>
      )}
      <p className="text-xs text-stone-500 font-mono leading-relaxed">
        Recibirás un email con un enlace mágico. Sin contraseñas.
      </p>
    </form>
  );
}
