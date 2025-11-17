"use client";

import CleanerMobileHeader from "@/components/CleanerMobileHeader";
import Header from "@/components/Header";
import { profile } from "console";
import React from "react";
import { useAuth } from "../context/AuthContext";

type AccountLayoutProps = {
  children: React.ReactNode;
};

const AccountLayout = ({ children }: AccountLayoutProps) => {
  const { profile } = useAuth(); // Replace with actual user profile fetching logic
  return (
    <div>
      {profile?.user_type === "customer" ? <Header /> : <CleanerMobileHeader />}
      {children}
    </div>
  );
};

export default AccountLayout;
