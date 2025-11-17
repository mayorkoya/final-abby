"use client";

import React, { useState, useEffect } from "react";
import {
  Crown,
  Star,
  Sparkles,
  CreditCard,
  Shield,
  Check,
  Zap,
  Home,
  Clock,
  Users,
  Award,
  CheckCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Elements } from "@stripe/react-stripe-js";
import StripeCardForm from "@/components/stripe-card-form";
import { loadStripe } from "@stripe/stripe-js";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

interface ProfileData {
  id: string;
  full_name: string;
  user_type: string;
  subscription_type?: "free" | "basic" | "premium" | "pro" | "base" | "graded";
  stripe_customer_id?: string;
  subscription_status?: string;
}

interface PaymentState {
  processing: boolean;
  clientSecret: string | null;
  error: string | null;
}

// Customer subscription tiers
const CustomerTiers = [
  {
    tier: "basic",
    title: "Basic",
    icon: Home,
    price: 999, // $9.99/month
    features: [
      "Up to 2 cleanings per month",
      "Standard cleaning services",
      "Basic customer support",
      "24-hour booking notice",
      "Cancel up to 12 hours before",
    ],
  },
  {
    tier: "premium",
    title: "Premium",
    icon: Star,
    price: 1999, // $19.99/month
    features: [
      "Up to 5 cleanings per month",
      "Priority booking",
      "Deep cleaning included",
      "4-hour response time support",
      "Cancel up to 6 hours before",
      "Eco-friendly products",
    ],
  },
  {
    tier: "pro",
    title: "Pro",
    icon: Crown,
    price: 2999, // $29.99/month
    features: [
      "Unlimited cleanings",
      "VIP priority booking",
      "All cleaning types included",
      "24/7 premium support",
      "Last-minute cancellations (2 hours)",
      "Premium eco-friendly products",
      "Monthly deep cleaning",
      "Satisfaction guarantee",
    ],
  },
];

// Cleaner subscription tiers
const CleanerTiers = [
  {
    tier: "base",
    title: "Base Plan",
    icon: Users,
    price: 1999, // $19.99/month
    features: [
      "Accept up to 20 jobs per month",
      "Basic customer matching",
      "Standard profile visibility",
      "Customer reviews and ratings",
      "Weekly payout processing",
      "Email support",
    ],
  },
  {
    tier: "graded",
    title: "Graded Plan",
    icon: Award,
    price: 3999, // $39.99/month
    features: [
      "Unlimited job acceptance",
      "Priority job matching",
      "Featured profile placement",
      "Advanced analytics dashboard",
      "Direct customer messaging",
      "24/7 phone support",
      "Next-day payout processing",
      "Professional training resources",
      "Insurance coverage",
    ],
  },
];

const SubscriptionPage = () => {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedTier, setSelectedTier] = useState<string>("");

  const [paymentState, setPaymentState] = useState<PaymentState>({
    processing: false,
    clientSecret: null,
    error: null,
  });

  useEffect(() => {
    const initializeProfile = async () => {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (!authUser) {
        router.push("/auth/login");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select(
          "id, full_name, user_type, subscription_type, stripe_customer_id, subscription_status"
        )
        .eq("id", authUser.id)
        .single();

      if (profile) {
        setProfile(profile);
        // Set default selection based on user type
        if (profile.user_type === "cleaner") {
          setSelectedTier(
            profile.subscription_type === "free"
              ? "base"
              : profile.subscription_type || "base"
          );
        } else {
          setSelectedTier(
            profile.subscription_type === "free"
              ? "basic"
              : profile.subscription_type || "basic"
          );
        }
      }

      setLoading(false);
    };

    initializeProfile();
  }, [router]);

  const getSubscriptionAmount = (tier: string): number => {
    const allTiers = [...CustomerTiers, ...CleanerTiers];
    const tierData = allTiers.find((t) => t.tier === tier);
    return tierData?.price || 0;
  };

  const getSubscriptionPrice = (tier: string) => {
    const amount = getSubscriptionAmount(tier);
    return amount > 0 ? `$${(amount / 100).toFixed(2)}/month` : "Free";
  };

  const createPaymentIntent = async (tier: string) => {
    const amount = getSubscriptionAmount(tier);
    if (amount === 0) return null;

    try {
      setPaymentState((prev) => ({ ...prev, error: null }));

      const response = await fetch("/api/stripe/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: amount,
          currency: "usd",
          metadata: {
            userId: profile?.id,
            subscriptionType: tier,
            userType: profile?.user_type,
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create payment intent");
      }

      if (data.clientSecret) {
        setPaymentState((prev) => ({
          ...prev,
          clientSecret: data.clientSecret,
        }));
        return data.clientSecret;
      } else {
        throw new Error("No client secret received");
      }
    } catch (error: any) {
      setPaymentState((prev) => ({ ...prev, error: error.message }));
      return null;
    }
  };

  const handleTierSelect = async (tier: string) => {
    setSelectedTier(tier);
    setPaymentState((prev) => ({ ...prev, clientSecret: null, error: null }));

    // Create payment intent for paid tiers
    if (getSubscriptionAmount(tier) > 0) {
      await createPaymentIntent(tier);
    }
  };

  const handlePaymentSuccess = async (paymentIntentId: string) => {
    if (!profile) return;

    setPaymentState((prev) => ({ ...prev, processing: true }));

    try {
      const response = await fetch("/api/stripe/confirm-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentIntentId,
          userId: profile.id,
          subscriptionTier: selectedTier,
          userType: profile.user_type,
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Update profile with new subscription
        const { error } = await supabase
          .from("profiles")
          .update({
            subscription_type: selectedTier,
            subscription_status: "active",
            stripe_customer_id: data.customerId || data.paymentIntent.customer,
            updated_at: new Date().toISOString(),
          })
          .eq("id", profile.id);

        if (error) throw error;

        // Refresh profile data
        const { data: updatedProfile } = await supabase
          .from("profiles")
          .select(
            "id, full_name, user_type, subscription_type, stripe_customer_id, subscription_status"
          )
          .eq("id", profile.id)
          .single();

        if (updatedProfile) {
          setProfile(updatedProfile);
        }

        alert("Subscription activated successfully!");
        router.push("/account");
      } else {
        throw new Error(data.error || "Payment verification failed");
      }
    } catch (error: any) {
      setPaymentState((prev) => ({ ...prev, error: error.message }));
    } finally {
      setPaymentState((prev) => ({ ...prev, processing: false }));
    }
  };

  const handlePaymentError = (error: string) => {
    setPaymentState((prev) => ({ ...prev, error }));
  };

  const isCurrentSubscription = (tier: string) => {
    return profile?.subscription_type === tier;
  };

  const isFreeUser = () => {
    return profile?.subscription_type === "free";
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading subscription options...</p>
        </div>
      </div>
    );
  }

  const tiers = profile?.user_type === "cleaner" ? CleanerTiers : CustomerTiers;
  const selectedTierAmount = getSubscriptionAmount(selectedTier);
  const isPaidTier = selectedTierAmount > 0;

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {profile?.user_type === "cleaner"
              ? "Choose Your Professional Plan"
              : "Select Your Cleaning Plan"}
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            {profile?.user_type === "cleaner"
              ? "Upgrade to start accepting cleaning jobs and grow your business"
              : "Choose a plan that matches your cleaning needs and enjoy a sparkling home"}
          </p>

          {profile?.user_type === "cleaner" && isFreeUser() && (
            <div className="mt-4 bg-amber-50 border border-amber-200 rounded-lg p-4 max-w-2xl mx-auto">
              <div className="flex items-center justify-center gap-2 text-amber-800">
                <Shield size={20} />
                <span className="font-semibold">
                  Professional Account Required
                </span>
              </div>
              <p className="text-amber-700 text-sm mt-1">
                You need an active subscription to start accepting cleaning jobs
                and building your business.
              </p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Subscription Tiers */}
          <div className="lg:col-span-2">
            <div
              className={`grid gap-6 ${
                profile?.user_type === "cleaner"
                  ? "grid-cols-1 md:grid-cols-2"
                  : "grid-cols-1 md:grid-cols-3"
              }`}
            >
              {tiers.map(({ tier, title, icon: Icon, price, features }) => (
                <div
                  key={tier}
                  className={`bg-white rounded-2xl p-6 border-2 transition-all cursor-pointer hover:shadow-lg ${
                    selectedTier === tier
                      ? "border-teal-500 bg-teal-50 ring-2 ring-teal-200"
                      : "border-gray-200 hover:border-teal-300"
                  } ${
                    isCurrentSubscription(tier)
                      ? "ring-2 ring-green-200 border-green-300"
                      : ""
                  }`}
                  onClick={() => handleTierSelect(tier)}
                >
                  {isCurrentSubscription(tier) && (
                    <div className="flex items-center justify-end mb-2">
                      <div className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
                        <Check size={14} />
                        Current Plan
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-teal-100 rounded-lg">
                      <Icon size={24} className="text-teal-600" />
                    </div>
                    <h3 className="font-bold text-xl text-gray-900">{title}</h3>
                  </div>

                  <div className="mb-4">
                    <span className="text-3xl font-bold text-gray-900">
                      ${(price / 100).toFixed(2)}
                    </span>
                    <span className="text-gray-600 ml-2">/month</span>
                  </div>

                  <ul className="space-y-3 mb-6">
                    {features.map((feature, index) => (
                      <li
                        key={index}
                        className="flex items-start text-sm text-gray-600"
                      >
                        <CheckCircle
                          size={16}
                          className="text-teal-500 mr-3 mt-0.5 shrink-0"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    className={`w-full ${
                      selectedTier === tier
                        ? "bg-teal-600 hover:bg-teal-700"
                        : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                    }`}
                  >
                    {selectedTier === tier
                      ? "Selected"
                      : isCurrentSubscription(tier)
                      ? "Current Plan"
                      : "Select Plan"}
                  </Button>
                </div>
              ))}
            </div>

            {/* Free Plan Notice for Customers */}
            {profile?.user_type === "customer" && (
              <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-3">
                  <Sparkles className="text-blue-600" size={24} />
                  <h3 className="font-semibold text-blue-900">
                    Free Plan Available
                  </h3>
                </div>
                <p className="text-blue-800 text-sm">
                  You're currently on our free plan. Upgrade to unlock more
                  cleanings and premium features!
                </p>
                <div className="mt-3 flex items-center gap-4 text-sm text-blue-700">
                  <div className="flex items-center gap-1">
                    <CheckCircle size={16} />
                    <span>1 basic cleaning per month</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <CheckCircle size={16} />
                    <span>48-hour booking notice</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Payment Section */}
          <div className="space-y-6">
            {/* Order Summary */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200">
              <h3 className="font-bold text-lg text-gray-900 mb-4">
                Order Summary
              </h3>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Plan</span>
                  <span className="font-semibold capitalize">
                    {tiers.find((t) => t.tier === selectedTier)?.title ||
                      selectedTier}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Billing</span>
                  <span className="font-semibold">Monthly</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Price</span>
                  <span className="font-semibold text-lg text-teal-600">
                    {getSubscriptionPrice(selectedTier)}
                  </span>
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between items-center font-bold">
                    <span>Total Due Today</span>
                    <span className="text-xl">
                      {getSubscriptionPrice(selectedTier)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment for Paid Tiers */}
            {isPaidTier && paymentState.clientSecret && (
              <div className="bg-white rounded-2xl p-6 border border-gray-200">
                <h3 className="font-bold text-lg text-gray-900 mb-4">
                  Payment Method
                </h3>

                <div className="mb-4 p-4 bg-teal-50 border border-teal-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <CreditCard className="text-teal-600" size={20} />
                    <div>
                      <p className="font-medium text-teal-800">
                        Credit/Debit Card
                      </p>
                      <p className="text-sm text-teal-700">
                        Secure payment processed by Stripe
                      </p>
                    </div>
                  </div>
                </div>

                {/* Stripe Card Form */}
                <Elements
                  stripe={stripePromise}
                  options={{ clientSecret: paymentState.clientSecret }}
                >
                  <StripeCardForm
                    amount={selectedTierAmount}
                    clientSecret={paymentState.clientSecret}
                    currency="usd"
                    onPaymentSuccess={handlePaymentSuccess}
                    onPaymentError={handlePaymentError}
                  />
                </Elements>
              </div>
            )}

            {/* Free Subscription Activation */}
            {!isPaidTier && profile?.user_type === "customer" && (
              <div className="bg-white rounded-2xl p-6 border border-gray-200">
                <h3 className="font-bold text-lg text-gray-900 mb-4">
                  Free Plan
                </h3>
                <p className="text-gray-600 mb-4">
                  Enjoy basic cleaning services at no cost. Upgrade anytime to
                  access more features and cleanings.
                </p>
                <Button
                  onClick={() => {
                    // For free plan, just update the subscription type
                    if (profile) {
                      setSaving(true);
                      supabase
                        .from("profiles")
                        .update({
                          subscription_type: "free",
                          subscription_status: "active",
                          updated_at: new Date().toISOString(),
                        })
                        .eq("id", profile.id)
                        .then(() => {
                          alert("Free plan activated successfully!");
                          router.push("/account");
                        })
                        .catch((error) => {
                          console.error("Error activating free plan:", error);
                          alert("Failed to activate free plan");
                        })
                        .finally(() => setSaving(false));
                    }
                  }}
                  disabled={saving || isCurrentSubscription("free")}
                  className="w-full bg-teal-600 hover:bg-teal-700"
                >
                  {saving
                    ? "Activating..."
                    : isCurrentSubscription("free")
                    ? "Current Plan"
                    : "Continue with Free Plan"}
                </Button>
              </div>
            )}

            {/* Error Display */}
            {paymentState.error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
                {paymentState.error}
              </div>
            )}

            {/* Security Features */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200">
              <h3 className="font-bold text-lg text-gray-900 mb-4">
                Why Choose Sparkle?
              </h3>
              <div className="space-y-3">
                {[
                  { icon: Shield, text: "Secure encrypted payments" },
                  { icon: Zap, text: "Instant activation" },
                  { icon: Clock, text: "Cancel anytime" },
                  { icon: Users, text: "Trusted by thousands" },
                ].map(({ icon: Icon, text }, index) => (
                  <div
                    key={index}
                    className="flex items-center text-sm text-gray-600"
                  >
                    <Icon size={16} className="text-teal-500 mr-3 f-0" />
                    {text}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionPage;
