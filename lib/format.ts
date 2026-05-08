export function fmtShortDate(ts: string | number | Date | null | undefined): string {
  if (!ts) return "";
  const d = typeof ts === "string" || typeof ts === "number" ? new Date(ts) : ts;
  return d.toLocaleDateString("es-ES", { day: "numeric", month: "short" });
}

export function fmtFullDate(ts: string | number | Date | null | undefined): string {
  if (!ts) return "";
  const d = typeof ts === "string" || typeof ts === "number" ? new Date(ts) : ts;
  return d.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
