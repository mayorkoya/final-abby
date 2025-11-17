import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase/client";

export function useJobs(userId?: string) {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch jobs
  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("bookings")
        .select("*")
        .eq("status", "pending");

      if (error) throw error;
      setJobs(data ?? []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  // ✅ Add acceptJob function
  const acceptJob = async (jobId: number) => {
    try {
      const { error } = await supabase
        .from("bookings")
        .update({ status: "accepted", cleaner_id: userId })
        .eq("id", jobId);

      if (error) throw error;

      // Update local state to remove accepted job
      setJobs((prev) => prev.filter((job) => job.id !== jobId));
    } catch (err: any) {
      console.error("Error accepting job:", err);
      throw err;
    }
  };

  return { jobs, loading, error, acceptJob };
}
