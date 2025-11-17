// app/api/jobs/route.ts
import { supabase } from "@/lib/supabase/client";
import { NextResponse } from "next/server";
; // or client depending on your setup

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || "pending";

  const { data, error } = await supabase
    .from("bookings")
    .select(`
      id,
      address,
      booking_date,
      service_type,
      total_price,
      duration_hours,
      status,
      special_instructions
    
    `)
    .eq("status", "pending")
    .order("booking_date", { ascending: true })
    

  if (error) {
    console.error("❌ Error fetching jobs:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ jobs: data || []});
}
