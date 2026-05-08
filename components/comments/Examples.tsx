"use client";

import { useState, useTransition } from "react";
import { Plus, Quote, Trash2 } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { fmtShortDate } from "@/lib/format";
import type { ExampleWithAuthor } from "@/types/domain";

type Props = {
  commentId: string;
  currentUserId: string;
  currentUserDisplayName: string;
  examples: ExampleWithAuthor[];
  onLocalChange?: (next: ExampleWithAuthor[]) => void;
};

const tempId = () => `temp_${Math.random().toString(36).slice(2, 10)}`;

export function Examples({
  commentId,
  currentUserId,
  currentUserDisplayName,
  examples,
  onLocalChange,
}: Props) {
  const [optimistic, setOptimistic] = useState<ExampleWithAuthor[] | null>(null);
  const [isPending, startTransition] = useTransition();
  const [input, setInput] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const effective = optimistic ?? examples;

  const setBoth = (next: ExampleWithAuthor[]) => {
    setOptimistic(next);
    onLocalChange?.(next);
  };

  const addExample = () => {
    const text = input.trim();
    if (!text) return;
    const supabase = getSupabaseBrowserClient();
    const previous = effective;
    const newExample: ExampleWithAuthor = {
      id: tempId(),
      comment_id: commentId,
      text,
      added_by: currentUserId,
      created_at: new Date().toISOString(),
      author: { id: currentUserId, display_name: currentUserDisplayName },
    };
    setBoth([...effective, newExample]);
    setInput("");
    setErrorMessage(null);

    startTransition(async () => {
      const { data, error } = await supabase
        .from("examples")
        .insert({
          comment_id: commentId,
          text,
          added_by: currentUserId,
        })
        .select("id, comment_id, text, added_by, created_at")
        .single();

      if (error || !data) {
        setBoth(previous);
        setErrorMessage(error?.message ?? "No se pudo añadir el ejemplo");
        return;
      }

      setBoth([
        ...previous,
        { ...data, author: newExample.author },
      ]);
      setOptimistic(null);
    });
  };

  const deleteExample = (id: string) => {
    const supabase = getSupabaseBrowserClient();
    const previous = effective;
    setBoth(effective.filter((e) => e.id !== id));
    setErrorMessage(null);

    startTransition(async () => {
      const { error } = await supabase.from("examples").delete().eq("id", id);
      if (error) {
        setBoth(previous);
        setErrorMessage(error.message);
      } else {
        setOptimistic(null);
      }
    });
  };

  return (
    <div>
      <div className="bg-white border border-stone-300 rounded-sm flex p-1 mb-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addExample();
            }
          }}
          placeholder="Añadir un ejemplo…"
          className="flex-1 px-3 py-2 bg-transparent outline-none text-sm"
        />
        <button
          type="button"
          onClick={addExample}
          disabled={!input.trim() || isPending}
          className="px-4 py-2 bg-stone-900 text-stone-50 text-sm font-medium rounded-sm hover:bg-amber-700 transition-colors disabled:bg-stone-300 disabled:cursor-not-allowed flex items-center gap-1.5"
        >
          <Plus size={14} /> Añadir
        </button>
      </div>

      {effective.length === 0 ? (
        <p className="text-sm text-stone-500 italic px-1">
          Aún no hay ejemplos.
        </p>
      ) : (
        <ul className="space-y-2">
          {effective.map((ex) => {
            const mine = ex.added_by === currentUserId;
            return (
              <li
                key={ex.id}
                className="bg-white border-l-2 border-amber-700 border-y border-r border-y-stone-200 border-r-stone-200 rounded-sm p-3 flex items-start gap-3"
              >
                <Quote
                  size={14}
                  className="text-amber-700 flex-shrink-0 mt-0.5"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-stone-800 leading-relaxed italic">
                    {ex.text}
                  </p>
                  <p className="text-[11px] text-stone-500 font-mono mt-1.5">
                    {ex.author?.display_name ?? "—"} ·{" "}
                    {fmtShortDate(ex.created_at)}
                  </p>
                </div>
                {mine && (
                  <button
                    type="button"
                    onClick={() => deleteExample(ex.id)}
                    className="text-stone-400 hover:text-red-600 p-1 flex-shrink-0"
                    title="Eliminar"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {errorMessage && (
        <p className="mt-2 text-xs font-mono text-red-600">{errorMessage}</p>
      )}
    </div>
  );
}
