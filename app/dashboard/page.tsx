"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  MapPin,
  History,
  Receipt,
  Headphones,
  Gift,
  Menu,
  Clock,
  BrushCleaning,
} from "lucide-react";

import { Booking, isCleaner } from "@/types/types";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import PastBookingsModal from "@/components/BookingsModal";
import newPhoto from "@/app/images/home2.jpeg";
import { useFilteredBookings } from "@/lib/hooks/useFilteredBookings";
import { useAuth } from "@/app/context/AuthContext";
import Header from "@/components/Header";
import CleanerMobileHeader from "@/components/CleanerMobileHeader";
import CleanerHero from "./mobile/page";

interface Activity {
  id: number;
  icon: any;
  iconColor: string;
  bgColor: string;
  title: string;
  time: string;
  action: () => void;
}

interface QuickAction {
  icon: any;
  label: string;
  action: () => void;
}

interface FavoriteCleaner {
  id: string;
  name: string;
  service: string;
  avatar_url?: string;
  hourly_rate: number;
}

type BookingWithJoins = Booking & {
  customer?: any;
  cleaner?: any;
};

const DashboardPage = () => {
  const { user, profile, loading, bookings } = useAuth();
  const router = useRouter();
  const { upcomingBookings, pastBookings } = useFilteredBookings();

  useEffect(() => {
    if (!user) return;
    // Profile completion logic here
  }, [user, router]);

  if (loading) return <p>Loading...</p>;
  if (!user) return null;

  const quickActions: QuickAction[] =
    user && isCleaner(user)
      ? [
          {
            icon: History,
            label: "Job History",
            action: () => router.push("/bookings/history"),
          },
          {
            icon: Receipt,
            label: "Earnings",
            action: () => router.push("/payment"),
          },
          {
            icon: Headphones,
            label: "Support",
            action: () => router.push("/support"),
          },
          {
            icon: Calendar,
            label: "Availability",
            action: () => router.push("/profile?tab=availability"),
          },
        ]
      : [
          {
            icon: History,
            label: "History",
            action: () => router.push("/bookings/history"),
          },
          {
            icon: Receipt,
            label: "Payments",
            action: () => router.push("/payment"),
          },
          {
            icon: Headphones,
            label: "Support",
            action: () => router.push("/support"),
          },
          {
            icon: Gift,
            label: "Referrals",
            action: () => router.push("/referrals"),
          },
        ];

  const handleBookCleaning = () => {
    if (profile?.user_type === "customer") {
      router.push("/bookings");
    } else if (profile?.user_type === "cleaner") {
      router.push("/bookings?view=available");
    } else {
      console.log("No user or user type not determined");
    }
  };

  const handleRebook = (cleanerId: string) => {
    router.push(`/bookings/new?cleaner=${cleanerId}`);
  };

  const handleActivityClick = (activity: Activity) => {
    activity.action();
  };

  const handleQuickAction = (action: QuickAction) => {
    action.action();
  };

  const formatBookingDate = (booking: Booking) => {
    const bookingDate = new Date(booking.booking_date);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (bookingDate.toDateString() === today.toDateString()) {
      return `Today, ${formatTime(booking.booking_time)}`;
    } else if (bookingDate.toDateString() === tomorrow.toDateString()) {
      return `Tomorrow, ${formatTime(booking.booking_time)}`;
    } else {
      return `${bookingDate.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      })}, ${formatTime(booking.booking_time)}`;
    }
  };

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
  };

  const getUserDisplayName = () => {
    if (!user) return "Guest";
    return (
      profile?.full_name?.split(" ")[0] ||
      profile?.email?.split("@")[0] ||
      "User"
    );
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const getCTAText = () => {
    if (profile?.user_type === "customer") return "Book";
    if (profile?.user_type === "cleaner") return "Search Jobs";
    return "Book a Cleaning";
  };

  const BookingCard = ({
    booking,
    isPast = false,
  }: {
    booking: BookingWithJoins;
    isPast?: boolean;
  }) => (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <div className="relative h-48 w-full">
        <Image
          src={newPhoto}
          alt="Cleaning service"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute top-3 right-3 flex gap-2">
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium border text-white ${
              booking.status === "confirmed" ? "bg-teal-500" : "bg-red-300"
            }`}
          >
            {booking.status}
          </span>
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-center gap-2 mb-3">
          <BrushCleaning className="w-4 h-4 text-gray-500" />
          <span className="text-gray-700 font-medium">
            {booking.cleaner?.full_name || "No assigned cleaner"}
          </span>
        </div>

        <div className="flex items-start gap-2 mb-3">
          <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
          <span className="text-gray-600 text-sm">{booking.address}</span>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-500" />
            <div>
              <p className="text-xs text-gray-500">Date</p>
              <p className="text-sm font-medium text-gray-900">
                {booking.booking_date}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-500" />
            <div>
              <p className="text-xs text-gray-500">Time</p>
              <p className="text-sm font-medium text-gray-900">
                {booking.booking_time}
              </p>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <p className="text-xs text-gray-500 mb-1">Duration</p>
          <p className="text-sm font-medium text-gray-900">
            {booking.duration_hours} hrs
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-500 mb-2">Special Instructions</p>
          <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md border border-gray-200">
            {booking.special_instructions}
          </p>
        </div>

        {user && isCleaner(user) && !isPast && (
          <div className="flex gap-3 mt-6">
            <button className="flex-1 bg-teal-600 text-white py-2 px-4 rounded-md hover:bg-teal-800 transition-colors duration-200 text-sm font-medium">
              Start Job
            </button>
            <button className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-50 transition-colors duration-200 text-sm font-medium">
              View Details
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const EmptyBookingsState = ({ isPast = false }: { isPast?: boolean }) => (
    <div className="text-center py-8">
      <Calendar className="w-12 h-12 text-slate-400 mx-auto mb-4" />
      <p className="text-slate-600 dark:text-slate-400 mb-4">
        {user && isCleaner(user)
          ? `No ${isPast ? "past" : "upcoming"} assignments`
          : `No ${isPast ? "past" : "upcoming"} bookings`}
      </p>
      <button
        onClick={handleBookCleaning}
        className="text-teal-600 dark:text-teal-400 font-medium hover:text-teal-700 dark:hover:text-teal-300"
      >
        {user && isCleaner(user) ? "Find Jobs" : getCTAText()}
      </button>
    </div>
  );
  const renderHeader = () => {
    if (profile?.user_type === "customer") return <Header />;
    if (profile?.user_type === "cleaner") return <CleanerMobileHeader />;
  };
  const renderDashboardHero = () => {
    if (profile?.user_type === "cleaner") return <CleanerHero />;
  };
  const renderDashboardBody = () => {
    if (profile?.user_type === "customer")
      return (
        <>
          <div className="mb-6">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 lg:p-6 shadow-sm border border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl lg:text-2xl font-bold text-teal-700 dark:text-slate-100">
                  {user && isCleaner(user)
                    ? "My Assignments"
                    : "Upcoming Bookings"}
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                {upcomingBookings.length > 0 ? (
                  upcomingBookings
                    .slice(0, 3)
                    .map((booking) => (
                      <BookingCard key={booking.id} booking={booking} />
                    ))
                ) : (
                  <div className="col-span-full">
                    <EmptyBookingsState />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Past Bookings */}
          <div className="mb-6">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 lg:p-6 shadow-sm border border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl lg:text-2xl font-bold text-teal-700 dark:text-slate-100">
                  {user && isCleaner(user)
                    ? "Past Assignments"
                    : "Past Bookings"}
                </h3>
                <PastBookingsModal pastBookings={pastBookings} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                {pastBookings.length > 0 ? (
                  pastBookings
                    .slice(0, 1)
                    .map((booking) => (
                      <BookingCard
                        key={booking.id}
                        booking={booking}
                        isPast={true}
                      />
                    ))
                ) : (
                  <div className="col-span-full">
                    <EmptyBookingsState isPast={true} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      );
  };
  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-900">
      {renderHeader()}
      {/* Main Content */}
      <div className="flex-1 px-4 lg:px-60 pt-5 overflow-auto ">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg lg:text-3xl font-bold text-slate-800 dark:text-slate-100">
              {getGreeting()},{" "}
              <span className="text-teal-600">{getUserDisplayName()}!</span>
            </h1>
            <p className="text-slate-600 dark:text-slate-400 mt-1 text-sm lg:text-base">
              {user && isCleaner(user)
                ? "Here's your cleaning schedule and earnings overview"
                : "Here's your cleaning schedule and service overview"}
            </p>
          </div>
        </div>
        {renderDashboardHero()}
        {/* Upcoming Bookings */}
        {renderDashboardBody()}

        {/* Bottom Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Recent Activity */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 lg:p-6 shadow-sm border border-slate-200 dark:border-slate-700">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-6">
              Recent Activity
            </h3>
            {/* Recent activities content would go here */}
          </div>

          {/* Quick Actions */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 lg:p-6 shadow-sm border border-slate-200 dark:border-slate-700">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-4">
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {quickActions.map((action) => {
                const IconComponent = action.icon;
                return (
                  <button
                    key={action.label}
                    onClick={() => handleQuickAction(action)}
                    className="flex flex-col items-center gap-2 p-3 bg-white dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600 hover:border-teal-300 dark:hover:border-teal-600 transition-all group"
                  >
                    <IconComponent className="w-5 h-5 text-teal-600 dark:text-teal-400 group-hover:scale-110 transition-transform" />
                    <span className="text-xs text-slate-700 dark:text-slate-300 font-medium text-center">
                      {action.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      {/* Footer */}
      <footer className="px-4 lg:px-60 my-6">
        <div className="bg-white border border-slate-200 shadow-2xl p-4 rounded-2xl flex flex-col lg:flex-row gap-4 lg:gap-10 items-center justify-center lg:justify-between">
          <div className="flex gap-4 lg:gap-10">
            <Link
              href={"/terms-conditions"}
              className="text-teal-600 hover:text-teal-900 hover:underline text-sm"
            >
              Terms
            </Link>
            <Link
              href={"/privacy"}
              className="text-teal-600 hover:text-teal-900 hover:underline text-sm"
            >
              Privacy
            </Link>
          </div>
          <p className="text-teal-600 text-sm">© Abby's Sparkles 2025</p>
        </div>
      </footer>
    </div>
  );
};

export default DashboardPage;
