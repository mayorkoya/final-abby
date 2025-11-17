"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { SubscriptionTier } from "@/types/types2";
import { Profile } from "@/types/types";
import { CheckCircle, X, Star, Zap, Crown, User } from "lucide-react";

export default function SubscriptionPage() {
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionTier | null>(
    null
  );
  const router = useRouter();

  const subscriptionPlans = [
    {
      type: "free" as SubscriptionTier,
      name: "Free Plan",
      price: "$0",
      priceId: "", // No price ID for free
      description: "Basic cleaning features",
      features: [
        "Up to 2 bookings per month",
        "Standard support",
        "Basic cleaner matching",
        "24-hour response time",
      ],
      icon: User,
      popular: false,
    },
    {
      type: "basic" as SubscriptionTier,
      name: "Basic Plan",
      price: "$50.00",
      priceId: process.env.NEXT_PUBLIC_STRIPE_BASIC_PRICE_ID!, // You'll set this in env
      description: "Perfect for regular cleaning",
      features: [
        "Up to 8 bookings per month",
        "Priority support",
        "Advanced cleaner matching",
        "4-hour response time",
        "Recurring booking options",
        "No booking fees",
      ],
      icon: Star,
      popular: true,
    },
    {
      type: "premium" as SubscriptionTier,
      name: "Premium Plan",
      price: "$120.00",
      priceId: process.env.NEXT_PUBLIC_STRIPE_PREMIUM_PRICE_ID!, // You'll set this in env
      description: "Best for busy households",
      features: [
        "Unlimited bookings",
        "24/7 premium support",
        "Dedicated cleaner matching",
        "1-hour response time",
        "Recurring bookings",
        "No booking fees",
        "Priority scheduling",
        "Quality guarantee",
      ],
      icon: Crown,
      popular: false,
    },
  ];

  useEffect(() => {
    fetchUserAndData();
  }, []);

  const fetchUserAndData = async () => {
    try {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) {
        router.push("/auth/login");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authUser.id)
        .single();

      setCurrentUser(profile);
      setSelectedPlan(profile?.subscription_type || "free");
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (
    planType: SubscriptionTier,
    priceId: string
  ) => {
    if (planType === "free") {
      // Handle free plan selection
      await updateSubscription("free");
      return;
    }

    if (!currentUser) {
      alert("Please log in to subscribe");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/stripe/create-subscription", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          priceId,
          customerEmail: currentUser.email,
          customerId: currentUser.stripe_customer_id,
          planType,
        }),
      });

      const data = await response.json();

      if (data.error) {
        alert(data.error);
        return;
      }

      // Redirect to Stripe Checkout
      window.location.href = data.sessionUrl;
    } catch (error) {
      console.error("Error creating subscription:", error);
      alert("Failed to create subscription");
    } finally {
      setLoading(false);
    }
  };

  const updateSubscription = async (planType: SubscriptionTier) => {
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          subscription_type: planType,
          subscription_updated_at: new Date().toISOString(),
        })

        .eq("id", currentUser?.id);

      console.log(currentUser?.stripe_customer_id);

      if (error) throw error;

      setCurrentUser((prev) =>
        prev ? { ...prev, subscription_type: planType } : null
      );
      alert(`Successfully switched to ${planType} plan!`);
    } catch (error) {
      console.error("Error updating subscription:", error);
      alert("Failed to update subscription");
    }
  };

  const handleManageBilling = async () => {
    if (!currentUser?.stripe_customer_id) {
      alert("No subscription found");
      return;
    }

    try {
      const response = await fetch("/api/stripe/create-portal-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customerId: currentUser.stripe_customer_id,
          returnUrl: window.location.href,
        }),
      });

      const data = await response.json();

      if (data.error) {
        alert(data.error);
        return;
      }

      window.location.href = data.url;
    } catch (error) {
      console.error("Error creating portal session:", error);
      alert("Failed to manage billing");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-teal-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-slate-800 mb-4">
            Choose Your Plan
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Select the perfect subscription plan for your cleaning needs.
            Upgrade, downgrade, or cancel anytime.
          </p>
        </div>

        {/* Current Plan Status */}
        {currentUser && (
          <div className="max-w-md mx-auto mb-8 p-6 bg-white rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Current Plan</p>
                <p className="text-2xl font-bold text-slate-800 capitalize">
                  {currentUser.subscription_type}
                </p>
              </div>
              {currentUser.subscription_type !== "free" && (
                <button
                  onClick={handleManageBilling}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                >
                  Manage Billing
                </button>
              )}
            </div>
          </div>
        )}

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {subscriptionPlans.map((plan) => {
            const IconComponent = plan.icon;
            const isCurrentPlan = currentUser?.subscription_type === plan.type;
            const isSelected = selectedPlan === plan.type;

            return (
              <div
                key={plan.type}
                className={`relative bg-white rounded-2xl shadow-sm border-2 transition-all duration-200 ${
                  isSelected
                    ? "border-teal-500 shadow-lg scale-105"
                    : "border-slate-200 hover:border-slate-300"
                } ${
                  plan.popular ? "ring-2 ring-teal-500 ring-opacity-50" : ""
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-teal-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="p-8">
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className={`p-2 rounded-lg ${
                        plan.type === "free"
                          ? "bg-blue-100 text-blue-600"
                          : plan.type === "basic"
                          ? "bg-green-100 text-green-600"
                          : "bg-purple-100 text-purple-600"
                      }`}
                    >
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-800">
                        {plan.name}
                      </h3>
                      <p className="text-slate-600">{plan.description}</p>
                    </div>
                  </div>

                  <div className="mb-6">
                    <span className="text-4xl font-bold text-slate-800">
                      {plan.price}
                    </span>
                    <span className="text-slate-500">/month</span>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                        <span className="text-slate-600">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {isCurrentPlan ? (
                    <button
                      disabled
                      className="w-full py-3 bg-slate-100 text-slate-400 rounded-xl font-semibold cursor-not-allowed"
                    >
                      Current Plan
                    </button>
                  ) : (
                    <button
                      onClick={() => handleSubscribe(plan.type, plan.priceId)}
                      disabled={loading}
                      className={`w-full py-3 rounded-xl font-semibold transition-all duration-200 ${
                        plan.type === "free"
                          ? "bg-blue-500 hover:bg-blue-600 text-white"
                          : plan.type === "basic"
                          ? "bg-green-500 hover:bg-green-600 text-white"
                          : "bg-purple-500 hover:bg-purple-600 text-white"
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {loading ? (
                        <div className="flex items-center justify-center gap-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          Processing...
                        </div>
                      ) : plan.type === "free" ? (
                        "Select Free Plan"
                      ) : (
                        `Subscribe to ${plan.name}`
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto mt-16">
          <h2 className="text-3xl font-bold text-center text-slate-800 mb-8">
            Frequently Asked Questions
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="font-semibold text-slate-800 mb-2">
                  Can I change plans anytime?
                </h3>
                <p className="text-slate-600">
                  Yes, you can upgrade, downgrade, or cancel your subscription
                  at any time.
                </p>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="font-semibold text-slate-800 mb-2">
                  Is there a free trial?
                </h3>
                <p className="text-slate-600">
                  All paid plans come with a 14-day free trial. No credit card
                  required.
                </p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="font-semibold text-slate-800 mb-2">
                  What payment methods do you accept?
                </h3>
                <p className="text-slate-600">
                  We accept all major credit cards, debit cards, and PayPal.
                </p>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="font-semibold text-slate-800 mb-2">
                  How do cancellations work?
                </h3>
                <p className="text-slate-600">
                  Cancel anytime. You'll keep access until the end of your
                  billing period.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
