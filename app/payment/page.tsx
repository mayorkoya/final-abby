"use client";
import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CreditCard,
  Wallet,
  Shield,
  User,
  Star,
  MapPin,
  Calendar,
  Clock,
  Banknote,
} from "lucide-react";
import { supabase } from "@/lib/supabase/client";

interface BookingDetails {
  id: string;
  customer_id: string;
  cleaner_id: string;
  booking_date: string;
  booking_time: string;
  duration_hours: number;
  total_price: number;
  service_type: string;
  address: string;
  special_instructions: string;
  tips_amount: number;
  discounts: number;
  cleaner: {
    full_name: string;
    avatar_url: string;
    rating: number;
    cleanings_completed: number;
  };
}

function PaymentPageFunction() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId");
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<
    string | null
  >(null);

  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [cardDetails, setCardDetails] = useState({
    number: "",
    expiry: "",
    cvv: "",
    name: "",
  });

  useEffect(() => {
    if (bookingId) fetchBookingDetails();
  }, [bookingId]);

  const fetchBookingDetails = async () => {
    try {
      const { data: booking, error } = await supabase
        .from("bookings")
        .select(
          `
          *,
          cleaner:profiles!bookings_cleaner_id_fkey(
            full_name,
            avatar_url,
            rating,
            cleanings_completed
          )
        `
        )
        .eq("id", bookingId)
        .single();
      if (error) throw error;
      setBooking(booking);
    } catch (err) {
      console.error("Error fetching booking details:", err);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = () => {
    if (!booking) return 0; // booking comes from state
    return (
      booking.total_price +
      (booking.tips_amount || 0) -
      (booking.discounts || 0)
    );
  };

  // const handlePayment = async () => {
  //   if (!booking) return; // <-- use 'booking', not 'bookingData'

  //   try {
  //     const response = await fetch("/api/process-payment", {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({
  //         bookingId: booking.id, // <-- use booking.id
  //         amount: calculateTotal(), // make sure calculateTotal uses 'booking'
  //         paymentMethod: selectedPaymentMethod,
  //       }),
  //     });

  //     const data = await response.json();

  //     if (data.success) {
  //       await supabase
  //         .from("bookings")
  //         .update({
  //           status: "paid",
  //           payment_method: selectedPaymentMethod,
  //           transaction_id: data.transactionId,
  //         })
  //         .eq("id", booking.id); // <-- booking.id here too

  //       router.push(`/confirmation?bookingId=${booking.id}`);
  //     } else {
  //       alert("Payment failed. Please try again.");
  //     }
  //   } catch (error) {
  //     console.error("Payment error:", error);
  //     alert("An error occurred during payment.");
  //   }
  // };

  const handlePayment = async () => {
    if (paymentMethod === "card") {
      if (
        !cardDetails.number ||
        !cardDetails.expiry ||
        !cardDetails.cvv ||
        !cardDetails.name
      ) {
        alert("Please fill in all card details");
        return;
      }
    }

    setProcessing(true);

    // Simulate payment processing
    setTimeout(async () => {
      try {
        const { error } = await supabase
          .from("payments")
          .update({
            status: "confirmed",
            payment_method: paymentMethod,
          })
          .eq("id", bookingId);
        if (error) throw error;

        router.push(`/bookings/confirmation?booking_id=${bookingId}`);
      } catch (err) {
        console.error("Payment failed:", err);
        alert("Payment failed. Please try again.");
      } finally {
        setProcessing(false);
      }
    }, 2000);
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
  };

  const getServiceName = (serviceType: string) => {
    const services: Record<string, string> = {
      standard: "Standard Cleaning",
      deep: "Deep Cleaning",
      move: "Move-in/Move-out",
      eco: "Eco-Friendly Cleaning",
      office: "Office Cleaning",
    };
    return services[serviceType] || "Cleaning Service";
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div>
      </div>
    );

  if (!booking)
    return (
      <div className="min-h-screen flex items-center justify-center text-center">
        <div>
          <h2 className="text-lg font-semibold mb-2">Booking Not Found</h2>
          <button
            onClick={() => router.push("/bookings")}
            className="bg-teal-500 text-white px-6 py-2 rounded-lg hover:bg-teal-600 transition"
          >
            Back to Booking
          </button>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Header */}
      <header className="flex items-center justify-between p-4 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-10">
        <button
          onClick={() => router.back()}
          className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700"
        >
          <ArrowLeft className="w-6 h-6 text-slate-700 dark:text-slate-200" />
        </button>
        <h1 className="font-bold text-lg text-slate-800 dark:text-slate-100">
          Payment
        </h1>
        <div className="w-6" />
      </header>

      <div className="p-4 space-y-5">
        {/* Booking Summary */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border">
          <h3 className="font-semibold text-lg mb-3">Booking Summary</h3>
          <p className="text-slate-600 dark:text-slate-400">
            {formatDate(booking.booking_date)} •{" "}
            {formatTime(booking.booking_time)} •{" "}
            {getServiceName(booking.service_type)}
          </p>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Address: {booking.address}
          </p>
        </div>

        {/* Payment Methods */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border">
          <h3 className="font-semibold text-lg mb-3">Select Payment Method</h3>

          <div className="grid grid-cols-1 gap-3">
            {[
              { id: "card", label: "Credit / Debit Card", icon: CreditCard },
              { id: "paypal", label: "PayPal", icon: Wallet },
              { id: "applepay", label: "Apple Pay", icon: Banknote },
              { id: "cash", label: "Cash on Delivery", icon: Wallet },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setPaymentMethod(id)}
                className={`flex items-center gap-3 p-3 rounded-xl border-2 transition ${
                  selectedPaymentMethod === id
                    ? "border-teal-500 bg-teal-50 dark:bg-teal-900/20"
                    : "border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${
                    selectedPaymentMethod === id
                      ? "text-teal-600"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                />
                <span
                  className={`font-medium ${
                    selectedPaymentMethod === id
                      ? "text-teal-600"
                      : "text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {label}
                </span>
              </button>
            ))}
          </div>

          {/* Card Details Only If Card Selected */}
          {paymentMethod === "card" && (
            <div className="mt-4 space-y-3">
              {/* Card Number */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  Card Number
                </label>
                <input
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  maxLength={19}
                  value={cardDetails.number}
                  onChange={(e) => {
                    let value = e.target.value.replace(/\D/g, ""); // Remove non-digits
                    value = value.replace(/(.{4})/g, "$1 ").trim(); // Add space every 4 digits
                    setCardDetails({ ...cardDetails, number: value });
                  }}
                  className="w-full p-3 border rounded-xl bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                />
              </div>

              {/* Expiry + CVV */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Expiry Date
                  </label>
                  <input
                    type="text"
                    placeholder="MM/YY"
                    maxLength={5}
                    value={cardDetails.expiry}
                    onChange={(e) => {
                      let value = e.target.value.replace(/\D/g, ""); // digits only
                      if (value.length >= 3) {
                        value = value.slice(0, 2) + "/" + value.slice(2, 4);
                      }
                      setCardDetails({ ...cardDetails, expiry: value });
                    }}
                    className="w-full p-3 border rounded-xl bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">CVV</label>
                  <input
                    type="text"
                    placeholder="123"
                    maxLength={4}
                    value={cardDetails.cvv}
                    onChange={(e) =>
                      setCardDetails({
                        ...cardDetails,
                        cvv: e.target.value.replace(/\D/g, ""),
                      })
                    }
                    className="w-full p-3 border rounded-xl bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Cardholder Name */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  Cardholder Name
                </label>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={cardDetails.name}
                  onChange={(e) =>
                    setCardDetails({ ...cardDetails, name: e.target.value })
                  }
                  className="w-full p-3 border rounded-xl bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <Shield className="w-4 h-4" />
          <span>Secure & encrypted payment</span>
        </div>
      </div>

      {/* Footer */}
      <div className="sticky bottom-0 bg-white dark:bg-slate-800 border-t p-4">
        <div className="flex justify-between items-center mb-3">
          <span className="text-slate-600 dark:text-slate-400">
            Total Amount
          </span>
          <span className="text-2xl font-bold">${booking.total_price}</span>
        </div>
        <button
          onClick={handlePayment}
          disabled={processing}
          className="w-full bg-gradient-to-r from-teal-500 to-emerald-500 text-white py-3 rounded-xl font-semibold hover:from-teal-600 hover:to-emerald-600 transition disabled:opacity-50"
        >
          {processing ? "Processing..." : `Pay $${booking.total_price}`}
        </button>
      </div>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PaymentPageFunction />
    </Suspense>
  );
}
