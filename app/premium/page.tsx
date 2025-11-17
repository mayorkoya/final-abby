// app/premium/page.tsx
"use client";
import React from "react";
import { useRouter } from "next/navigation";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import {
  Crown,
  Check,
  ArrowLeft,
  Star,
  Shield,
  Zap,
  Clock,
} from "lucide-react";

export default function PremiumPage() {
  const router = useRouter();
  const supabase = createClientComponentClient();

  const features = [
    { icon: Star, text: "Priority booking access" },
    { icon: Shield, text: "Enhanced verification badge" },
    { icon: Zap, text: "Faster cleaning service" },
    { icon: Clock, text: "24/7 premium support" },
  ];

  const handleUpgrade = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase
          .from("profiles")
          .update({
            membership_type: "premium",
            updated_at: new Date().toISOString(),
          })
          .eq("id", user.id);

        if (error) throw error;
        alert("Welcome to Premium!");
        router.back();
      }
    } catch (error) {
      console.error("Error upgrading:", error);
      alert("Error upgrading to premium");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-teal-50 dark:from-slate-900 dark:to-teal-900/20 p-4">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => router.back()}
            className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
            Upgrade to Premium
          </h1>
        </div>

        {/* Premium Card */}
        <div className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-3xl p-8 text-white shadow-xl mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Crown size={32} className="text-amber-200" />
            <h2 className="text-2xl font-bold">Premium Member</h2>
          </div>
          <p className="text-amber-100 mb-6">
            Unlock exclusive features and priority services
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold">$9.99</span>
            <span className="text-amber-200">/month</span>
          </div>
        </div>

        {/* Features */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 mb-6">
          <h3 className="font-semibold text-slate-800 dark:text-white mb-4">
            Premium Features
          </h3>
          <div className="space-y-4">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="flex items-center gap-3">
                  <div className="p-2 bg-teal-100 dark:bg-teal-900/30 rounded-lg">
                    <Icon
                      size={18}
                      className="text-teal-600 dark:text-teal-400"
                    />
                  </div>
                  <span className="text-slate-700 dark:text-slate-300">
                    {feature.text}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upgrade Button */}
        <button
          onClick={handleUpgrade}
          className="w-full flex items-center justify-center gap-2 p-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl font-bold text-lg shadow-lg transition-all duration-200 transform hover:scale-105"
        >
          <Crown size={24} />
          Upgrade to Premium
        </button>

        {/* Benefits */}
        <div className="mt-6 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            ✅ Cancel anytime • 🔒 Secure payment • ⭐ Instant access
          </p>
        </div>
      </div>
    </div>
  );
}
