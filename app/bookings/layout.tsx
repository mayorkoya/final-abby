"use client";
import React from "react";
import { useAuth } from "../context/AuthContext";
import CleanerMobileHeader from "@/components/CleanerMobileHeader";
import Header from "@/components/Header";

export default function layout({ children }: { children: React.ReactNode }) {
  const { user, profile, loading, bookings } = useAuth();

  return (
    <div>
      {profile?.user_type === "cleaner" ? <CleanerMobileHeader /> : <Header />}
      <div className="lg:px-60 bg-teal-100">{children}</div>
    </div>
  );
}
