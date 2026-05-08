import type { AreaId, ImportanceValue, Tables } from "@/types/db";

export type ProfileRef = { id: string; display_name: string };

export type ImportanceVote = Pick<
  Tables<"importance_votes">,
  "user_id" | "value"
>;

export type AreaVote = Pick<Tables<"area_votes">, "user_id" | "area">;

export type ActionWithVotes = Tables<"proposed_actions"> & {
  proposer: ProfileRef | null;
  votes: { user_id: string }[];
};

export type ExampleWithAuthor = Tables<"examples"> & {
  author: ProfileRef | null;
};

export type CommentWithRelations = Tables<"comments"> & {
  author: ProfileRef | null;
  importance_votes: ImportanceVote[];
  area_votes: AreaVote[];
  proposed_actions: ActionWithVotes[];
  examples: ExampleWithAuthor[];
};

export type CommentStats = {
  voters: number;
  sum: number;
  avg: number;
  score: number;
  areaCounts: Record<AreaId, number>;
  topArea: AreaId | null;
  actionsCount: number;
  examplesCount: number;
};

export type EnrichedComment = {
  comment: CommentWithRelations;
  stats: CommentStats;
};

export const AREAS: { id: AreaId; label: string; desc: string }[] = [
  { id: "team", label: "Equipo", desc: "Nuestro equipo" },
  { id: "section", label: "Sección", desc: "Sección o laboratorio" },
  { id: "company", label: "Empresa", desc: "Toda la empresa" },
];

export const IMPORTANCE: { value: ImportanceValue; label: string }[] = [
  { value: 1, label: "Baja" },
  { value: 2, label: "Media" },
  { value: 3, label: "Alta" },
];
