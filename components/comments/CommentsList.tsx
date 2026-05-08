"use client";

import { useMemo } from "react";
import { MessageSquare } from "lucide-react";
import { CommentCard } from "./CommentCard";
import type { CommentWithRelations } from "@/types/domain";
import { useLiveComments } from "@/lib/hooks/useLiveComments";
import { enrichAndSortComments } from "@/lib/stats";

type Props = {
  initial: CommentWithRelations[];
  currentUserId: string;
};

export function CommentsList({ initial, currentUserId }: Props) {
  const [comments] = useLiveComments(initial);
  const sorted = useMemo(() => enrichAndSortComments(comments), [comments]);

  if (!sorted.length) {
    return (
      <div className="mt-16 text-center anim-fade-up">
        <MessageSquare
          size={32}
          className="mx-auto text-stone-400 mb-4"
          strokeWidth={1.5}
        />
        <h2 className="font-display text-2xl text-stone-800 mb-2">
          Aún no hay comentarios
        </h2>
        <p className="text-stone-500 text-sm max-w-sm mx-auto leading-relaxed">
          Ve a la pestaña{" "}
          <span className="font-medium text-amber-700">Añadir</span> para pegar
          los comentarios de la encuesta y empezar a trabajarlos en equipo.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-3 anim-fade-up">
      <div className="flex items-baseline justify-between mb-1 px-1">
        <p className="text-[11px] uppercase tracking-[0.2em] font-mono text-stone-500">
          Ordenados por prioridad colectiva
        </p>
        <p className="text-[11px] font-mono text-stone-500 num-tabular">
          {sorted.length} {sorted.length === 1 ? "comentario" : "comentarios"}
        </p>
      </div>
      {sorted.map(({ comment, stats }, i) => (
        <CommentCard
          key={comment.id}
          comment={comment}
          stats={stats}
          rank={i + 1}
          currentUserId={currentUserId}
        />
      ))}
    </div>
  );
}
