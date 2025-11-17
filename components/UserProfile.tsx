"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Shield,
  Crown,
  CreditCard,
  Bell,
  HelpCircle,
  LogOut,
  Settings,
  Sparkles,
  Search,
  Home,
  Calendar,
  UserCog,
  PencilLine,
  Podcast,
} from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { isCleaner, isCustomer } from "@/types/types";
import { useAuth } from "@/app/context/AuthContext";
import { is, se } from "date-fns/locale";
import { set } from "zod";

const MenuSheetDetails = () => {
  const router = useRouter();
  const { user, loading, profile, bookings } = useAuth();
  const menuItems = [
    {
      id: "1",
      icon: Podcast,
      label: "Update Subscription",
      path: "/update-subscription",
    },
    { id: "2", icon: Home, label: "Dashboard", path: "/dashboard" },
    { id: "3", icon: Calendar, label: "Bookings", path: "/bookings" },
    { id: "4", icon: Bell, label: "Messages", path: "/messages" },
    {
      id: "5",
      icon: Search,
      label:
        profile?.user_type === "cleaner"
          ? "Search Available Jobs"
          : "Check your bookings",
      path: "/cleaner",
    },
    { id: "6", icon: Settings, label: "Account Settings", path: "/account" },
    {
      id: "7",
      icon: Shield,
      label: "Trust & Verification",
      path: "/verification",
    },
    {
      id: "8",
      icon: HelpCircle,
      label: "Help & Support",
      path: "/help-and-support",
    },
  ];

  const [selectedItemId, setSelectedItemId] = useState<string | null>(
    menuItems[0].id
  );

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      router.push("/");
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const handleNavigation = (path: string) => {
    router.push(path);
  };

  if (loading) {
    return (
      <div className="w-full h-full flex flex-col bg-slate-50 dark:bg-slate-900 overflow-hidden mt-4">
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div>
        </div>
      </div>
    );
  }

  // Show login prompt if no user

  return (
    <div className="w-full h-full flex flex-col dark:bg-slate-900 overflow-hidden">
      <main className="flex-1 overflow-y-auto space-y-3">
        {/* User Info */}
        <div className="relative h-40 w-full bg-linear-to-r from-teal-500 to-emerald-500 dark:bg-slate-800 p-2 shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <img
              src={
                profile?.avatar_url ||
                "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face"
              }
              alt={profile?.full_name || user?.email}
              className="absolute -bottom-6 left-28 w-24 h-24 rounded-full object-cover border-4 border-slate-100 dark:border-slate-700"
            />
            <a
              href="/account"
              className="absolute -bottom-6 right-28 w-8 h-8 rounded-full bg-white flex justify-center items-center dark:border-slate-700"
            >
              <PencilLine size={16} />
            </a>
            <div className="flex flex-col justify-center items-center w-full">
              <h2 className="font-bold text-white dark:text-white text-md">
                {profile?.full_name || user?.email}
              </h2>

              <p className="text-white dark:text-slate-400 text-xs font-bold">
                {user?.email}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <span
                  className={`px-3 py-1 text-xs font-semibold rounded-full ${
                    profile?.subscription_type === "pro"
                      ? "bg-linear-to-r from-yellow-400 to-yellow-700 text-white"
                      : profile?.subscription_type === "premium"
                      ? "bg-linear-to-r from-amber-500 to-orange-500 text-white"
                      : "bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300"
                  }`}
                >
                  {profile?.subscription_type === "pro"
                    ? "Pro"
                    : profile?.subscription_type === "premium"
                    ? "Premium"
                    : "Basic"}{" "}
                  Member
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Rest of your MenuSheetDetails component remains the same */}
        {/* Menu Items */}
        <div className="space-y-2 mt-8 px-2">
          {menuItems.map((item, id) => {
            const Icon = item.icon;
            const isSelected = item.id === selectedItemId;

            return (
              <button
                key={item.id}
                onClick={() => {
                  handleNavigation(item.path);
                  setSelectedItemId(item.id);
                }}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group
                  ${
                    isSelected
                      ? "bg-linear-to-r from-teal-500 to-emerald-500 text-white shadow-md hover:from-teal-600 hover:to-emerald-600"
                      : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
                  }`}
              >
                <div
                  className={`p-2 rounded-lg ${
                    isSelected
                      ? "bg-white/20"
                      : "bg-slate-100 dark:bg-slate-700 group-hover:bg-teal-100 dark:group-hover:bg-teal-900/30"
                  }`}
                >
                  <Icon
                    size={18}
                    className={
                      isSelected
                        ? "text-white"
                        : "text-slate-600 dark:text-slate-400"
                    }
                  />
                </div>
                <span className="flex-1 text-left font-medium text-sm">
                  {item.label}
                </span>
                {isSelected && (
                  <Sparkles size={16} className="text-amber-200" />
                )}
              </button>
            );
          })}
        </div>

        {/* Log Out Button */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 p-3 bg-white dark:bg-slate-800 rounded-2xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/20 transition-colors duration-200 border border-slate-200 dark:border-slate-700 group"
        >
          <div className="p-2 rounded-lg bg-rose-100 dark:bg-rose-900/30 group-hover:bg-rose-200 dark:group-hover:bg-rose-900/50">
            <LogOut size={18} />
          </div>
          <span className="font-medium text-sm">Log Out</span>
        </button>
      </main>
    </div>
  );
};

export default MenuSheetDetails;
