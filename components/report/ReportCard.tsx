import type { ReactNode } from "react";
import { AREAS } from "@/types/domain";
import type { CommentStats, CommentWithRelations } from "@/types/domain";

type Props = {
  comment: CommentWithRelations;
  stats: CommentStats;
  rank: number;
};

export function ReportCard({ comment, stats, rank }: Props) {
  const sortedActions = [...comment.proposed_actions].sort(
    (a, b) => b.votes.length - a.votes.length,
  );
  const recommendedArea = stats.topArea
    ? AREAS.find((a) => a.id === stats.topArea)
    : null;

  return (
    <div className="bg-white border border-stone-200 rounded-sm p-6 break-inside-avoid">
      <div className="flex items-start gap-4 mb-4">
        <div className="font-display text-3xl text-amber-700 num-tabular leading-none flex-shrink-0">
          {String(rank).padStart(2, "0")}
        </div>
        <div className="flex-1">
          <p className="font-display text-lg leading-snug text-stone-900">
            {comment.text}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs mb-5 border-y border-stone-200 py-3">
        <MetaRow
          label="Prioridad"
          value={stats.voters ? `${stats.avg.toFixed(1)}/3` : "—"}
          sub={
            stats.voters
              ? `${stats.voters} ${stats.voters === 1 ? "voto" : "votos"}`
              : ""
          }
        />
        <MetaRow
          label="Área recomendada"
          value={recommendedArea ? recommendedArea.label : "—"}
          sub={
            recommendedArea && stats.topArea
              ? `${stats.areaCounts[stats.topArea]} ${
                  stats.areaCounts[stats.topArea] === 1 ? "voto" : "votos"
                }`
              : ""
          }
        />
        <MetaRow
          label="Distribución área"
          value={
            <span className="font-mono text-[11px] num-tabular">
              E:{stats.areaCounts.team} · S:{stats.areaCounts.section} · C:
              {stats.areaCounts.company}
            </span>
          }
        />
      </div>

      {sortedActions.length > 0 && (
        <div className="mb-4">
          <h4 className="text-[10px] uppercase tracking-[0.22em] font-mono text-stone-500 mb-2">
            Acciones propuestas
          </h4>
          <ul className="space-y-1.5">
            {sortedActions.map((a) => (
              <li key={a.id} className="text-sm text-stone-800 flex gap-2">
                <span className="font-mono text-xs text-amber-700 num-tabular flex-shrink-0 pt-0.5">
                  {a.votes.length}↑
                </span>
                <span>{a.text}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {comment.examples.length > 0 && (
        <div>
          <h4 className="text-[10px] uppercase tracking-[0.22em] font-mono text-stone-500 mb-2">
            Ejemplos
          </h4>
          <ul className="space-y-1.5">
            {comment.examples.map((e) => (
              <li
                key={e.id}
                className="text-sm text-stone-700 italic border-l-2 border-amber-700 pl-3"
              >
                «{e.text}»
                <span className="not-italic text-[11px] font-mono text-stone-500 ml-2">
                  — {e.author?.display_name ?? "—"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function MetaRow({
  label,
  value,
  sub,
}: {
  label: string;
  value: ReactNode;
  sub?: string;
}) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.18em] font-mono text-stone-500 mb-0.5">
        {label}
      </div>
      <div className="text-stone-900 font-medium">{value}</div>
      {sub && <div className="text-stone-500 text-[11px]">{sub}</div>}
    </div>
  );
}
