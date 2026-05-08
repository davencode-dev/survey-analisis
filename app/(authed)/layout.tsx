import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { Header } from "@/components/layout/Header";
import { Tabs } from "@/components/layout/Tabs";
import { NameGate } from "@/components/layout/NameGate";

export default async function AuthedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, display_name")
    .eq("id", user.id)
    .maybeSingle();

  const displayName = profile?.display_name?.trim() ?? "";
  const needsName = !displayName;

  const { count: commentsCount } = await supabase
    .from("comments")
    .select("id", { count: "exact", head: true });

  return (
    <>
      <Header displayName={displayName || user.email || "Tú"} />
      <Tabs commentsCount={commentsCount ?? 0} />
      <main className="max-w-3xl mx-auto px-5 pb-32">{children}</main>
      {needsName && <NameGate />}
    </>
  );
}
