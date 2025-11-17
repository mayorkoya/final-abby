"use client";

import React, { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  Calendar,
  Clock,
  User,
  MessageCircle,
  Star,
} from "lucide-react";
import { supabase } from "@/lib/supabase/client";

interface BookingDetails {
  id: number;
  customer_id: string;
  cleaner_id?: string;
  date?: string;
  time?: string;
  total_price: number;
  tips_amount: number;
  discounts: number;
  service_type?: string;
}

function ConfirmationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [cleaner, setCleaner] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookingDetails();
  }, []);

  const fetchBookingDetails = async () => {
    try {
      const bookingId = searchParams.get("bookingId"); // converts string to number
      console.log("Fetching booking with ID:", bookingId); // Debug log

      if (!bookingId) {
        console.log("No booking ID provided");
        setLoading(false);
        return;
      }

      // Direct query with UUID string (no Number conversion)
      const { data: bookingData, error: bookingError } = await supabase
        .from("bookings")
        .select("*")
        .eq("id", bookingId)
        .single();
      console.log(bookingData);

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

      // Fetch payment data
      const { data: paymentData } = await supabase
        .from("payments")
        .select("*")
        .eq("booking_id", bookingId)
        .maybeSingle();

      console.log("Booking data:", bookingData);
      console.log("Payment data:", paymentData);

      setBooking({
        ...bookingData,
        ...paymentData,
        id: bookingData.id,
        customer_id: bookingData.customer_id,
        cleaner_id: bookingData.cleaner_id,
      });

      setCleaner(bookingData.cleaner || null);
    } catch (err) {
      console.error("fetchBookingDetails error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleMessageCleaner = () => {
    if (cleaner) router.push(`/messages/create?cleaner_id=${cleaner.id}`);
  };
  const handleGoHome = () => router.push("/dashboard");
  const handleViewSchedule = () => router.push("/bookings");

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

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
      move: "Move-in/Move-out",
      eco: "Eco-Friendly Cleaning",
      office: "Office Cleaning",
    };
    return serviceType
      ? services[serviceType] || "Cleaning Service"
      : "Cleaning Service";
  };

  const calculateTotal = () => {
    if (!booking) return 0;
    return (
      booking.total_price +
      (booking.tips_amount || 0) -
      (booking.discounts || 0)
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading confirmation...</p>
      </div>
    );
  }

  if (!booking || !cleaner) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Booking not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-4">
      <h1 className="text-2xl font-bold mb-4">Booking Confirmation</h1>
      <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow mb-4">
        <h2 className="text-lg font-semibold mb-2">Cleaner</h2>
        <p>{cleaner.full_name}</p>
        <p>Booking confirmed{booking.id}</p>
      </div>

      <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow mb-4">
        <h2 className="text-lg font-semibold mb-2">Booking Details</h2>
        <p>Service: {getServiceName(booking.service_type)}</p>
        <p>Date: {formatDate(booking.date || "")}</p>
        <p>Time: {formatTime(booking.time || "")}</p>
        <p>Total: ${calculateTotal()}</p>
      </div>

      <div className="flex gap-4 mt-4">
        <button
          onClick={handleMessageCleaner}
          className="bg-teal-500 text-white px-4 py-2 rounded"
        >
          Message Cleaner
        </button>
        <button
          onClick={handleViewSchedule}
          className="bg-gray-500 text-white px-4 py-2 rounded"
        >
          View Schedule
        </button>
        <button
          onClick={handleGoHome}
          className="bg-gray-700 text-white px-4 py-2 rounded"
        >
          Dashboard
        </button>
      </div>
    </div>
  );
}

export default function ConfirmationPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading...</div>}>
      <ConfirmationContent />
    </Suspense>
  );
}
