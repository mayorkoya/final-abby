// utils/stripe.ts
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-10-29.clover", // use the latest version shown in your Stripe dashboard
});

export default stripe;
