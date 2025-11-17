"use client";
import Header from "@/components/Header";
import React from "react";
import { useAuth } from "../context/AuthContext";
import { isCustomer } from "@/types/types";
import CleanerMobileHeader from "@/components/CleanerMobileHeader";

function OnBoardingLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, loading, bookings } = useAuth();
  return (
    <div>
      {profile?.user_type === "customer" ? <Header /> : <CleanerMobileHeader />}
      <div className=" px-4 lg:px-60">{children}</div>
    </div>
  );
}

export default OnBoardingLayout;
