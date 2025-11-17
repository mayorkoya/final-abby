import { NextRequest, NextResponse} from "next/server";
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

export async function POST(req: NextRequest) {
  const { amount} = await req.json();

  if (!amount) {
    return new Response("Missing required fields", { status: 400 });
  }

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount,
      currency: "usd",
      automatic_payment_methods: {enabled: true},
    });

    return NextResponse.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    console.error("Error creating payment intent:", error);
    return new Response("Error creating payment intent", { status: 500 });
  }
}
