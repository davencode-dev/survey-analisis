"use client";

import { useMemo, useState } from "react";
import { Check, Copy, FileText, Printer } from "lucide-react";
import { useLiveComments } from "@/lib/hooks/useLiveComments";
import { enrichAndSortComments } from "@/lib/stats";
import { buildMarkdownReport } from "@/lib/markdown-report";
import { fmtFullDate } from "@/lib/format";
import { SummaryStat } from "./SummaryStat";
import { ReportCard } from "./ReportCard";
import type { CommentWithRelations } from "@/types/domain";

type Props = {
  initial: CommentWithRelations[];
};

export function ReportView({ initial }: Props) {
  const [comments] = useLiveComments(initial);
  const [copied, setCopied] = useState(false);
  const [generatedAt] = useState(() => Date.now());

  const enriched = useMemo(() => enrichAndSortComments(comments), [comments]);

  const totals = useMemo(() => {
    let totalActions = 0;
    let totalExamples = 0;
    const allParticipants = new Set<string>();
    for (const { comment } of enriched) {
      totalActions += comment.proposed_actions.length;
      totalExamples += comment.examples.length;
      for (const v of comment.importance_votes) allParticipants.add(v.user_id);
      for (const v of comment.area_votes) allParticipants.add(v.user_id);
      for (const a of comment.proposed_actions) {
        allParticipants.add(a.proposed_by);
        for (const v of a.votes) allParticipants.add(v.user_id);
      }
      for (const e of comment.examples) allParticipants.add(e.added_by);
    }
    return {
      totalActions,
      totalExamples,
      participants: allParticipants.size,
    };
  }, [enriched]);

  const markdown = useMemo(
    () => buildMarkdownReport(enriched, generatedAt),
    [enriched, generatedAt],
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  const print = () => {
    window.print();
  };

  if (!enriched.length) {
    return (
      <div className="mt-16 text-center anim-fade-up">
        <FileText
          size={32}
          className="mx-auto text-stone-400 mb-4"
          strokeWidth={1.5}
        />
        <h2 className="font-display text-2xl text-stone-800 mb-2">
          Sin datos para el informe
        </h2>
        <p className="text-stone-500 text-sm">
          Añade comentarios y vota antes de generar el informe.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 anim-fade-up">
      <div className="flex items-start justify-between mb-6 gap-4">
        <div>
          <h2 className="font-display text-3xl text-stone-900 leading-tight mb-1">
            Informe para management
          </h2>
          <p className="text-stone-500 text-sm">{fmtFullDate(generatedAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2 flex-shrink-0" data-print-hidden="true">
          <button
            type="button"
            onClick={print}
            className="bg-white border border-stone-300 text-stone-700 px-3 py-2 text-sm font-medium rounded-sm hover:border-stone-500 transition-colors flex items-center gap-1.5"
          >
            <Printer size={14} /> Imprimir / PDF
          </button>
          <button
            type="button"
            onClick={copy}
            className="bg-stone-900 text-stone-50 px-4 py-2 text-sm font-medium rounded-sm hover:bg-amber-700 transition-colors flex items-center gap-1.5"
          >
            {copied ? (
              <>
                <Check size={14} /> Copiado
              </>
            ) : (
              <>
                <Copy size={14} /> Copiar Markdown
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <SummaryStat label="Comentarios" value={enriched.length} />
        <SummaryStat label="Participantes" value={totals.participants} />
        <SummaryStat label="Acciones propuestas" value={totals.totalActions} />
        <SummaryStat label="Ejemplos" value={totals.totalExamples} />
      </div>

      <div className="space-y-6">
        {enriched.map(({ comment, stats }, i) => (
          <ReportCard
            key={comment.id}
            comment={comment}
            stats={stats}
            rank={i + 1}
          />
        ))}
      </div>

      <details
        className="mt-10 border border-stone-300 rounded-sm bg-white"
        data-print-hidden="true"
      >
        <summary className="px-4 py-3 cursor-pointer text-sm font-medium text-stone-700 hover:bg-stone-50">
          Ver Markdown del informe
        </summary>
        <pre className="p-4 text-xs font-mono text-stone-700 whitespace-pre-wrap border-t border-stone-200 max-h-96 overflow-auto">
          {markdown}
        </pre>
      </details>
    </div>
  );
}
