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

export default function Header() {
  const router = useRouter();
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
  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200 dark:border-slate-700 flex px-4 lg:px-30">
      <div className="flex justify-center items-center">
        <Sheet>
          <SheetTrigger>
            <Menu className="text-teal-600 dark:text-slate-400 w-8 h-8" />
          </SheetTrigger>
          <SheetContent side="left" className="overflow-y-auto">
            <SheetHeader>
              <SheetTitle className="sr-only">User Profile</SheetTitle>
              <SheetDescription className="sr-only">
                User profile and settings
              </SheetDescription>
              <UserProfile onClose={() => {}} />
            </SheetHeader>
          </SheetContent>
        </Sheet>
      </div>
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex items-center gap-4">
              <Image
                src={Abby}
                width={80}
                height={80}
                alt="Sparkle"
                className="rounded-xl"
                loading="eager"
              />
              <h1 className="text-3xl font-bold bg-linear-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
                Sparkle
              </h1>
              <div className="flex flex-row gap-2">
                <Sparkles className="w-6 h-6 text-teal-600" />
              </div>
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}
