import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/db";
import type { CommentWithRelations } from "@/types/domain";

const FULL_SELECT = `
  id, text, created_by, created_at,
  author:profiles!comments_created_by_fkey ( id, display_name ),
  importance_votes ( user_id, value ),
  area_votes ( user_id, area ),
  proposed_actions (
    id, comment_id, text, proposed_by, created_at,
    proposer:profiles!proposed_actions_proposed_by_fkey ( id, display_name ),
    votes:action_votes ( user_id )
  ),
  examples (
    id, comment_id, text, added_by, created_at,
    author:profiles!examples_added_by_fkey ( id, display_name )
  )
`;

type Client = SupabaseClient<Database>;

export async function fetchAllComments(
  supabase: Client,
): Promise<CommentWithRelations[]> {
  const { data, error } = await supabase
    .from("comments")
    .select(FULL_SELECT)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as unknown as CommentWithRelations[];
}

export async function fetchCommentById(
  supabase: Client,
  id: string,
): Promise<CommentWithRelations | null> {
  const { data, error } = await supabase
    .from("comments")
    .select(FULL_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return (data as unknown as CommentWithRelations) ?? null;
}
