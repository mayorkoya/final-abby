"use client";
import React, { useState } from "react";
import {
  Sheet,
  SheetClose,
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
  X,
} from "lucide-react";
import { HomeIcon, HomeModernIcon } from "@heroicons/react/24/solid";

import { isCleaner, isCustomer } from "@/types/types";
import UserProfile from "@/components/UserProfile";
import Link from "next/link";
import Image from "next/image";
import Abby from "@/app/images/abby's.png";
import { Profile } from "@/types/types";
import { useRouter } from "next/navigation";
import { profile } from "console";
import { useAuth } from "@/app/context/AuthContext";

export default function CleanerMobileHeader() {
  const { user, profile } = useAuth();
  const router = useRouter();
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  //Not in use
  const navItems = [
    { icon: Home, label: "Home", href: "/dashboard", active: true },
    { icon: Search, label: "Search", href: "/cleaner" },
    { icon: Calendar, label: "Bookings", href: "/bookings" },
    { icon: MessageCircle, label: "Messages", href: "/messages" },
    { icon: User, label: "Profile", href: "/profile" },
  ];
  const userImage = profile?.avatar_url;

  //Not in use
  const getUserDisplayName = () => {
    if (!profile) return "Guest";
    return (
      profile?.full_name?.split(" ")[0] ||
      profile.email?.split("@")[0] ||
      "User"
    );
  };
  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200 dark:border-slate-700 flex px-4 lg:px-60 shadow-md">
      <div className="flex justify-center items-center">
        <Sheet>
          <SheetTrigger>
            <HomeIcon className="text-teal-600 dark:text-slate-400 w-8 h-8" />
          </SheetTrigger>
          <SheetContent side="left" className="h-30 w-75 p-4 space-y-6">
            <SheetHeader>
              <SheetTitle className="sr-only">User Profile</SheetTitle>
              <SheetDescription className="sr-only">
                User Assignments summary
              </SheetDescription>
              <div className=" flex flex-col justify-center items-center gap-2 space-y-6">
                <ul>
                  <li>My Upcoming Jobs & Requests</li>
                  <li>My Completed Jobs</li>
                  <li>Invite My Client to Rebook</li>
                </ul>
              </div>
            </SheetHeader>
          </SheetContent>
        </Sheet>
      </div>
      <div className="container mx-auto pl-6 pr-1 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex items-center gap-4">
              <Image
                src={Abby}
                width={60}
                height={60}
                alt="Sparkle"
                className="h-10 w-auto"
                loading="eager"
              />
              <div className="flex flex-row gap-2">
                <Sparkles className="w-8 h-8 text-teal-600" />
              </div>
            </div>
          </Link>
          <div className="flex justify-center items-center p-0">
            <Sheet>
              <SheetTrigger className="bg-teal-600 p-1 rounded-full">
                <Image
                  src={userImage || "/default-avatar.png"}
                  width={4} // Example width
                  height={4}
                  alt="image"
                  loading="eager"
                  className="h-10 w-10 rounded-full"
                />
              </SheetTrigger>
              <SheetContent
                side="right"
                className="overflow-y-auto w-80 p-0 h-[96%]"
              >
                <SheetHeader className="p-0 m-0">
                  <SheetTitle className="sr-only">User Profile</SheetTitle>
                  <SheetDescription className="sr-only">
                    User profile and settings
                  </SheetDescription>
                  <UserProfile />
                </SheetHeader>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
