"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Clock,
  Sparkles,
  User,
  CheckCircle,
  Clock4,
  AlertCircle,
  Search,
  Filter,
  Star,
} from "lucide-react";

// Mock data - in real app, this would come from Supabase
const mockBookings = [
  {
    id: 1,
    status: "upcoming",
    service: "Deep Cleaning",
    cleaner: {
      name: "Sarah Johnson",
      image:
        "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
    },
    date: "2024-10-26T16:00:00Z",
    duration: 3,
    totalPrice: 150.0,
    address: {
      street: "123 Clean Street",
      city: "San Francisco",
    },
    paymentStatus: "completed",
  },
  {
    id: 2,
    status: "completed",
    service: "Standard Cleaning",
    cleaner: {
      name: "Mike Chen",
      image:
        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
    },
    date: "2024-10-20T10:00:00Z",
    duration: 2,
    totalPrice: 85.0,
    address: {
      street: "456 Sparkle Avenue",
      city: "San Francisco",
    },
    paymentStatus: "completed",
    rating: 5,
    review: "Excellent service!",
  },
  {
    id: 3,
    status: "cancelled",
    service: "Window Cleaning",
    cleaner: {
      name: "Emily Davis",
      image:
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face",
    },
    date: "2024-10-15T14:00:00Z",
    duration: 2,
    totalPrice: 90.0,
    address: {
      street: "789 Bright Road",
      city: "San Francisco",
    },
    paymentStatus: "refunded",
  },
  {
    id: 4,
    status: "in_progress",
    service: "Eco-Friendly Cleaning",
    cleaner: {
      name: "Alex Rodriguez",
      image:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
    },
    date: "2024-10-25T13:00:00Z",
    duration: 2.5,
    totalPrice: 110.0,
    address: {
      street: "321 Green Way",
      city: "San Francisco",
    },
    paymentStatus: "completed",
  },
];

const BookingHistoryPage = () => {
  const router = useRouter();
  const [bookings, setBookings] = useState(mockBookings);
  const [filter, setFilter] = useState<
    "all" | "upcoming" | "completed" | "cancelled"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate API fetch
    const fetchBookings = async () => {
      setLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setLoading(false);
    };

    fetchBookings();
  }, []);

  const handleBack = () => {
    router.back();
  };

  const handleBookingClick = (bookingId: number) => {
    router.push(`/booking/${bookingId}`);
  };

  const handleNewBooking = () => {
    router.push("/landing");
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "upcoming":
        return "text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400";
      case "completed":
        return "text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400";
      case "in_progress":
        return "text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400";
      case "cancelled":
        return "text-rose-600 bg-rose-100 dark:bg-rose-900/30 dark:text-rose-400";
      default:
        return "text-slate-600 bg-slate-100 dark:bg-slate-900/30 dark:text-slate-400";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "upcoming":
        return Clock4;
      case "completed":
        return CheckCircle;
      case "in_progress":
        return Clock4;
      case "cancelled":
        return AlertCircle;
      default:
        return Clock4;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const filteredBookings = bookings.filter((booking) => {
    const matchesFilter = filter === "all" || booking.status === filter;
    const matchesSearch =
      booking.service.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.cleaner.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.address.street.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusText = (status: string) => {
    switch (status) {
      case "upcoming":
        return "Upcoming";
      case "completed":
        return "Completed";
      case "in_progress":
        return "In Progress";
      case "cancelled":
        return "Cancelled";
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-slate-600 dark:text-slate-400">
          Loading your bookings...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="relative mx-auto flex h-auto min-h-screen w-full max-w-lg flex-col">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between bg-slate-50/80 dark:bg-slate-900/80 p-4 pb-2 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700">
          <button
            onClick={handleBack}
            className="flex size-12 shrink-0 items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="text-slate-700 dark:text-slate-200 w-6 h-6" />
          </button>
          <h1 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            My Bookings
          </h1>
          <div className="w-12"></div>
        </div>

        {/* Search and Filter */}
        <div className="p-4 space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search bookings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Filter Buttons */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {[
              { id: "all" as const, label: "All", count: bookings.length },
              {
                id: "upcoming" as const,
                label: "Upcoming",
                count: bookings.filter((b) => b.status === "upcoming").length,
              },
              {
                id: "completed" as const,
                label: "Completed",
                count: bookings.filter((b) => b.status === "completed").length,
              },
              {
                id: "cancelled" as const,
                label: "Cancelled",
                count: bookings.filter((b) => b.status === "cancelled").length,
              },
            ].map(({ id, label, count }) => (
              <button
                key={id}
                onClick={() => setFilter(id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  filter === id
                    ? "bg-teal-500 text-white"
                    : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700"
                }`}
              >
                {label}
                <span
                  className={`px-1.5 py-0.5 rounded-full text-xs ${
                    filter === id
                      ? "bg-white/20"
                      : "bg-slate-100 dark:bg-slate-700"
                  }`}
                >
                  {count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Bookings List */}
        <main className="flex-1 px-4 pb-24">
          {filteredBookings.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-600 dark:text-slate-400 mb-2">
                No bookings found
              </h3>
              <p className="text-slate-500 dark:text-slate-500 text-sm mb-6">
                {searchQuery
                  ? "Try adjusting your search terms"
                  : `You don't have any ${
                      filter !== "all" ? filter : ""
                    } bookings`}
              </p>
              {!searchQuery && (
                <button
                  onClick={handleNewBooking}
                  className="bg-teal-500 text-white px-6 py-2 rounded-xl font-semibold hover:bg-teal-600 transition-colors"
                >
                  Book a Cleaning
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBookings.map((booking) => {
                const StatusIcon = getStatusIcon(booking.status);
                return (
                  <div
                    key={booking.id}
                    onClick={() => handleBookingClick(booking.id)}
                    className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 cursor-pointer hover:shadow-md transition-all active:scale-[0.98]"
                  >
                    {/* Header with Status */}
                    <div className="flex items-center justify-between mb-3">
                      <div
                        className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                          booking.status
                        )}`}
                      >
                        <StatusIcon className="w-4 h-4" />
                        {getStatusText(booking.status)}
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-slate-800 dark:text-slate-100">
                          ${booking.totalPrice.toFixed(2)}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400 text-sm">
                          {booking.duration} hr
                          {booking.duration !== 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>

                    {/* Service and Cleaner Info */}
                    <div className="flex items-center gap-3 mb-3">
                      <div className="flex items-center gap-2 flex-1">
                        <Sparkles className="w-4 h-4 text-teal-500" />
                        <p className="font-semibold text-slate-800 dark:text-slate-100">
                          {booking.service}
                        </p>
                      </div>
                    </div>

                    {/* Cleaner and Date */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img
                          src={booking.cleaner.image}
                          alt={booking.cleaner.name}
                          className="w-8 h-8 rounded-lg object-cover"
                        />
                        <div>
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                            {booking.cleaner.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {formatDate(booking.date)} •{" "}
                            {formatTime(booking.date)}
                          </p>
                        </div>
                      </div>

                      {/* Rating for completed bookings */}
                      {booking.status === "completed" && booking.rating && (
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-amber-400 fill-current" />
                          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                            {booking.rating}.0
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Address */}
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      <p className="text-sm text-slate-600 dark:text-slate-400 truncate">
                        {booking.address.street}, {booking.address.city}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>

        {/* New Booking Button */}
        <div className="fixed bottom-0 z-10 w-full max-w-lg bg-slate-50/80 dark:bg-slate-900/80 backdrop-blur-sm p-4 border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={handleNewBooking}
            className="w-full bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-semibold py-3 px-4 rounded-xl shadow-lg hover:from-teal-600 hover:to-emerald-600 transition-all active:scale-95"
          >
            Book New Cleaning
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingHistoryPage;
