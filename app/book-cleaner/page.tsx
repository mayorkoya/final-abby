"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { Calendar, Clock, DollarSign, User } from "lucide-react";

// ✅ Split logic into inner component that uses useSearchParams
function BookCleanerContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const cleanerId = searchParams.get("cleanerId");

  const [cleaner, setCleaner] = useState<any>(null);
  const [serviceType, setServiceType] = useState("standard");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [duration, setDuration] = useState(2);

  useEffect(() => {
    if (cleanerId) fetchCleaner();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleanerId]);

  const fetchCleaner = async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", cleanerId)
      .single();
    if (error) console.error(error);
    else setCleaner(data);
  };

  const handleProceedToPayment = () => {
    if (!date || !time) {
      alert("Please select a date and time before proceeding.");
      return;
    }

    const query = new URLSearchParams({
      cleanerId: cleanerId || "",
      serviceType,
      date,
      time,
      duration: duration.toString(),
      hourlyRate: (cleaner?.hourly_rate || 30).toString(),
      totalPrice: (duration * (cleaner?.hourly_rate || 30)).toString(),
    }).toString();

    router.push(`/payment?${query}`);
  };

  if (!cleaner)
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-600 dark:text-slate-300">
        Loading cleaner info...
      </div>
    );

  return (
    <div className="min-h-screen flex flex-col items-center justify-start bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-6">
      <div className="w-full max-w-md bg-white/90 dark:bg-slate-800/90 rounded-2xl shadow-lg p-6 backdrop-blur-sm">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          {cleaner.avatar_url ? (
            <img
              src={cleaner.avatar_url}
              alt={cleaner.full_name}
              className="w-20 h-20 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
            />
          ) : (
            <div className="w-20 h-20 rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
              <User className="w-10 h-10 text-slate-500" />
            </div>
          )}
          <div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
              {cleaner.full_name}
            </h2>
            <p className="text-slate-600 dark:text-slate-400">
              {cleaner.experience_years || 0}+ years experience
            </p>
            <div className="flex items-center gap-1 text-sm text-teal-600 dark:text-teal-400 mt-1">
              <DollarSign className="w-4 h-4" /> ${cleaner.hourly_rate}/hr
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="flex flex-col gap-4">
          <label className="flex flex-col">
            <span className="text-slate-600 dark:text-slate-300 text-sm mb-1">
              Service Type
            </span>
            <select
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 focus:ring-2 focus:ring-teal-500"
            >
              <option value="standard">Standard Cleaning</option>
              <option value="deep">Deep Cleaning</option>
              <option value="move">Move In/Out</option>
              <option value="eco">Eco-Friendly</option>
              <option value="office">Office Cleaning</option>
            </select>
          </label>

          <label className="flex flex-col">
            <span className="text-slate-600 dark:text-slate-300 text-sm mb-1 flex items-center gap-1">
              <Calendar className="w-4 h-4" /> Date
            </span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 focus:ring-2 focus:ring-teal-500"
            />
          </label>

          <label className="flex flex-col">
            <span className="text-slate-600 dark:text-slate-300 text-sm mb-1 flex items-center gap-1">
              <Clock className="w-4 h-4" /> Time
            </span>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 focus:ring-2 focus:ring-teal-500"
            />
          </label>

          <label className="flex flex-col">
            <span className="text-slate-600 dark:text-slate-300 text-sm mb-1">
              Duration (hours)
            </span>
            <input
              type="number"
              min={1}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 focus:ring-2 focus:ring-teal-500"
            />
          </label>
        </div>

        {/* Price Summary */}
        <div className="mt-6 p-4 bg-slate-100 dark:bg-slate-700/50 rounded-xl flex justify-between text-slate-700 dark:text-slate-300 font-medium">
          <span>Total Price:</span>
          <span className="text-teal-600 dark:text-teal-400">
            ${duration * (cleaner.hourly_rate || 30)}
          </span>
        </div>

        {/* Proceed to Payment Button */}
        <button
          onClick={handleProceedToPayment}
          className="mt-6 w-full py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-semibold hover:from-teal-600 hover:to-emerald-600 transition-all shadow-md"
        >
          Proceed to Payment
        </button>
      </div>
    </div>
  );
}

// ✅ Wrap the component in a Suspense boundary
export default function BookCleanerPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          Loading booking page...
        </div>
      }
    >
      <BookCleanerContent />
    </Suspense>
  );
}
