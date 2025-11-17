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
import { loadStripe } from "@stripe/stripe-js";
import CleanerMobileHeader from "@/components/CleanerMobileHeader";
import Header from "@/components/Header";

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
  email?: string;
}

interface PaymentState {
  processing: boolean;
  error: string | null;
}

// FIXED: Safely get environment variables with fallbacks

// Customer subscription tiers
const CustomerTiers = [
  {
    tier: "basic",
    title: "Basic",
    icon: Home,
    price: 1999,
    priceId:
      process.env.NEXT_PUBLIC_PRICE_CUSTOMER_BASIC ||
      "MISSING_PRICE_CUSTOMER_BASIC",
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
    price: 3999,
    priceId:
      process.env.NEXT_PUBLIC_PRICE_CUSTOMER_PREMIUM ||
      "MISSING_PRICE_CUSTOMER_PREMIUM",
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
    price: 4999,
    priceId:
      process.env.NEXT_PUBLIC_PRICE_CUSTOMER_PRO ||
      "MISSING_PRICE_CUSTOMER_PRO",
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
    price: 1999,
    priceId:
      process.env.NEXT_PUBLIC_PRICE_CLEANER_BASE ||
      "MISSING_PRICE_CLEANER_BASE",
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
    price: 3999,
    priceId:
      process.env.NEXT_PUBLIC_PRICE_CLEANER_GRADED ||
      "MISSING_PRICE_CLEANER_GRADED",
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
          "id, full_name, user_type, subscription_type, stripe_customer_id, subscription_status, email"
        )
        .eq("id", authUser.id)
        .single();

      if (profile) {
        setProfile(profile);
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

  // FIXED: Safe function to get selected tier data
  const getSelectedTierData = () => {
    const allTiers = [...CustomerTiers, ...CleanerTiers];
    return allTiers.find((t) => t.tier === selectedTier) || null;
  };
  console.log(getSelectedTierData());
  const getSubscriptionPrice = (tier: string) => {
    const tierData = getSelectedTierData();
    return tierData ? `$${(tierData.price / 100).toFixed(2)}/month` : "Free";
  };

  // FIXED: Safe price ID validation
  const isValidPriceId = (priceId: string | undefined): boolean => {
    return !!(priceId && priceId.startsWith("price_"));
  };
  console.log("PRICE ID:", process.env.NEXT_PUBLIC_PRICE_CUSTOMER_BASIC);

  const createCheckoutSession = async () => {
    const tierData = getSelectedTierData();
    if (!tierData || !profile) {
      setPaymentState((prev) => ({
        ...prev,
        error: "Missing tier data or profile",
      }));
      return;
    }

    try {
      setPaymentState((prev) => ({ ...prev, processing: true, error: null }));

      const response = await fetch("/api/stripe/create-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          priceId: tierData.priceId,
          userId: profile.id,
          userType: profile.user_type,
          subscriptionTier: selectedTier,
          customerEmail: profile.email,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create subscription");
      }

      if (data.url) {
        // ✅ New way: redirect manually
        window.location.href = data.url;
      } else {
        throw new Error("No checkout URL returned from server");
      }
    } catch (error: any) {
      console.error("❌ Checkout error:", error);
      setPaymentState((prev) => ({ ...prev, error: error.message }));
    } finally {
      setPaymentState((prev) => ({ ...prev, processing: false }));
    }
  };

  const handleFreeSubscription = async () => {
    if (!profile) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          subscription_type: "free",
          subscription_status: "active",
          updated_at: new Date().toISOString(),
        })
        .eq("id", profile.id);

      if (error) throw error;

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

      alert("Free plan activated successfully!");
      router.push("/account");
    } catch (error) {
      console.error("Error setting free subscription:", error);
      setPaymentState((prev) => ({
        ...prev,
        error: "Failed to activate free subscription",
      }));
    } finally {
      setSaving(false);
    }
  };

  const handleTierSelect = (tier: string) => {
    setSelectedTier(tier);
    setPaymentState((prev) => ({ ...prev, error: null }));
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
  const selectedTierData = getSelectedTierData();
  const isPaidTier = selectedTierData && selectedTierData.price > 0;

  return (
    <div>
      {profile?.user_type === "cleaner" ? <CleanerMobileHeader /> : <Header />}
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              {profile?.user_type === "cleaner"
                ? "Choose Your Professional Plan"
                : "Select Your Cleaning Plan"}
            </h1>

            {/* Environment Variables Debug */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 max-w-2xl mx-auto mb-4">
              <p className="text-yellow-800 text-sm font-semibold mb-2">
                Environment Variables Status:
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {profile?.user_type === "customer"
                  ? CustomerTiers.map((tier) => (
                      <div key={tier.tier} className="flex justify-between">
                        <span>{tier.title}:</span>
                        <span
                          className={
                            isValidPriceId(tier.priceId)
                              ? "text-green-600"
                              : "text-red-600"
                          }
                        >
                          {isValidPriceId(tier.priceId) ? "✅" : "❌"}
                        </span>
                      </div>
                    ))
                  : CleanerTiers.map((tier) => (
                      <div key={tier.tier} className="flex justify-between">
                        <span>{tier.title}:</span>
                        <span
                          className={
                            isValidPriceId(tier.priceId)
                              ? "text-green-600"
                              : "text-red-600"
                          }
                        >
                          {isValidPriceId(tier.priceId) ? "✅" : "❌"}
                        </span>
                      </div>
                    ))}
              </div>
            </div>

            {profile?.user_type === "cleaner" && isFreeUser() && (
              <div className="mt-4 bg-amber-50 border border-amber-200 rounded-lg p-4 max-w-2xl mx-auto">
                <div className="flex items-center justify-center gap-2 text-amber-800">
                  <Shield size={20} />
                  <span className="font-semibold">
                    Professional Account Required
                  </span>
                </div>
                <p className="text-amber-700 text-sm mt-1">
                  You need an active subscription to start accepting cleaning
                  jobs and building your business.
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
                {profile?.user_type === "customer"
                  ? CustomerTiers.map(
                      ({
                        tier,
                        title,
                        icon: Icon,
                        price,
                        features,
                        priceId,
                      }) => {
                        // FIXED: Safe price ID check
                        const hasValidPriceId = isValidPriceId(priceId);

                        return (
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
                            } ${
                              !hasValidPriceId ? "border-red-300 bg-red-50" : ""
                            }`}
                            onClick={() =>
                              hasValidPriceId && handleTierSelect(tier)
                            }
                          >
                            {isCurrentSubscription(tier) && (
                              <div className="flex items-center justify-end mb-2">
                                <div className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
                                  <Check size={14} />
                                  Current Plan
                                </div>
                              </div>
                            )}

                            {/* Price ID Error */}
                            {!hasValidPriceId && (
                              <div className="bg-red-100 border border-red-300 rounded-lg p-2 mb-3">
                                <p className="text-red-700 text-xs">
                                  <strong>Missing Price ID:</strong> {priceId}
                                </p>
                                <p className="text-red-600 text-xs mt-1">
                                  Please set NEXT_PUBLIC_PRICE_
                                  {profile?.user_type === "cleaner"
                                    ? "CLEANER"
                                    : "CUSTOMER"}
                                  _{tier.toUpperCase()} in your .env.local
                                </p>
                              </div>
                            )}

                            <div className="flex items-center gap-3 mb-4">
                              <div
                                className={`p-2 rounded-lg ${
                                  hasValidPriceId
                                    ? "bg-teal-100"
                                    : "bg-gray-100"
                                }`}
                              >
                                <Icon
                                  size={24}
                                  className={
                                    hasValidPriceId
                                      ? "text-teal-600"
                                      : "text-gray-400"
                                  }
                                />
                              </div>
                              <h3
                                className={`font-bold text-xl ${
                                  hasValidPriceId
                                    ? "text-gray-900"
                                    : "text-gray-400"
                                }`}
                              >
                                {title}
                              </h3>
                            </div>

                            <div className="mb-4">
                              <span
                                className={`text-3xl font-bold ${
                                  hasValidPriceId
                                    ? "text-gray-900"
                                    : "text-gray-400"
                                }`}
                              >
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
                                  : hasValidPriceId
                                  ? "bg-gray-200 text-gray-800 hover:bg-gray-300"
                                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
                              }`}
                              disabled={!hasValidPriceId}
                            >
                              {!hasValidPriceId
                                ? "Missing Price ID"
                                : selectedTier === tier
                                ? "Selected"
                                : isCurrentSubscription(tier)
                                ? "Current Plan"
                                : "Select Plan"}
                            </Button>
                          </div>
                        );
                      }
                    )
                  : CleanerTiers.map(
                      ({
                        tier,
                        title,
                        icon: Icon,
                        price,
                        features,
                        priceId,
                      }) => {
                        // FIXED: Safe price ID check
                        const hasValidPriceId = isValidPriceId(priceId);

                        return (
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
                            } ${
                              !hasValidPriceId ? "border-red-300 bg-red-50" : ""
                            }`}
                            onClick={() =>
                              hasValidPriceId && handleTierSelect(tier)
                            }
                          >
                            {isCurrentSubscription(tier) && (
                              <div className="flex items-center justify-end mb-2">
                                <div className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
                                  <Check size={14} />
                                  Current Plan
                                </div>
                              </div>
                            )}

                            {/* Price ID Error */}
                            {!hasValidPriceId && (
                              <div className="bg-red-100 border border-red-300 rounded-lg p-2 mb-3">
                                <p className="text-red-700 text-xs">
                                  <strong>Missing Price ID:</strong> {priceId}
                                </p>
                                <p className="text-red-600 text-xs mt-1">
                                  Please set NEXT_PUBLIC_PRICE_
                                  {profile?.user_type === "cleaner"
                                    ? "CLEANER"
                                    : "CUSTOMER"}
                                  _{tier.toUpperCase()} in your .env.local
                                </p>
                              </div>
                            )}

                            <div className="flex items-center gap-3 mb-4">
                              <div
                                className={`p-2 rounded-lg ${
                                  hasValidPriceId
                                    ? "bg-teal-100"
                                    : "bg-gray-100"
                                }`}
                              >
                                <Icon
                                  size={24}
                                  className={
                                    hasValidPriceId
                                      ? "text-teal-600"
                                      : "text-gray-400"
                                  }
                                />
                              </div>
                              <h3
                                className={`font-bold text-xl ${
                                  hasValidPriceId
                                    ? "text-gray-900"
                                    : "text-gray-400"
                                }`}
                              >
                                {title}
                              </h3>
                            </div>

                            <div className="mb-4">
                              <span
                                className={`text-3xl font-bold ${
                                  hasValidPriceId
                                    ? "text-gray-900"
                                    : "text-gray-400"
                                }`}
                              >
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
                                  : hasValidPriceId
                                  ? "bg-gray-200 text-gray-800 hover:bg-gray-300"
                                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
                              }`}
                              disabled={!hasValidPriceId}
                            >
                              {!hasValidPriceId
                                ? "Missing Price ID"
                                : selectedTier === tier
                                ? "Selected"
                                : isCurrentSubscription(tier)
                                ? "Current Plan"
                                : "Select Plan"}
                            </Button>
                          </div>
                        );
                      }
                    )}
              </div>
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
                      {selectedTierData?.title || selectedTier}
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
                      <span className="text-xl text-teal-600">
                        {getSubscriptionPrice(selectedTier)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment for Paid Tiers */}
              {isPaidTier &&
                selectedTierData &&
                isValidPriceId(selectedTierData.priceId) && (
                  <div className="bg-white rounded-2xl p-6 border border-gray-200">
                    <h3 className="font-bold text-lg text-gray-900 mb-4">
                      Start Subscription
                    </h3>

                    <Button
                      onClick={createCheckoutSession}
                      disabled={paymentState.processing}
                      className="w-full bg-teal-600 hover:bg-teal-700"
                    >
                      {paymentState.processing
                        ? "Processing..."
                        : "Subscribe Now"}
                    </Button>

                    <p className="text-xs text-gray-500 text-center mt-3">
                      You'll be redirected to Stripe to complete your
                      subscription
                    </p>
                  </div>
                )}

              {/* Free Subscription Activation - Only for Customers */}
              {!isPaidTier && profile?.user_type === "customer" && (
                <div className="bg-white rounded-2xl p-6 border border-gray-200">
                  <h3 className="font-bold text-lg text-gray-900 mb-4">
                    Free Plan
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Enjoy basic cleaning services at no cost. Upgrade anytime to
                    access more features.
                  </p>
                  <Button
                    onClick={handleFreeSubscription}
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
                  <strong>Error:</strong> {paymentState.error}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionPage;
