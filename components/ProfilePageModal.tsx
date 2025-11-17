"use client";
import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { CreditCard, WalletCards, Apple, ArrowRight } from "lucide-react";
import { isCleaner, isCustomer } from "@/types/types";
// assuming you have these utilities

export default function ProfilePageModal({
  open,
  onClose,
  user,
}: {
  open: boolean;
  onClose: () => void;
  user: any; // or a specific type if available
}) {
  const router = useRouter();
  const params = useParams();
  const userId = params.user as string; // assumes your route is /profile/[user]
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Basic profile
  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");

  // Subscription + payment
  const [subscriptionType, setSubscriptionType] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);

  // Reset on close
  useEffect(() => {
    if (!open) {
      setStep(1);
      setError(null);
    }
  }, [open]);

  const next = async () => {
    setError(null);

    if (step === 1) {
      if (!fullName) {
        setError("Please enter your full name.");
        return;
      }
      await savePartialProfile();
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!subscriptionType) {
        setError("Select a subscription type to continue.");
        return;
      }

      // Free customers skip payment
      if (isCustomer(user) && subscriptionType === "free") {
        setStep(4);
        return;
      }

      setStep(3);
      return;
    }

    if (step === 3) {
      if (!paymentMethod) {
        setError("Select a payment method.");
        return;
      }

      // Credit card flow
      if (paymentMethod === "credit_card") {
        try {
          setSaving(true);
          const res = await fetch("/api/create-payment-intent", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              subscriptionType,
              role: isCleaner(user) ? "cleaner" : "customer",
              userId,
            }),
          });
          const data = await res.json();
          if (data.url) {
            window.location.href = data.url;
            return;
          }
        } catch (err: any) {
          console.error(err);
          setError(err.message || "Payment setup failed");
        } finally {
          setSaving(false);
        }
      } else {
        // Fake success for PayPal / Apple Pay
        setStep(4);
      }
    }
  };

  const back = () => setStep((s) => Math.max(1, s - 1));

  async function savePartialProfile() {
    setSaving(true);
    try {
      const { error } = await supabase.from("profiles").upsert({
        id: userId,
        full_name: fullName,
        bio,
        address,
        phone,
        updated_at: new Date().toISOString(),
      });
      if (error) throw error;
    } catch (err: any) {
      console.error("Partial save failed", err);
    } finally {
      setSaving(false);
    }
  }

  async function finalizeProfile() {
    setConfirming(true);
    setError(null);
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const session_id = urlParams.get("session_id");

      if (session_id) {
        const verifyRes = await fetch(`/api/verify-checkout-session`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: session_id }),
        });
        const verifyData = await verifyRes.json();
        if (!verifyData.paid) {
          setError("Payment not completed yet.");
          setConfirming(false);
          return;
        }
      }

      const { error } = await supabase
        .from("profiles")
        .update({
          profile_complete: true,
          subscription_tier: subscriptionType,
          updated_at: new Date().toISOString(),
        })
        .eq("id", userId);

      if (error) throw error;

      onClose();
      router.refresh();
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to finalize profile");
    } finally {
      setConfirming(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-[90%] max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
        <h3 className="text-xl font-semibold mb-4">Complete your profile</h3>

        <div className="min-h-[240px]">
          {step === 1 && (
            <div>
              <label className="block mb-2 text-sm font-medium">
                Full name
              </label>
              <input
                className="w-full border p-2 rounded mb-3"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />

              <label className="block mb-2 text-sm font-medium">Bio</label>
              <textarea
                className="w-full border p-2 rounded mb-3"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />

              <label className="block mb-2 text-sm font-medium">Address</label>
              <input
                className="w-full border p-2 rounded mb-3"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />

              <label className="block mb-2 text-sm font-medium">
                Telephone
              </label>
              <input
                className="w-full border p-2 rounded mb-3"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />

              {/* role-specific: cleaners might have extra fields */}
              {isCleaner(user) && (
                <div className="mt-2 text-sm text-gray-600">
                  Cleaner fields: (you can add certifications, rates etc.)
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div>
              <h4 className="font-medium mb-2">Choose a subscription</h4>

              {isCustomer(user) ? (
                <div className="space-y-2">
                  <label
                    className={`block p-3 border rounded ${
                      subscriptionType === "free" ? "border-blue-500" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="sub"
                      className="mr-2"
                      onChange={() => setSubscriptionType("free")}
                      checked={subscriptionType === "free"}
                    />
                    Free — $0 / month
                  </label>
                  <label
                    className={`block p-3 border rounded ${
                      subscriptionType === "basic" ? "border-blue-500" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="sub"
                      className="mr-2"
                      onChange={() => setSubscriptionType("basic")}
                      checked={subscriptionType === "basic"}
                    />
                    Basic — $9.99 / month
                  </label>
                  <label
                    className={`block p-3 border rounded ${
                      subscriptionType === "premium" ? "border-blue-500" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="sub"
                      className="mr-2"
                      onChange={() => setSubscriptionType("premium")}
                      checked={subscriptionType === "premium"}
                    />
                    Premium — $19.99 / month
                  </label>
                </div>
              ) : (
                <div className="space-y-2">
                  <label
                    className={`block p-3 border rounded ${
                      subscriptionType === "Regular" ? "border-blue-500" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="sub"
                      className="mr-2"
                      onChange={() => setSubscriptionType("Regular")}
                      checked={subscriptionType === "Regular"}
                    />
                    Regular — $14.99 / month
                  </label>
                  <label
                    className={`block p-3 border rounded ${
                      subscriptionType === "Pro" ? "border-blue-500" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="sub"
                      className="mr-2"
                      onChange={() => setSubscriptionType("Pro")}
                      checked={subscriptionType === "Pro"}
                    />
                    Pro — $29.99 / month
                  </label>
                </div>
              )}
            </div>
          )}
          {step === 3 && (
            <div>
              <h4 className="font-medium mb-2">Choose payment method</h4>
              <div className="flex gap-3 flex-wrap">
                <button
                  onClick={() => setPaymentMethod("credit_card")}
                  className={`flex items-center gap-2 p-3 border rounded ${
                    paymentMethod === "credit_card" ? "border-blue-500" : ""
                  }`}
                >
                  <CreditCard /> Credit Card
                </button>
                <button
                  onClick={() => setPaymentMethod("paypal")}
                  className={`flex items-center gap-2 p-3 border rounded ${
                    paymentMethod === "paypal" ? "border-blue-500" : ""
                  }`}
                >
                  <WalletCards /> PayPal
                </button>
                <button
                  onClick={() => setPaymentMethod("apple_pay")}
                  className={`flex items-center gap-2 p-3 border rounded ${
                    paymentMethod === "apple_pay" ? "border-blue-500" : ""
                  }`}
                >
                  <Apple /> Apple Pay
                </button>
              </div>
            </div>
          )}

          {/* STEP 4 — Confirm */}
          {step === 4 && (
            <div>
              <h4 className="font-medium mb-2">Confirm & Finish</h4>
              <p className="mb-3">
                Subscription: <strong>{subscriptionType}</strong>
              </p>
              <p className="mb-3">
                Name: <strong>{fullName}</strong>
              </p>
              <p className="mb-3">
                Email connected to your account will be used for receipts.
              </p>
            </div>
          )}
        </div>

        {error && <div className="text-sm text-red-600 mt-3">{error}</div>}

        <div className="mt-6 flex justify-between items-center">
          {step > 1 && (
            <button onClick={back} className="px-3 py-2 rounded-md border">
              Back
            </button>
          )}

          {step === 4 ? (
            <button
              onClick={finalizeProfile}
              className="px-4 py-2 rounded-md bg-green-600 text-white"
            >
              {confirming ? "Saving..." : "Confirm"}
            </button>
          ) : (
            <button
              onClick={next}
              className="px-4 py-2 rounded-md bg-blue-600 text-white flex items-center"
            >
              Next <ArrowRight className="ml-2" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
