import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { fetchAllComments } from "@/lib/queries";
import { CommentsList } from "@/components/comments/CommentsList";

export default async function CommentsPage() {
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const comments = await fetchAllComments(supabase);

  return <CommentsList initial={comments} currentUserId={user.id} />;
}
