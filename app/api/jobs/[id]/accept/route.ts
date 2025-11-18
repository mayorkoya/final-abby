// // app/api/jobs/[id]/accept/route.ts
// import { NextResponse } from "next/server";
// import { supabase } from "@/lib/supabase/client";

// export async function POST(
//   req: Request,
//   { params }: { params: { id: string } }
// ) {
//   try {
//     const jobId = params.id;

//     // Optional: you could extract the cleaner ID from request body if needed
//     const { cleaner_id } = await req.json().catch(() => ({}));

//     const { data, error } = await supabase
//       .from("bookings")
//       .update({
//         status: "accepted",
//         cleaner_id: cleaner_id || null, // if you have a cleaner field
//       })
//       .eq("id", jobId)
//       .select("*")
//       .single();

//     if (error) throw error;

//     return NextResponse.json({ success: true, data });
//   } catch (error: any) {
//     console.error("❌ Error accepting job:", error);
//     return NextResponse.json({ error: error.message }, { status: 500 });
//   }
// }
import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";

export const dynamic = 'force-dynamic';

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Comprehensive validation
    if (!params || !params.id) {
      return NextResponse.json(
        { error: "Job ID is required" }, 
        { status: 400 }
      );
    }

    const jobId = params.id.trim();
    if (!jobId) {
      return NextResponse.json(
        { error: "Valid Job ID is required" }, 
        { status: 400 }
      );
    }

    // Parse request body safely
    let cleaner_id = null;
    try {
      const body = await req.json();
      cleaner_id = body.cleaner_id || null;
    } catch (error) {
      console.log("No valid JSON body provided, proceeding without cleaner_id");
    }

    const { data, error } = await supabase
      .from("bookings")
      .update({
        status: "accepted",
        cleaner_id: cleaner_id,
      })
      .eq("id", jobId)
      .select("*")
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error("❌ Error accepting job:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" }, 
      { status: 500 }
    );
  }
}