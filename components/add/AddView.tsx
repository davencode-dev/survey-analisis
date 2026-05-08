"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Mode = "blank" | "line";

type Props = {
  currentUserId: string;
};

export function AddView({ currentUserId }: Props) {
  const [text, setText] = useState("");
  const [mode, setMode] = useState<Mode>("blank");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const parsed = useMemo(() => {
    if (!text.trim()) return [];
    if (mode === "blank") {
      return text
        .split(/\n\s*\n/)
        .map((s) => s.trim())
        .filter(Boolean);
    }
    return text
      .split(/\n/)
      .map((s) => s.trim())
      .filter(Boolean);
  }, [text, mode]);

  const submit = () => {
    if (!parsed.length) return;
    setErrorMessage(null);
    startTransition(async () => {
      const supabase = getSupabaseBrowserClient();
      const rows = parsed.map((t) => ({ text: t, created_by: currentUserId }));
      const { error } = await supabase.from("comments").insert(rows);
      if (error) {
        setErrorMessage(error.message);
        return;
      }
      setText("");
      router.push("/comments");
      router.refresh();
    });
  };

  return (
    <div className="mt-6 anim-fade-up">
      <div className="mb-5">
        <h2 className="font-display text-3xl text-stone-900 mb-2">
          Añadir comentarios
        </h2>
        <p className="text-stone-600 text-sm leading-relaxed max-w-xl">
          Pega aquí los comentarios anónimos de la encuesta. Una vez añadidos,
          todo el equipo podrá votarlos, proponer acciones y dar ejemplos.
        </p>
      </div>

      <div className="flex gap-1 mb-3 text-xs">
        <button
          type="button"
          onClick={() => setMode("blank")}
          className={`px-3 py-1.5 rounded-sm border transition-colors ${
            mode === "blank"
              ? "bg-stone-900 text-stone-50 border-stone-900"
              : "bg-white border-stone-300 text-stone-600 hover:border-stone-500"
          }`}
        >
          Separados por línea en blanco
        </button>
        <button
          type="button"
          onClick={() => setMode("line")}
          className={`px-3 py-1.5 rounded-sm border transition-colors ${
            mode === "line"
              ? "bg-stone-900 text-stone-50 border-stone-900"
              : "bg-white border-stone-300 text-stone-600 hover:border-stone-500"
          }`}
        >
          Uno por línea
        </button>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={
          mode === "blank"
            ? "Comentario 1…\n\nComentario 2…\n\nComentario 3…"
            : "Comentario 1\nComentario 2\nComentario 3"
        }
        rows={12}
        className="w-full bg-white border border-stone-300 rounded-sm p-4 text-sm outline-none focus:border-stone-500 resize-y leading-relaxed"
      />

      <div className="flex items-center justify-between mt-3">
        <p className="text-xs font-mono text-stone-500 num-tabular">
          {parsed.length}{" "}
          {parsed.length === 1
            ? "comentario detectado"
            : "comentarios detectados"}
        </p>
        <button
          type="button"
          onClick={submit}
          disabled={!parsed.length || isPending}
          className="bg-stone-900 text-stone-50 px-5 py-2.5 text-sm font-medium rounded-sm hover:bg-amber-700 transition-colors disabled:bg-stone-300 disabled:cursor-not-allowed flex items-center gap-1.5"
        >
          <Plus size={15} />{" "}
          {isPending ? "Añadiendo…" : `Añadir ${parsed.length || ""}`}
        </button>
      </div>

      {errorMessage && (
        <p className="mt-3 text-xs font-mono text-red-600">{errorMessage}</p>
      )}

      {parsed.length > 0 && (
        <div className="mt-6">
          <div className="text-[10px] uppercase tracking-[0.22em] font-mono text-stone-500 mb-2">
            Vista previa
          </div>
          <ul className="space-y-1.5">
            {parsed.slice(0, 6).map((c, i) => (
              <li
                key={i}
                className="bg-white border border-stone-200 rounded-sm px-3 py-2 text-sm text-stone-700 truncate"
              >
                <span className="font-mono text-[11px] text-stone-400 num-tabular mr-2">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {c}
              </li>
            ))}
            {parsed.length > 6 && (
              <li className="text-xs text-stone-500 italic px-3">
                …y {parsed.length - 6} más
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
