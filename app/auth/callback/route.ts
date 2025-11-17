import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");

  if (code) {
    // ✅ Await your async Supabase client
    const supabase = await createClient();

    // ✅ Exchange the code for a session
    await supabase.auth.exchangeCodeForSession(code);
  }

  // Redirect user to home page (or dashboard)
  return NextResponse.redirect(requestUrl.origin);
}
