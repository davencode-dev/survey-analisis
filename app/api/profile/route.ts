import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await getSupabaseServerClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { display_name?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const displayName =
    typeof body.display_name === "string" ? body.display_name.trim() : "";

  if (!displayName) {
    return NextResponse.json(
      { error: "display_name is required" },
      { status: 400 },
    );
  }

  if (displayName.length > 80) {
    return NextResponse.json(
      { error: "display_name too long" },
      { status: 400 },
    );
  }

  const { error } = await supabase
    .from("profiles")
    .upsert({ id: user.id, display_name: displayName });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, display_name: displayName });
}
