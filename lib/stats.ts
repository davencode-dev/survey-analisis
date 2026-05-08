import type { AreaId } from "@/types/db";
import type {
  CommentStats,
  CommentWithRelations,
  EnrichedComment,
} from "@/types/domain";

export function getCommentStats(c: CommentWithRelations): CommentStats {
  const importance = c.importance_votes ?? [];
  const sum = importance.reduce((a, v) => a + v.value, 0);
  const voters = importance.length;
  const avg = voters ? sum / voters : 0;

  const areaCounts: Record<AreaId, number> = { team: 0, section: 0, company: 0 };
  for (const v of c.area_votes ?? []) {
    areaCounts[v.area]++;
  }

  let topArea: AreaId | null = null;
  let topAreaCount = 0;
  (Object.keys(areaCounts) as AreaId[]).forEach((k) => {
    if (areaCounts[k] > topAreaCount) {
      topArea = k;
      topAreaCount = areaCounts[k];
    }
  });

  return {
    voters,
    sum,
    avg,
    score: sum,
    areaCounts,
    topArea,
    actionsCount: (c.proposed_actions ?? []).length,
    examplesCount: (c.examples ?? []).length,
  };
}

export function enrichAndSortComments(
  comments: CommentWithRelations[],
): EnrichedComment[] {
  return comments
    .map((comment) => ({ comment, stats: getCommentStats(comment) }))
    .sort((a, b) => {
      if (b.stats.score !== a.stats.score) return b.stats.score - a.stats.score;
      const at = new Date(a.comment.created_at).getTime();
      const bt = new Date(b.comment.created_at).getTime();
      return bt - at;
    });
}
