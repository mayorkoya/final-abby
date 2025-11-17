"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import type { Profile, Booking } from "@/types/types"; // Adjust path to your Supabase types

// 🧩 Define what the context provides
interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  bookings: Booking[];
  loading: boolean;
  setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
}

// 🧩 Create context
const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  // 🔹 Main Auth initialization
  useEffect(() => {
    const initAuth = async () => {
      setLoading(true);
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser();

      if (!currentUser) {
        router.push("/login");
        setLoading(false);
        return;
      }

      setUser(currentUser);

      // Fetch profile and related bookings
      const profileData = await fetchUserProfile(currentUser.id);
      if (profileData) {
        setProfile(profileData);
        const bookingsData = await fetchUserBookings(
          currentUser.id,
          profileData.user_type
        );
        setBookings(bookingsData);
      }

      setLoading(false);
    };

    initAuth();

    // 🔹 Listen to auth state changes
    const { data: subscription } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          setUser(session.user);
          const profileData = await fetchUserProfile(session.user.id);
          setProfile(profileData);

          if (profileData?.user_type) {
            const bookingsData = await fetchUserBookings(
              session.user.id,
              profileData.user_type
            );
            setBookings(bookingsData);
          }
        } else {
          setUser(null);
          setProfile(null);
          setBookings([]);
          router.push("/login");
        }
      }
    );

    return () => {
      subscription?.subscription.unsubscribe();
    };
  }, [router]);

  // 🔹 Fetch profile from Supabase
  const fetchUserProfile = async (userId: string): Promise<Profile | null> => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (error) {
      console.error("❌ Error fetching profile:", error.message);
      return null;
    }

    return data;
  };

  // 🔹 Fetch bookings depending on user type
  const fetchUserBookings = async (
    userId: string,
    userType: string
  ): Promise<Booking[]> => {
    try {
      const baseQuery = supabase.from("bookings").select(`
        *,
        cleaner:cleaner_id(full_name, avatar_url, phone),
        customer:customer_id(full_name, avatar_url, phone)
      `);

      const { data, error } =
        userType === "customer"
          ? await baseQuery
              .eq("customer_id", userId)
              .order("booking_date", { ascending: false })
          : await baseQuery
              .eq("cleaner_id", userId)
              .order("booking_date", { ascending: false });

      if (error) throw error;
      return data ?? [];
    } catch (error) {
      console.error("💥 Error fetching bookings:", error);
      return [];
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, profile, bookings, loading, setBookings }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// 🪄 Custom hook for consuming context
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
