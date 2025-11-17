// components/test-stripe-config.tsx
"use client";

import { useEffect } from "react";

export default function TestStripeConfig() {
  useEffect(() => {
    console.log(
      "Stripe Publishable Key:",
      process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
    );
    console.log(
      "Stripe Secret Key available:",
      !!process.env.STRIPE_SECRET_KEY
    );
  }, []);

  return null;
}
