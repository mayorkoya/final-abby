"use client";
import React, { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";
import {
  Calendar,
  Home,
  Menu,
  MessageCircle,
  Search,
  Sparkles,
  User,
} from "lucide-react";
import { isCleaner, isCustomer } from "@/types/types";
import UserProfile from "@/components/UserProfile";
import Link from "next/link";
import Image from "next/image";
import Abby from "@/app/images/abby's.png";
import { Profile } from "@/types/types";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";

export default function Header() {
  const router = useRouter();
  const { profile, bookings } = useAuth();
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  const [user, setUser] = useState<Profile | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navItems = [
    { icon: Home, label: "Home", href: "/dashboard", active: true },
    { icon: Search, label: "Search", href: "/cleaner" },
    { icon: Calendar, label: "Bookings", href: "/bookings" },
    { icon: MessageCircle, label: "Messages", href: "/messages" },
    { icon: User, label: "Profile", href: "/profile" },
  ];

  const getUserDisplayName = () => {
    if (!user) return "Guest";
    return user.full_name?.split(" ")[0] || user.email?.split("@")[0] || "User";
  };
  const handleBookCleaning = () => {
    if (profile?.user_type === "customer") {
      router.push("/bookings");
    } else if (profile?.user_type === "cleaner") {
      router.push("/bookings?view=available");
    } else {
      console.log("No user or user type not determined");
    }
  };
  const getCTAText = () => {
    if (profile?.user_type === "customer") return "Book";
    if (profile?.user_type === "cleaner") return "Search Jobs";
    return "Book a Cleaning";
  };
  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200 dark:border-slate-700 flex shadow-sm px-4 lg:px-60">
      <div className="flex items-center justify-between w-full container mx-auto py-4">
        <div className="flex items-center gap-4">
          <Sheet>
            <SheetTrigger>
              <Menu className="text-teal-600 dark:text-slate-400 w-6 h-6 lg:w-8 lg:h-8" />
            </SheetTrigger>
            <SheetContent side="left" className="overflow-y-auto">
              <SheetHeader>
                <SheetTitle className="sr-only">User Profile</SheetTitle>
                <SheetDescription className="sr-only">
                  User profile and settings
                </SheetDescription>
                <UserProfile />
              </SheetHeader>
            </SheetContent>
          </Sheet>

          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="flex items-center gap-2 lg:gap-4">
              <Image
                src={Abby}
                width={60}
                height={60}
                alt="Sparkle"
                className="rounded-xl"
                loading="eager"
              />
              <h1 className="text-xl lg:text-3xl font-bold bg-linear-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
                Sparkle
              </h1>
            </div>
          </Link>
        </div>

        <button
          onClick={handleBookCleaning}
          className="w-24 lg:w-30 bg-linear-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white rounded-md p-1 shadow-lg shadow-teal-500/25 transition-all hover:shadow-xl hover:scale-[1.02] group"
        >
          <div className="flex items-center justify-center">
            <h3 className="text-sm lg:text-lg font-semibold">{getCTAText()}</h3>
          </div>
        </button>
      </div>
    </header>
  );
}
