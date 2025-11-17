"use client";

import React, { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  Calendar,
  Clock,
  MapPin,
  User,
  DollarSign,
  MessageCircle,
  Star,
  Loader,
} from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import Header from "@/components/Header";

interface BookingDetails {
  id: number;
  customer_id: string;
  cleaner_id?: string;
  booking_date: string;
  booking_time: string;
  duration_hours: number;
  total_price: number;
  tips_amount: number;
  discounts: number;
  service_type?: string;
  address: string;
  status: string;
  special_instructions?: string;
}

interface Cleaner {
  id: string;
  full_name: string;
  avatar_url?: string;
  hourly_rate: number;
  rating: number;
  bio?: string;
}

function ConfirmationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [currentCleaner, setCurrentCleaner] = useState<Cleaner | null>(null);
  const [matchingCleaner, setMatchingCleaner] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookingDetails();
  }, []);

  const fetchBookingDetails = async () => {
    try {
      const bookingId = searchParams.get("bookingId");
      console.log("Fetching booking with ID:", bookingId);

      if (!bookingId) {
        console.log("No booking ID provided");
        setLoading(false);
        return;
      }

      // Fetch booking data
      const { data: bookingData, error: bookingError } = await supabase
        .from("bookings")
        .select("*")
        .eq("id", bookingId)
        .single();

      if (bookingError) {
        console.error("Error fetching booking:", bookingError);
        setLoading(false);
        return;
      }

      if (!bookingData) {
        console.error("No booking data found for ID:", bookingId);
        setLoading(false);
        return;
      }
      console.log(bookingData);

      setBooking(bookingData);

      // Auto-assign cleaner if not already assigned
      // if (!bookingData.cleaner_id) {
      //   await handleAutoAssignCleaner(bookingData);
      // } else {
      //   // Fetch assigned cleaner
      //   const { data: cleanerData } = await supabase
      //     .from("profiles")
      //     .select("*")
      //     .eq("id", bookingData.cleaner_id)
      //     .single();
      //   setCurrentCleaner(cleanerData);
      // }
    } catch (err) {
      console.error("fetchBookingDetails error:", err);
    } finally {
      setLoading(false);
    }
  };

  // const handleAutoAssignCleaner = async (bookingData: BookingDetails) => {
  //   setMatchingCleaner(true);

  //   try {
  //     // Find available cleaners
  //     const { data: availableCleaners, error } = await supabase
  //       .from("profiles")
  //       .select("*")
  //       .eq("user_type", "cleaner")
  //       .gte("rating", 4.0)
  //       .order("rating", { ascending: false })
  //       .limit(5);

  //     if (error) {
  //       console.error("Error finding cleaners:", error);
  //       return;
  //     }

  //     if (availableCleaners && availableCleaners.length > 0) {
  //       const bestCleaner = availableCleaners[0];

  //       // Update booking with cleaner assignment
  //       const { error: updateError } = await supabase
  //         .from("bookings")
  //         .update({
  //           cleaner_id: bestCleaner.id,
  //           status: "confirmed", // Change from 'pending' to 'confirmed'
  //         })
  //         .eq("id", bookingData.id);

  //       if (!updateError) {
  //         setCurrentCleaner(bestCleaner);
  //         setBooking((prev) =>
  //           prev
  //             ? { ...prev, cleaner_id: bestCleaner.id, status: "confirmed" }
  //             : null
  //         );

  //         // Send automatic message to cleaner
  //         await sendAssignmentMessage(bestCleaner.id, {
  //           ...bookingData,
  //           booking_date: bookingData.booking_date,
  //           booking_time: bookingData.booking_time,
  //           address: bookingData.address,
  //         });
  //       } else {
  //         console.error("Error assigning cleaner:", updateError);
  //       }
  //     } else {
  //       console.log("No available cleaners found");
  //     }
  //   } catch (error) {
  //     console.error("Error in auto-assign:", error);
  //   } finally {
  //     setMatchingCleaner(false);
  //   }
  // };

  const sendAssignmentMessage = async (
    cleanerId: string,
    booking: BookingDetails
  ) => {
    try {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) return;

      // Add null checks for booking properties
      const messageContent = `You are have been assigned to a cleaning job on ${formatDate(
        booking.booking_date || ""
      )} at ${formatTime(booking.booking_time || "")}. Address: ${
        booking.address || "Address not specified"
      }. Please check your schedule for details.`;

      const { error } = await supabase.from("messages").insert({
        sender_id: authUser.id,
        receiver_id: cleanerId,
        booking_id: booking.id,
        content: messageContent,
      });

      if (error) {
        console.error("Error sending assignment message:", error);
      } else {
        console.log("Assignment message sent to cleaner");
      }
    } catch (error) {
      console.error("Error in sendAssignmentMessage:", error);
    }
  };
  const handleGoHome = () => router.push("/dashboard");
  const handleViewSchedule = () => router.push("/bookings");

  const formatDate = (dateString: string) => {
    if (!dateString) return "Date not specified";
    const date = new Date(dateString + "T00:00:00");
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (timeString: string) => {
    if (!timeString) return "";
    const [hours, minutes] = timeString.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
  };

  const getServiceName = (serviceType?: string) => {
    const services: { [key: string]: string } = {
      standard: "Standard Cleaning",
      deep: "Deep Cleaning",
      move: "Move-in/Move-out Cleaning",
      eco: "Eco-Friendly Cleaning",
      office: "Office Cleaning",
    };
    return serviceType
      ? services[serviceType] || "Cleaning Service"
      : "Cleaning Service";
  };

  const calculateTotal = () => {
    if (!booking) return 0;
    const taxRate = 0.0635;
    const tax = booking.total_price * taxRate;
    return (
      tax +
      booking.total_price +
      (booking.tips_amount || 0) -
      (booking.discounts || 0)
    );
  };

  const calculateTax = () => {
    if (!booking) return 0;
    const taxRate = 0.0635;
    return booking.total_price * taxRate;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto"></div>
          <p className="mt-4 text-slate-600 dark:text-slate-400">
            Loading confirmation...
          </p>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600 dark:text-slate-400">
            Booking not found.
          </p>
          <button
            onClick={handleGoHome}
            className="mt-4 px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-8">
      <Header />
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">
            Booking Confirmed!
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Your cleaning service has been scheduled successfully
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column - Booking Details */}
          <div className="space-y-6">
            {/* Service Details Card */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                <Check className="w-5 h-5 text-teal-500" />
                Service Details
              </h2>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Date
                    </p>
                    <p className="font-semibold text-slate-800 dark:text-white">
                      {formatDate(booking.booking_date)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Time & Duration
                    </p>
                    <p className="font-semibold text-slate-800 dark:text-white">
                      {formatTime(booking.booking_time)} •{" "}
                      {booking.duration_hours} hours
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Address
                    </p>
                    <p className="font-semibold text-slate-800 dark:text-white">
                      {booking.address}
                    </p>
                  </div>
                </div>

                {booking.special_instructions && (
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">
                      Special Instructions
                    </p>
                    <p className="text-slate-800 dark:text-white">
                      {booking.special_instructions}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Pricing Card */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-teal-500" />
                Payment Summary
              </h2>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">
                    Service Fee
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-white">
                    ${booking.total_price}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">
                    Tax
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-white">
                    ${calculateTax()}
                  </span>
                </div>

                {booking.tips_amount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">
                      Tip
                    </span>
                    <span className="font-semibold text-green-600 dark:text-green-400">
                      +${booking.tips_amount}
                    </span>
                  </div>
                )}

                {booking.discounts > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">
                      Discount
                    </span>
                    <span className="font-semibold text-red-600 dark:text-red-400">
                      -${booking.discounts}
                    </span>
                  </div>
                )}

                <div className="border-t border-slate-200 dark:border-slate-700 pt-3 flex justify-between">
                  <span className="font-bold text-slate-800 dark:text-white">
                    Total
                  </span>
                  <span className="font-bold text-teal-600 dark:text-teal-400">
                    ${calculateTotal()}
                  </span>
                </div>
              </div>
              <div>
                <p>
                  <strong>Note: </strong>This is an estimate. The final bill may
                  be more or less than estimate.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column - Cleaner & Actions */}
          <div className="space-y-6">
            {/* Cleaner Card */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-teal-500" />
                Your Cleaner
              </h2>

              {matchingCleaner ? (
                <div className="text-center py-8">
                  <Loader className="w-8 h-8 text-teal-500 animate-spin mx-auto mb-3" />
                  <p className="text-slate-600 dark:text-slate-400">
                    Finding the best cleaner for you...
                  </p>
                </div>
              ) : currentCleaner ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-linear-to-br from-teal-100 to-emerald-100 dark:from-teal-900 dark:to-emerald-900 rounded-full flex items-center justify-center border border-slate-200 dark:border-slate-700">
                      {currentCleaner.avatar_url ? (
                        <img
                          src={currentCleaner.avatar_url}
                          alt={currentCleaner.full_name}
                          className="w-16 h-16 rounded-full object-cover"
                        />
                      ) : (
                        <User className="w-8 h-8 text-teal-600 dark:text-teal-400" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-slate-800 dark:text-white">
                        {currentCleaner.full_name}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className="text-sm text-slate-600 dark:text-slate-400">
                            {currentCleaner.rating || "5.0"}
                          </span>
                        </div>
                        <span className="text-slate-400">•</span>
                        <span className="text-sm text-slate-600 dark:text-slate-400">
                          ${currentCleaner.hourly_rate}/hr
                        </span>
                      </div>
                    </div>
                  </div>

                  {currentCleaner.bio && (
                    <p className="text-slate-600 dark:text-slate-400 text-sm">
                      {currentCleaner.bio}
                    </p>
                  )}
                  <div className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 rounded-xl border border-teal-200 dark:border-teal-800">
                    <MessageCircle className="w-5 h-5" />A message has been sent
                    to your cleaner
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <User className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                  <p className="text-slate-600 dark:text-slate-400">
                    We'll assign a professional cleaner soon
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-500 mt-1">
                    You'll be notified when a cleaner is assigned
                  </p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-3">
              <button
                onClick={handleViewSchedule}
                className="w-full px-6 py-3 bg-white dark:bg-slate-700 text-slate-800 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors"
              >
                View My Schedule
              </button>
              <button
                onClick={handleGoHome}
                className="w-full px-6 py-3 bg-slate-800 dark:bg-slate-700 text-white rounded-xl hover:bg-slate-900 dark:hover:bg-slate-600 transition-colors"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto"></div>
            <p className="mt-4 text-slate-600 dark:text-slate-400">
              Loading...
            </p>
          </div>
        </div>
      }
    >
      <ConfirmationContent />
    </Suspense>
  );
}
