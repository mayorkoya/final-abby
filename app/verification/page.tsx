// app/verification/page.tsx
"use client";
import React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Shield, Check, Clock } from "lucide-react";

export default function VerificationPage() {
  const router = useRouter();

  const verificationSteps = [
    { icon: Check, text: "Email Verified", status: "completed" },
    { icon: Check, text: "Phone Verified", status: "completed" },
    { icon: Clock, text: "ID Verification", status: "pending" },
    { icon: Clock, text: "Background Check", status: "pending" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-4">
      <div className="max-w-md mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => router.back()}
            className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
            Trust & Verification
          </h1>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="text-teal-500" size={24} />
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white">
              Verification Status
            </h2>
          </div>

          <div className="space-y-4">
            {verificationSteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      size={20}
                      className={
                        step.status === "completed"
                          ? "text-teal-500"
                          : "text-slate-400"
                      }
                    />
                    <span className="text-slate-700 dark:text-slate-300">
                      {step.text}
                    </span>
                  </div>
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      step.status === "completed"
                        ? "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300"
                        : "bg-slate-200 text-slate-600 dark:bg-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {step.status === "completed" ? "Completed" : "Pending"}
                  </span>
                </div>
              );
            })}
          </div>

          <button className="w-full mt-6 p-4 bg-teal-500 hover:bg-teal-600 text-white rounded-xl font-semibold transition-colors">
            Start Verification
          </button>
        </div>
      </div>
    </div>
  );
}
