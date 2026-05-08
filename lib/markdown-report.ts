import { AREAS, type EnrichedComment } from "@/types/domain";
import { fmtFullDate } from "@/lib/format";

export function buildMarkdownReport(
  enriched: EnrichedComment[],
  generatedAt: number = Date.now(),
): string {
  const lines: string[] = [];
  lines.push(`# Informe de comentarios — Encuesta de satisfacción`);
  lines.push(`*Generado el ${fmtFullDate(generatedAt)}*`);
  lines.push("");
  lines.push(`**Total de comentarios:** ${enriched.length}`);
  lines.push("");
  lines.push("---");
  lines.push("");

  enriched.forEach(({ comment, stats }, i) => {
    const rank = String(i + 1).padStart(2, "0");
    lines.push(`## ${rank}. ${comment.text}`);
    lines.push("");

    const priorityLine = stats.voters
      ? `**Prioridad:** ${stats.avg.toFixed(2)}/3 (${stats.voters} ${stats.voters === 1 ? "voto" : "votos"})`
      : `**Prioridad:** sin votos`;
    lines.push(priorityLine);

    if (stats.topArea) {
      const area = AREAS.find((a) => a.id === stats.topArea);
      if (area) {
        const count = stats.areaCounts[stats.topArea];
        lines.push(
          `**Área recomendada:** ${area.label} (${count} ${count === 1 ? "voto" : "votos"})`,
        );
      }
    }

    lines.push(
      `**Distribución de área:** Equipo ${stats.areaCounts.team} · Sección ${stats.areaCounts.section} · Empresa ${stats.areaCounts.company}`,
    );
    lines.push("");

    if (comment.proposed_actions.length) {
      lines.push(`**Acciones propuestas:**`);
      [...comment.proposed_actions]
        .sort((a, b) => b.votes.length - a.votes.length)
        .forEach((a) => {
          const author = a.proposer?.display_name ?? "—";
          lines.push(`- (${a.votes.length}↑) ${a.text} — *${author}*`);
        });
      lines.push("");
    }

    if (comment.examples.length) {
      lines.push(`**Ejemplos:**`);
      comment.examples.forEach((e) => {
        const author = e.author?.display_name ?? "—";
        lines.push(`> «${e.text}» — *${author}*`);
      });
      lines.push("");
    }

    lines.push("---");
    lines.push("");
  });

  return lines.join("\n");
}
