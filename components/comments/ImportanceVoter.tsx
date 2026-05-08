"use client";

import { useState, useTransition } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { IMPORTANCE } from "@/types/domain";
import type { ImportanceVote } from "@/types/domain";
import type { ImportanceValue } from "@/types/db";

type Props = {
  commentId: string;
  currentUserId: string;
  votes: ImportanceVote[];
  onLocalChange?: (next: ImportanceVote[]) => void;
};

export function ImportanceVoter({
  commentId,
  currentUserId,
  votes,
  onLocalChange,
}: Props) {
  const [optimistic, setOptimistic] = useState<ImportanceVote[] | null>(null);
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const effectiveVotes = optimistic ?? votes;
  const myVote = effectiveVotes.find((v) => v.user_id === currentUserId);
  const voters = effectiveVotes.length;
  const sum = effectiveVotes.reduce((a, v) => a + v.value, 0);
  const avg = voters ? sum / voters : 0;

  const click = (value: ImportanceValue) => {
    const supabase = getSupabaseBrowserClient();
    const isSame = myVote?.value === value;
    const previous = effectiveVotes;
    const next: ImportanceVote[] = isSame
      ? effectiveVotes.filter((v) => v.user_id !== currentUserId)
      : [
          ...effectiveVotes.filter((v) => v.user_id !== currentUserId),
          { user_id: currentUserId, value },
        ];

    setOptimistic(next);
    onLocalChange?.(next);
    setErrorMessage(null);

    startTransition(async () => {
      const { error } = isSame
        ? await supabase
            .from("importance_votes")
            .delete()
            .eq("comment_id", commentId)
            .eq("user_id", currentUserId)
        : await supabase.from("importance_votes").upsert({
            comment_id: commentId,
            user_id: currentUserId,
            value,
          });

      if (error) {
        setOptimistic(previous);
        onLocalChange?.(previous);
        setErrorMessage(error.message);
      } else {
        setOptimistic(null);
      }
    });
  };

  return (
    <div>
      <div className="flex gap-2">
        {IMPORTANCE.map((opt) => {
          const active = myVote?.value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              disabled={isPending}
              onClick={() => click(opt.value)}
              className={`flex-1 px-4 py-3 rounded-sm border transition-all ${
                active
                  ? "bg-stone-900 border-stone-900 text-stone-50"
                  : "bg-white border-stone-300 text-stone-700 hover:border-stone-500"
              } disabled:opacity-70`}
            >
              <div className="text-base font-medium">{opt.label}</div>
              <div
                className={`text-[10px] font-mono uppercase tracking-wider mt-0.5 ${
                  active ? "text-amber-300" : "text-stone-400"
                }`}
              >
                {opt.value}/3
              </div>
            </button>
          );
        })}
      </div>
      {voters > 0 && (
        <div className="mt-3 text-xs text-stone-500 font-mono num-tabular">
          Promedio del equipo:{" "}
          <span className="text-stone-800 font-medium">{avg.toFixed(2)}/3</span>{" "}
          · {voters} {voters === 1 ? "voto" : "votos"}
        </div>
      )}
      {errorMessage && (
        <p className="mt-2 text-xs font-mono text-red-600">{errorMessage}</p>
      )}
    </div>
  );
}
