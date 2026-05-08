import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { fetchAllComments } from "@/lib/queries";
import { ReportView } from "@/components/report/ReportView";

export default async function ReportPage() {
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const comments = await fetchAllComments(supabase);
  return <ReportView initial={comments} />;
}
