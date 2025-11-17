import { stripe } from "@/lib/stripe";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  const body = await req.text();
  const h = await headers();
  const signature = h.get("stripe-signature")!;

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error: any) {
    console.error("❌ Webhook Error:", error.message);
    return new NextResponse(`Webhook Error: ${error.message}`, { status: 400 });
  }

  const object = event.data.object as any;

  switch (event.type) {
    case "checkout.session.completed": {
      const customer = object.customer;
      const subscription = object.subscription;

      await supabaseAdmin
        .from("profiles")
        .update({
          stripe_subscription_id: subscription,
          subscription_status: "active",
        })
        .eq("stripe_customer_id", customer);

      break;
    }

    case "customer.subscription.deleted": {
      await supabaseAdmin
        .from("profiles")
        .update({
          subscription_status: "canceled",
        })
        .eq("stripe_subscription_id", object.id);
      break;
    }

    case "invoice.payment_failed": {
      await supabaseAdmin
        .from("profiles")
        .update({
          subscription_status: "past_due",
        })
        .eq("stripe_subscription_id", object.subscription);
      break;
    }
  }

  return new NextResponse("Webhook received", { status: 200 });
}
