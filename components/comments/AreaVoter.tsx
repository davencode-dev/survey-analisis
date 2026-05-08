"use client";

import { useState, useTransition } from "react";
import { Users, Boxes, Building2, type LucideIcon } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { AREAS, type AreaVote } from "@/types/domain";
import type { AreaId } from "@/types/db";

const AREA_ICONS: Record<AreaId, LucideIcon> = {
  team: Users,
  section: Boxes,
  company: Building2,
};

type Props = {
  commentId: string;
  currentUserId: string;
  votes: AreaVote[];
  onLocalChange?: (next: AreaVote[]) => void;
};

export function AreaVoter({
  commentId,
  currentUserId,
  votes,
  onLocalChange,
}: Props) {
  const [optimistic, setOptimistic] = useState<AreaVote[] | null>(null);
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const effective = optimistic ?? votes;
  const myVote = effective.find((v) => v.user_id === currentUserId);
  const counts: Record<AreaId, number> = { team: 0, section: 0, company: 0 };
  for (const v of effective) counts[v.area]++;

  const click = (area: AreaId) => {
    const supabase = getSupabaseBrowserClient();
    const isSame = myVote?.area === area;
    const previous = effective;
    const next: AreaVote[] = isSame
      ? effective.filter((v) => v.user_id !== currentUserId)
      : [
          ...effective.filter((v) => v.user_id !== currentUserId),
          { user_id: currentUserId, area },
        ];

    setOptimistic(next);
    onLocalChange?.(next);
    setErrorMessage(null);

    startTransition(async () => {
      const { error } = isSame
        ? await supabase
            .from("area_votes")
            .delete()
            .eq("comment_id", commentId)
            .eq("user_id", currentUserId)
        : await supabase.from("area_votes").upsert({
            comment_id: commentId,
            user_id: currentUserId,
            area,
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
      <div className="grid grid-cols-3 gap-2">
        {AREAS.map((a) => {
          const active = myVote?.area === a.id;
          const Icon = AREA_ICONS[a.id];
          const count = counts[a.id];
          return (
            <button
              key={a.id}
              type="button"
              disabled={isPending}
              onClick={() => click(a.id)}
              className={`px-3 py-4 rounded-sm border text-left transition-all ${
                active
                  ? "bg-amber-700 border-amber-700 text-amber-50"
                  : "bg-white border-stone-300 text-stone-700 hover:border-stone-500"
              } disabled:opacity-70`}
            >
              <Icon size={18} strokeWidth={1.75} className="mb-2" />
              <div className="text-sm font-medium leading-tight">{a.label}</div>
              <div
                className={`text-[10px] mt-1.5 font-mono num-tabular ${
                  active ? "text-amber-200" : "text-stone-400"
                }`}
              >
                {count} {count === 1 ? "voto" : "votos"}
              </div>
            </button>
          );
        })}
      </div>
      {errorMessage && (
        <p className="mt-2 text-xs font-mono text-red-600">{errorMessage}</p>
      )}
    </div>
  );
}
