"use client";

import { useState, useTransition } from "react";
import { Plus, ThumbsUp, Trash2 } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { fmtShortDate } from "@/lib/format";
import type { ActionWithVotes } from "@/types/domain";

type Props = {
  commentId: string;
  currentUserId: string;
  currentUserDisplayName: string;
  actions: ActionWithVotes[];
  onLocalChange?: (next: ActionWithVotes[]) => void;
};

const tempId = () => `temp_${Math.random().toString(36).slice(2, 10)}`;

export function ProposedActions({
  commentId,
  currentUserId,
  currentUserDisplayName,
  actions,
  onLocalChange,
}: Props) {
  const [optimistic, setOptimistic] = useState<ActionWithVotes[] | null>(null);
  const [isPending, startTransition] = useTransition();
  const [input, setInput] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const effective = optimistic ?? actions;
  const sorted = [...effective].sort((a, b) => b.votes.length - a.votes.length);

  const setBoth = (next: ActionWithVotes[]) => {
    setOptimistic(next);
    onLocalChange?.(next);
  };

  const addAction = () => {
    const text = input.trim();
    if (!text) return;
    const supabase = getSupabaseBrowserClient();
    const previous = effective;
    const tempActionId = tempId();
    const newAction: ActionWithVotes = {
      id: tempActionId,
      comment_id: commentId,
      text,
      proposed_by: currentUserId,
      created_at: new Date().toISOString(),
      proposer: { id: currentUserId, display_name: currentUserDisplayName },
      votes: [{ user_id: currentUserId }],
    };
    setBoth([...effective, newAction]);
    setInput("");
    setErrorMessage(null);

    startTransition(async () => {
      const { data: actionRow, error: insertError } = await supabase
        .from("proposed_actions")
        .insert({
          comment_id: commentId,
          text,
          proposed_by: currentUserId,
        })
        .select("id, comment_id, text, proposed_by, created_at")
        .single();

      if (insertError || !actionRow) {
        setBoth(previous);
        setErrorMessage(insertError?.message ?? "No se pudo crear la acción");
        return;
      }

      const { error: voteError } = await supabase.from("action_votes").insert({
        action_id: actionRow.id,
        user_id: currentUserId,
      });

      if (voteError) {
        setBoth(previous);
        setErrorMessage(voteError.message);
        return;
      }

      setBoth(
        [...previous, { ...actionRow, proposer: newAction.proposer, votes: [{ user_id: currentUserId }] }],
      );
      setOptimistic(null);
    });
  };

  const toggleVote = (actionId: string) => {
    const supabase = getSupabaseBrowserClient();
    const action = effective.find((a) => a.id === actionId);
    if (!action) return;
    const voted = action.votes.some((v) => v.user_id === currentUserId);
    const previous = effective;
    const next = effective.map((a) =>
      a.id === actionId
        ? {
            ...a,
            votes: voted
              ? a.votes.filter((v) => v.user_id !== currentUserId)
              : [...a.votes, { user_id: currentUserId }],
          }
        : a,
    );
    setBoth(next);
    setErrorMessage(null);

    startTransition(async () => {
      const { error } = voted
        ? await supabase
            .from("action_votes")
            .delete()
            .eq("action_id", actionId)
            .eq("user_id", currentUserId)
        : await supabase.from("action_votes").insert({
            action_id: actionId,
            user_id: currentUserId,
          });

      if (error) {
        setBoth(previous);
        setErrorMessage(error.message);
      } else {
        setOptimistic(null);
      }
    });
  };

  const deleteAction = (actionId: string) => {
    const supabase = getSupabaseBrowserClient();
    const previous = effective;
    setBoth(effective.filter((a) => a.id !== actionId));
    setErrorMessage(null);

    startTransition(async () => {
      const { error } = await supabase
        .from("proposed_actions")
        .delete()
        .eq("id", actionId);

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
              addAction();
            }
          }}
          placeholder="Proponer una acción…"
          className="flex-1 px-3 py-2 bg-transparent outline-none text-sm"
        />
        <button
          type="button"
          onClick={addAction}
          disabled={!input.trim() || isPending}
          className="px-4 py-2 bg-stone-900 text-stone-50 text-sm font-medium rounded-sm hover:bg-amber-700 transition-colors disabled:bg-stone-300 disabled:cursor-not-allowed flex items-center gap-1.5"
        >
          <Plus size={14} /> Añadir
        </button>
      </div>

      {sorted.length === 0 ? (
        <p className="text-sm text-stone-500 italic px-1">
          Aún nadie ha propuesto acciones.
        </p>
      ) : (
        <ul className="space-y-2">
          {sorted.map((a) => {
            const voted = a.votes.some((v) => v.user_id === currentUserId);
            const mine = a.proposed_by === currentUserId;
            return (
              <li
                key={a.id}
                className="bg-white border border-stone-200 rounded-sm p-3 flex items-start gap-3"
              >
                <button
                  type="button"
                  onClick={() => toggleVote(a.id)}
                  disabled={a.id.startsWith("temp_")}
                  className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-sm border transition-all flex-shrink-0 disabled:opacity-50 ${
                    voted
                      ? "bg-amber-700 border-amber-700 text-amber-50"
                      : "border-stone-300 text-stone-600 hover:border-stone-500"
                  }`}
                >
                  <ThumbsUp size={13} strokeWidth={2} />
                  <span className="text-[11px] font-mono num-tabular leading-none">
                    {a.votes.length}
                  </span>
                </button>
                <div className="flex-1 min-w-0 pt-0.5">
                  <p className="text-sm text-stone-800 leading-relaxed">
                    {a.text}
                  </p>
                  <p className="text-[11px] text-stone-500 font-mono mt-1">
                    {a.proposer?.display_name ?? "—"} · {fmtShortDate(a.created_at)}
                  </p>
                </div>
                {mine && (
                  <button
                    type="button"
                    onClick={() => deleteAction(a.id)}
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
