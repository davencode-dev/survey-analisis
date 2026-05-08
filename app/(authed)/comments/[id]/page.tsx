import { notFound, redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { fetchCommentById } from "@/lib/queries";
import { CommentDetail } from "@/components/comments/CommentDetail";

type Params = { id: string };

export default async function CommentDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { id } = await params;
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const comment = await fetchCommentById(supabase, id);
  if (!comment) notFound();

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <CommentDetail
      initial={comment}
      currentUserId={user.id}
      currentUserDisplayName={profile?.display_name ?? ""}
    />
  );
}
