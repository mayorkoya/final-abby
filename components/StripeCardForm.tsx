// components/StripeCardForm.tsx
"use client";

import React, { useState } from "react";
import {
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";

type Props = {
  clientSecret: string;
  onPaymentSuccess?: (data?: any) => void;
  onPaymentError?: (err: any) => void;
};

export default function StripeCardForm({
  clientSecret,
  onPaymentSuccess,
  onPaymentError,
}: Props) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!stripe || !elements) {
      setError("Stripe has not loaded yet.");
      setLoading(false);
      return;
    }

    try {
      const result = await stripe.confirmPayment({
        elements,
        // `confirmParams.return_url` is required for redirect-based flows (SCA).
        // Use `redirect: "if_required"` so Stripe will only redirect if needed.
        confirmParams: {
          return_url: window.location.origin + "/subscription-success",
        },
        redirect: "if_required",
      });

      if (result.error) {
        // Problem confirming the payment
        setError(result.error.message ?? "Payment error");
        onPaymentError?.(result.error);
      } else {
        // If no error and no redirect needed, subscription/payment succeeded
        onPaymentSuccess?.(result);
      }
    } catch (err: any) {
      setError(err?.message ?? "Unexpected error");
      onPaymentError?.(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-3 border rounded-md">
        <PaymentElement />
      </div>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={!stripe || loading}
        className="w-full bg-teal-600 text-white py-2 rounded-md disabled:opacity-60"
      >
        {loading ? "Processing…" : "Confirm payment"}
      </button>
    </form>
  );
}
