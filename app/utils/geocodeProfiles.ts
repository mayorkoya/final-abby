import { createClient } from "@supabase/supabase-js";

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

async function geocodeProfiles() {
  const { data: profiles, error } = await supabase
    .from("profiles")
    .select("id, address")
    .is("latitude", null)
    .not("address", "is", null);

  if (error) {
    console.error("Error fetching profiles:", error);
    return;
  }

  for (const profile of profiles) {
    if (!profile.address || profile.address.trim().length < 5) continue;

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(profile.address)}&limit=1`,
        {
          headers: {
            "User-Agent": "SparkleApp/1.0 (contact@sparkleapp.com)",
          },
        }
      );

      const data = await response.json();

      if (!data || data.length === 0) {
        console.warn(`No results for profile ${profile.id} (${profile.address})`);
        continue;
      }

      const { lat, lon } = data[0];
      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          latitude: parseFloat(lat),
          longitude: parseFloat(lon),
        })
        .eq("id", profile.id);

      if (updateError) {
        console.error(`Error updating profile ${profile.id}:`, updateError);
      } else {
        console.log(`✅ Geocoded profile ${profile.id}: ${lat}, ${lon}`);
      }

      // Respect Nominatim rate limit
      await new Promise((resolve) => setTimeout(resolve, 1000));
    } catch (err) {
      console.error(`Error geocoding profile ${profile.id}:`, err);
    }
  }

  console.log("🎉 Geocoding complete!");
}

geocodeProfiles();
