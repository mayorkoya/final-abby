// lib/stripeHelpers.ts
import stripe from "@/app/utils/stripe";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

// Ensure your profiles table has a column `stripe_customer_id`
export async function createOrGetStripeCustomer(userId: string) {
  // Check supabase for existing stripe_customer_id
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, stripe_customer_id, email")
    .eq("id", userId)
    .single();

  if (error && error.code !== "PGRST116") {
    console.error("supabase error", error);
  }

  if (profile?.stripe_customer_id) {
    // fetch customer from stripe to return full object
    const customer = await stripe.customers.retrieve(profile.stripe_customer_id);
    return customer;
  }

  // Create a new Stripe customer
  const customer = await stripe.customers.create({
    metadata: { userId },
    email: profile?.email ?? undefined,
  });

  // Save stripe_customer_id into profiles
  await supabase.from("profiles").update({ stripe_customer_id: customer.id }).eq("id", userId);

  return customer;
}
