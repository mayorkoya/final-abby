"use client";

import SubscribeButton from "@/components/stripeComponents/SubscribeButton";

export default function PricingPage() {
  const plans = [
    { name: "Basic Clean", price: "$50/mo", priceId: "price_123" },
    { name: "Pro Clean", price: "$120/mo", priceId: "price_456" },
  ];

  const userEmail = "customer@example.com"; // replace with supabase user.email

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-8 bg-slate-50 p-8">
      <h1 className="text-3xl font-bold mb-4 text-slate-800">
        Choose Your Plan
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center"
          >
            <h2 className="text-xl font-semibold text-slate-800">
              {plan.name}
            </h2>
            <p className="text-lg text-slate-600 mt-2">{plan.price}</p>
            <div className="mt-4">
              <SubscribeButton email={userEmail} priceId={plan.priceId} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
