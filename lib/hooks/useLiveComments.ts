"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  RealtimePostgresChangesPayload,
  RealtimeChannel,
} from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { CommentWithRelations, ProfileRef } from "@/types/domain";
import type { Tables, AreaId, ImportanceValue } from "@/types/db";

type CommentRow = Tables<"comments">;
type ImportanceRow = Tables<"importance_votes">;
type AreaRow = Tables<"area_votes">;
type ActionRow = Tables<"proposed_actions">;
type ActionVoteRow = Tables<"action_votes">;
type ExampleRow = Tables<"examples">;
type ProfileRow = Tables<"profiles">;

const TABLES = [
  "comments",
  "importance_votes",
  "area_votes",
  "proposed_actions",
  "action_votes",
  "examples",
  "profiles",
] as const;

type AnyPayload = RealtimePostgresChangesPayload<Record<string, unknown>>;

function emptyComment(row: CommentRow): CommentWithRelations {
  return {
    ...row,
    author: null,
    importance_votes: [],
    area_votes: [],
    proposed_actions: [],
    examples: [],
  };
}

function applyProfileToComment(
  comment: CommentWithRelations,
  profile: ProfileRow,
): CommentWithRelations {
  let next = comment;
  if (comment.created_by === profile.id) {
    next = {
      ...next,
      author: { id: profile.id, display_name: profile.display_name },
    };
  }
  if (
    next.proposed_actions.some((a) => a.proposed_by === profile.id) ||
    next.examples.some((e) => e.added_by === profile.id)
  ) {
    next = {
      ...next,
      proposed_actions: next.proposed_actions.map((a) =>
        a.proposed_by === profile.id
          ? {
              ...a,
              proposer: { id: profile.id, display_name: profile.display_name },
            }
          : a,
      ),
      examples: next.examples.map((e) =>
        e.added_by === profile.id
          ? {
              ...e,
              author: { id: profile.id, display_name: profile.display_name },
            }
          : e,
      ),
    };
  }
  return next;
}

export function useLiveComments(
  initial: CommentWithRelations[],
): [
  CommentWithRelations[],
  React.Dispatch<React.SetStateAction<CommentWithRelations[]>>,
] {
  const [comments, setComments] = useState<CommentWithRelations[]>(initial);
  const profilesCache = useRef<Map<string, ProfileRef>>(new Map());

  // Pre-poblar la caché de perfiles con lo que ya conocemos.
  useEffect(() => {
    for (const c of initial) {
      if (c.author) profilesCache.current.set(c.author.id, c.author);
      for (const a of c.proposed_actions) {
        if (a.proposer) profilesCache.current.set(a.proposer.id, a.proposer);
      }
      for (const e of c.examples) {
        if (e.author) profilesCache.current.set(e.author.id, e.author);
      }
    }
  }, [initial]);

  const fetchProfile = useCallback(async (id: string): Promise<ProfileRef> => {
    const cached = profilesCache.current.get(id);
    if (cached) return cached;
    const supabase = getSupabaseBrowserClient();
    const { data } = await supabase
      .from("profiles")
      .select("id, display_name")
      .eq("id", id)
      .maybeSingle();
    const ref: ProfileRef = data
      ? { id: data.id, display_name: data.display_name }
      : { id, display_name: "" };
    profilesCache.current.set(id, ref);
    return ref;
  }, []);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    const channel: RealtimeChannel = supabase.channel("comments-live");

    const handleComment = async (payload: AnyPayload) => {
      if (payload.eventType === "INSERT") {
        const row = payload.new as CommentRow;
        const author = await fetchProfile(row.created_by);
        setComments((prev) => {
          if (prev.some((c) => c.id === row.id)) return prev;
          return [...prev, { ...emptyComment(row), author }];
        });
      } else if (payload.eventType === "DELETE") {
        const row = payload.old as Partial<CommentRow>;
        if (!row.id) return;
        setComments((prev) => prev.filter((c) => c.id !== row.id));
      } else if (payload.eventType === "UPDATE") {
        const row = payload.new as CommentRow;
        setComments((prev) =>
          prev.map((c) =>
            c.id === row.id ? { ...c, text: row.text, created_at: row.created_at } : c,
          ),
        );
      }
    };

    const handleImportance = (payload: AnyPayload) => {
      if (payload.eventType === "INSERT" || payload.eventType === "UPDATE") {
        const row = payload.new as ImportanceRow;
        setComments((prev) =>
          prev.map((c) => {
            if (c.id !== row.comment_id) return c;
            const others = c.importance_votes.filter(
              (v) => v.user_id !== row.user_id,
            );
            return {
              ...c,
              importance_votes: [
                ...others,
                { user_id: row.user_id, value: row.value as ImportanceValue },
              ],
            };
          }),
        );
      } else if (payload.eventType === "DELETE") {
        const row = payload.old as Partial<ImportanceRow>;
        if (!row.comment_id || !row.user_id) return;
        setComments((prev) =>
          prev.map((c) =>
            c.id === row.comment_id
              ? {
                  ...c,
                  importance_votes: c.importance_votes.filter(
                    (v) => v.user_id !== row.user_id,
                  ),
                }
              : c,
          ),
        );
      }
    };

    const handleArea = (payload: AnyPayload) => {
      if (payload.eventType === "INSERT" || payload.eventType === "UPDATE") {
        const row = payload.new as AreaRow;
        setComments((prev) =>
          prev.map((c) => {
            if (c.id !== row.comment_id) return c;
            const others = c.area_votes.filter((v) => v.user_id !== row.user_id);
            return {
              ...c,
              area_votes: [
                ...others,
                { user_id: row.user_id, area: row.area as AreaId },
              ],
            };
          }),
        );
      } else if (payload.eventType === "DELETE") {
        const row = payload.old as Partial<AreaRow>;
        if (!row.comment_id || !row.user_id) return;
        setComments((prev) =>
          prev.map((c) =>
            c.id === row.comment_id
              ? {
                  ...c,
                  area_votes: c.area_votes.filter(
                    (v) => v.user_id !== row.user_id,
                  ),
                }
              : c,
          ),
        );
      }
    };

    const handleProposedAction = async (payload: AnyPayload) => {
      if (payload.eventType === "INSERT") {
        const row = payload.new as ActionRow;
        const proposer = await fetchProfile(row.proposed_by);
        setComments((prev) =>
          prev.map((c) =>
            c.id === row.comment_id
              ? {
                  ...c,
                  proposed_actions: c.proposed_actions.some((a) => a.id === row.id)
                    ? c.proposed_actions
                    : [
                        ...c.proposed_actions,
                        { ...row, proposer, votes: [] },
                      ],
                }
              : c,
          ),
        );
      } else if (payload.eventType === "DELETE") {
        const row = payload.old as Partial<ActionRow>;
        if (!row.id) return;
        setComments((prev) =>
          prev.map((c) => ({
            ...c,
            proposed_actions: c.proposed_actions.filter((a) => a.id !== row.id),
          })),
        );
      }
    };

    const handleActionVote = (payload: AnyPayload) => {
      if (payload.eventType === "INSERT") {
        const row = payload.new as ActionVoteRow;
        setComments((prev) =>
          prev.map((c) => ({
            ...c,
            proposed_actions: c.proposed_actions.map((a) =>
              a.id === row.action_id
                ? a.votes.some((v) => v.user_id === row.user_id)
                  ? a
                  : { ...a, votes: [...a.votes, { user_id: row.user_id }] }
                : a,
            ),
          })),
        );
      } else if (payload.eventType === "DELETE") {
        const row = payload.old as Partial<ActionVoteRow>;
        if (!row.action_id || !row.user_id) return;
        setComments((prev) =>
          prev.map((c) => ({
            ...c,
            proposed_actions: c.proposed_actions.map((a) =>
              a.id === row.action_id
                ? {
                    ...a,
                    votes: a.votes.filter((v) => v.user_id !== row.user_id),
                  }
                : a,
            ),
          })),
        );
      }
    };

    const handleExample = async (payload: AnyPayload) => {
      if (payload.eventType === "INSERT") {
        const row = payload.new as ExampleRow;
        const author = await fetchProfile(row.added_by);
        setComments((prev) =>
          prev.map((c) =>
            c.id === row.comment_id
              ? {
                  ...c,
                  examples: c.examples.some((e) => e.id === row.id)
                    ? c.examples
                    : [...c.examples, { ...row, author }],
                }
              : c,
          ),
        );
      } else if (payload.eventType === "DELETE") {
        const row = payload.old as Partial<ExampleRow>;
        if (!row.id) return;
        setComments((prev) =>
          prev.map((c) => ({
            ...c,
            examples: c.examples.filter((e) => e.id !== row.id),
          })),
        );
      }
    };

    const handleProfile = (payload: AnyPayload) => {
      if (payload.eventType === "INSERT" || payload.eventType === "UPDATE") {
        const row = payload.new as ProfileRow;
        const ref: ProfileRef = {
          id: row.id,
          display_name: row.display_name,
        };
        profilesCache.current.set(row.id, ref);
        setComments((prev) => prev.map((c) => applyProfileToComment(c, row)));
      }
    };

    const handlers: Record<(typeof TABLES)[number], (p: AnyPayload) => void> = {
      comments: handleComment,
      importance_votes: handleImportance,
      area_votes: handleArea,
      proposed_actions: handleProposedAction,
      action_votes: handleActionVote,
      examples: handleExample,
      profiles: handleProfile,
    };

    for (const table of TABLES) {
      channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table },
        handlers[table],
      );
    }

    channel.subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchProfile]);

  return [comments, setComments];
}
