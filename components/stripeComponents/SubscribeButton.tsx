"use client";

import { loadStripe } from "@stripe/stripe-js";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

export default function SubscribeButton({
  email,
  priceId,
}: {
  email: string;
  priceId: string;
}) {
  const handleClick = async () => {
    const res = await fetch("/api/create-checkout-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, priceId }),
    });

    const { url } = await res.json();
    window.location.href = url;
  };

  return (
    <button
      onClick={handleClick}
      className="bg-teal-600 text-white px-5 py-3 rounded-xl hover:bg-teal-700 transition"
    >
      Subscribe
    </button>
  );
}
