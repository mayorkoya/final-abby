"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import {
  MapPin,
  Clock,
  Star,
  ArrowLeft,
  DollarSign,
  CheckCircle,
} from "lucide-react";
import type { CleanerProfile } from "@/types/types";

export default function CleanerDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [cleaner, setCleaner] = useState<CleanerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) fetchCleaner();
  }, [id]);

  const fetchCleaner = async () => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", id)
        .eq("user_type", "cleaner")
        .single();

      if (error) throw error;
      setCleaner(data);
    } catch (err) {
      console.error("Error loading cleaner details:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="animate-spin h-10 w-10 border-2 border-teal-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!cleaner) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900">
        <p className="text-slate-700 dark:text-slate-300 mb-4">
          Cleaner not found
        </p>
        <button
          onClick={() => router.back()}
          className="px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white dark:bg-slate-800 shadow-sm p-4 flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition"
        >
          <ArrowLeft className="w-5 h-5 text-slate-700 dark:text-slate-300" />
        </button>
        <h1 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
          Cleaner Details
        </h1>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Avatar */}
        <div className="flex flex-col items-center text-center">
          <img
            src={
              cleaner.avatar_url ||
              "https://via.placeholder.com/150?text=No+Image"
            }
            alt={cleaner.full_name}
            className="w-32 h-32 rounded-full object-cover shadow-md mb-4"
          />
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            {cleaner.full_name}
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            {cleaner.user_type === "cleaner" ? "Professional Cleaner" : ""}
          </p>
        </div>

        {/* Details */}
        <div className="mt-6 space-y-4 bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
          {/* Hourly Rate */}
          <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 font-semibold text-lg">
            <DollarSign className="w-5 h-5" />
            {cleaner.hourly_rate ? `$${cleaner.hourly_rate}/hr` : "N/A"}
          </div>

          {/* Experience */}
          {cleaner.experience_years && (
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <Clock className="w-5 h-5" />
              {cleaner.experience_years}+ years of experience
            </div>
          )}

          {/* Address */}
          {cleaner.address && (
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <MapPin className="w-5 h-5" />
              <span>{cleaner.address}</span>
            </div>
          )}

          {/* Rating (placeholder until real reviews are implemented) */}
          <div className="flex items-center gap-1 text-amber-500">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-current" />
            ))}
            <span className="ml-2 text-slate-600 dark:text-slate-400">
              4.8 average rating
            </span>
          </div>

          {/* Bio */}
          {cleaner.bio && (
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed mt-2">
              {cleaner.bio}
            </p>
          )}
        </div>

        {/* Book Button */}
        <button
          onClick={() => router.push(`/bookings/new?cleaner=${cleaner.id}`)}
          className="w-full mt-6 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-semibold hover:from-teal-600 hover:to-emerald-600 transition-all shadow-sm"
        >
          Book This Cleaner
        </button>
      </div>
    </div>
  );
}
