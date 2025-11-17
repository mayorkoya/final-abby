import { supabase } from "@/lib/supabase/client";

export async function isProfileComplete(userId: string): Promise<boolean> {
  if (!userId) return false;

  try {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("full_name, address, avatar_url, phone")
      .eq("id", userId)
      .single();

    if (error) {
      console.error("Error fetching profile:", error);
      return false;
    }

    // Check required fields
    const requiredFields = ["full_name", "address", "avatar_url", "phone"];
    const complete = requiredFields.every((field) => Boolean(profile[field]));

    return complete;
  } catch (err) {
    console.error("Unexpected error checking profile completeness:", err);
    return false;
  }
}
