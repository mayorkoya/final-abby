// app/payment-methods/page.tsx
"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { ArrowLeft, Plus, CreditCard, Trash2 } from "lucide-react";

interface PaymentMethod {
  id: string;
  type: string;
  last4: string;
  brand: string;
  expiry: string;
  is_default: boolean;
}

export default function PaymentMethodsPage() {
  const router = useRouter();
  const supabase = createClientComponentClient();
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPaymentMethods();
  }, []);

  const loadPaymentMethods = async () => {
    // In a real app, you would fetch from your payment methods table
    // For demo, using mock data
    setPaymentMethods([
      {
        id: "1",
        type: "card",
        last4: "4242",
        brand: "visa",
        expiry: "12/25",
        is_default: true,
      },
      {
        id: "2",
        type: "card",
        last4: "8888",
        brand: "mastercard",
        expiry: "08/24",
        is_default: false,
      },
    ]);
  };

  const handleAddPayment = () => {
    // In a real app, integrate with Stripe or similar
    alert("Payment integration would go here");
  };

  const handleDeletePayment = async (id: string) => {
    if (confirm("Are you sure you want to remove this payment method?")) {
      setPaymentMethods((prev) => prev.filter((method) => method.id !== id));
    }
  };

  const getCardIcon = (brand: string) => {
    return (
      <CreditCard className="text-slate-600 dark:text-slate-400" size={20} />
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-4">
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
            Payment Methods
          </h1>
        </div>

        {/* Add New Card */}
        <button
          onClick={handleAddPayment}
          className="w-full flex items-center justify-center gap-3 p-4 bg-white dark:bg-slate-800 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-600 hover:border-teal-500 dark:hover:border-teal-500 transition-colors mb-6"
        >
          <Plus size={24} className="text-teal-500" />
          <span className="font-semibold text-teal-500">
            Add Payment Method
          </span>
        </button>

        {/* Payment Methods List */}
        <div className="space-y-3">
          {paymentMethods.map((method) => (
            <div
              key={method.id}
              className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-700"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getCardIcon(method.brand)}
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-white">
                      {method.brand.charAt(0).toUpperCase() +
                        method.brand.slice(1)}{" "}
                      •••• {method.last4}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Expires {method.expiry}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {method.is_default && (
                    <span className="px-2 py-1 text-xs bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 rounded-full">
                      Default
                    </span>
                  )}
                  <button
                    onClick={() => handleDeletePayment(method.id)}
                    className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/20 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Security Notice */}
        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
          <p className="text-sm text-blue-700 dark:text-blue-300 text-center">
            🔒 Your payment information is secure and encrypted
          </p>
        </div>
      </div>
    </div>
  );
}
