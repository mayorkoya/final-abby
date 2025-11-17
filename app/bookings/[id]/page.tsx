"use client";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Clock,
  User,
  Sparkles,
  DollarSign,
  MessageCircle,
  Phone,
  Star,
  CheckCircle,
  AlertCircle,
  Clock4,
} from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { BookingWithRelations, Profile } from "@/types/types";

const BookingDetailsPage = () => {
  const params = useParams();
  const router = useRouter();
  const bookingId = params.id as string;
  const [booking, setBooking] = useState<BookingWithRelations | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);

  useEffect(() => {
    fetchBookingDetails();
    fetchCurrentUser();
  }, [bookingId]);

  const fetchCurrentUser = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();
        setCurrentUser(profile);
      }
    } catch (error) {
      console.error("Error fetching current user:", error);
    }
  };

  const fetchBookingDetails = async () => {
    try {
      setLoading(true);

      const { data: bookingData, error } = await supabase
        .from("bookings")
        .select(
          `
          *,
          customer:profiles!bookings_customer_id_fkey(*),
          cleaner:profiles!bookings_cleaner_id_fkey(*)
        `
        )
        .eq("id", bookingId)
        .single();

      if (error) {
        console.error("Error fetching booking:", error);
        setBooking(null);
        return;
      }

      setBooking(bookingData as BookingWithRelations);
    } catch (error) {
      console.error("Error fetching booking details:", error);
      setBooking(null);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const handleMessageCleaner = () => {
    if (!booking?.cleaner?.id) return;
    router.push(`/messages?cleanerId=${booking.cleaner.id}`);
  };

  const handleCallCleaner = () => {
    if (!booking?.cleaner?.phone) {
      alert("Cleaner phone number not available");
      return;
    }
    window.open(`tel:${booking.cleaner.phone}`);
  };

  const handleViewCleanerProfile = () => {
    if (!booking?.cleaner?.id) return;
    router.push(`/cleaner/${booking.cleaner.id}`);
  };

  const handleMessageCustomer = () => {
    if (!booking?.customer?.id) return;
    router.push(`/messages?customerId=${booking.customer.id}`);
  };

  const handleCallCustomer = () => {
    if (!booking?.customer?.phone) {
      alert("Customer phone number not available");
      return;
    }
    window.open(`tel:${booking.customer.phone}`);
  };

  const handleViewCustomerProfile = () => {
    if (!booking?.customer?.id) return;
    // You might want to create a customer profile page or use existing profile page
    router.push(`/profile/${booking.customer.id}`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "text-teal-600 bg-teal-100 dark:bg-teal-900/30 dark:text-teal-400";
      case "completed":
        return "text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400";
      case "in_progress":
        return "text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400";
      case "pending":
      case "pending_payment":
        return "text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400";
      case "cancelled":
        return "text-rose-600 bg-rose-100 dark:bg-rose-900/30 dark:text-rose-400";
      default:
        return "text-slate-600 bg-slate-100 dark:bg-slate-900/30 dark:text-slate-400";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "confirmed":
        return CheckCircle;
      case "completed":
        return CheckCircle;
      case "in_progress":
        return Clock4;
      case "pending":
      case "pending_payment":
        return Clock;
      case "cancelled":
        return AlertCircle;
      default:
        return Clock;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
  };

  const getServiceName = (serviceType: string) => {
    const services: { [key: string]: string } = {
      standard: "Standard Cleaning",
      deep: "Deep Cleaning",
      move: "Move-in/Move-out Cleaning",
      eco: "Eco-Friendly Cleaning",
      office: "Office Cleaning",
    };
    return services[serviceType] || serviceType || "Cleaning Service";
  };

  const isUserCleaner = () => {
    return currentUser?.id === booking?.cleaner;
  };

  const isUserCustomer = () => {
    return currentUser?.id === booking?.customer_id;
  };

  const canUserContact = () => {
    return isUserCleaner() || isUserCustomer();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500 mx-auto mb-4"></div>
          <div className="text-slate-600 dark:text-slate-400">
            Loading booking details...
          </div>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-2">
            Booking Not Found
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            The booking you're looking for doesn't exist or you don't have
            permission to view it.
          </p>
          <button
            onClick={handleBack}
            className="bg-teal-500 text-white px-6 py-2 rounded-xl hover:bg-teal-600 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const StatusIcon = getStatusIcon(booking.status);
  const otherPerson = isUserCleaner() ? booking.customer : booking.cleaner;
  const isCompletedWithReview =
    booking.status === "completed" && booking.rating;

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
            Booking Details
          </h1>
          <div className="w-12"></div>
        </div>

        <main className="flex-1 px-4 py-6 space-y-6">
          {/* Status Banner */}
          <div
            className={`flex items-center gap-3 p-4 rounded-2xl ${getStatusColor(
              booking.status
            )}`}
          >
            <StatusIcon className="w-5 h-5" />
            <div>
              <p className="font-semibold capitalize">
                {booking.status.replace("_", " ")}
              </p>
              <p className="text-sm opacity-90">
                {booking.status === "confirmed" &&
                  "Your cleaner is confirmed and looking forward to serving you!"}
                {booking.status === "completed" &&
                  "This cleaning service has been completed."}
                {booking.status === "in_progress" &&
                  "Your cleaner is currently at your location."}
                {(booking.status === "pending" ||
                  booking.status === "pending_payment") &&
                  "Waiting for confirmation and payment."}
                {booking.status === "cancelled" &&
                  "This booking has been cancelled."}
              </p>
            </div>
          </div>

          {/* Cleaner/Customer Info Card */}
          {otherPerson && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700">
              <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-3">
                {isUserCleaner() ? "Customer" : "Your Cleaner"}
              </h2>
              <div className="flex items-center gap-3">
                <img
                  src={
                    otherPerson.avatar_url ||
                    "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face"
                  }
                  alt={otherPerson.full_name}
                  className="w-12 h-12 rounded-xl object-cover"
                />
                <div className="flex-1">
                  <p className="font-semibold text-slate-800 dark:text-slate-100">
                    {otherPerson.full_name || "User"}
                  </p>
                  {!isUserCleaner() && booking.cleaner?.rating && (
                    <div className="flex items-center gap-1 mt-1">
                      <Star className="w-4 h-4 text-amber-400 fill-current" />
                      <span className="text-slate-600 dark:text-slate-400 text-sm">
                        {booking.cleaner.rating}{" "}
                        {booking.cleaner.reviews_count
                          ? `(${booking.cleaner.reviews_count} reviews)`
                          : ""}
                      </span>
                    </div>
                  )}
                  {otherPerson.phone && (
                    <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
                      {otherPerson.phone}
                    </p>
                  )}
                </div>
                <button
                  onClick={
                    isUserCleaner()
                      ? handleViewCustomerProfile
                      : handleViewCleanerProfile
                  }
                  className="text-teal-600 dark:text-teal-400 text-sm font-semibold hover:text-teal-700 dark:hover:text-teal-300 transition-colors"
                >
                  View Profile
                </button>
              </div>
            </div>
          )}

          {/* Booking Details Card */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700">
            <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-3">
              Booking Details
            </h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-slate-400" />
                <div className="flex-1">
                  <p className="text-slate-600 dark:text-slate-400 text-sm">
                    Service
                  </p>
                  <p className="font-semibold text-slate-800 dark:text-slate-100">
                    {getServiceName(booking.service_type)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-slate-400" />
                <div className="flex-1">
                  <p className="text-slate-600 dark:text-slate-400 text-sm">
                    Date & Time
                  </p>
                  <p className="font-semibold text-slate-800 dark:text-slate-100">
                    {formatDate(booking.booking_date)} at{" "}
                    {formatTime(booking.booking_time)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-slate-400" />
                <div className="flex-1">
                  <p className="text-slate-600 dark:text-slate-400 text-sm">
                    Duration
                  </p>
                  <p className="font-semibold text-slate-800 dark:text-slate-100">
                    {booking.duration_hours} hour
                    {booking.duration_hours !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-slate-400" />
                <div className="flex-1">
                  <p className="text-slate-600 dark:text-slate-400 text-sm">
                    Address
                  </p>
                  <p className="font-semibold text-slate-800 dark:text-slate-100">
                    {booking.address}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Special Instructions */}
          {booking.special_instructions && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700">
              <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-3">
                Special Instructions
              </h2>
              <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                {booking.special_instructions}
              </p>
            </div>
          )}

          {/* Payment Details */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700">
            <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-3">
              Payment Details
            </h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">
                  Amount
                </span>
                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  ${booking.total_price?.toFixed(2) || "0.00"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">
                  Status
                </span>
                <span
                  className={`font-semibold ${
                    booking.status === "completed" ||
                    booking.status === "confirmed"
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-amber-600 dark:text-amber-400"
                  }`}
                >
                  {booking.status === "pending_payment"
                    ? "Pending Payment"
                    : booking.status.charAt(0).toUpperCase() +
                      booking.status.slice(1)}
                </span>
              </div>
              {booking.payment_method && (
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">
                    Method
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                    {booking.payment_method}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Review Section for Completed Bookings */}
          {isCompletedWithReview && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700">
              <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-3">
                Your Review
              </h2>
              <div className="flex items-center gap-2 mb-2">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${
                      i < (booking.rating || 0)
                        ? "text-amber-400 fill-current"
                        : "text-slate-300 dark:text-slate-600"
                    }`}
                  />
                ))}
              </div>
              {booking.review_comment && (
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                  "{booking.review_comment}"
                </p>
              )}
            </div>
          )}
        </main>

        {/* Action Buttons - Only show if user can contact the other person */}
        {canUserContact() && otherPerson && (
          <div className="sticky bottom-0 bg-slate-50/80 dark:bg-slate-900/80 backdrop-blur-sm p-4 border-t border-slate-200 dark:border-slate-700">
            <div className="flex gap-3">
              <button
                onClick={
                  isUserCleaner() ? handleMessageCustomer : handleMessageCleaner
                }
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl font-semibold hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                Message
              </button>
              <button
                onClick={
                  isUserCleaner() ? handleCallCustomer : handleCallCleaner
                }
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-teal-500 text-white rounded-xl font-semibold hover:bg-teal-600 transition-colors"
              >
                <Phone className="w-5 h-5" />
                Call
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingDetailsPage;
