"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  MoreVertical,
  Check,
  Calendar as CalendarIcon,
  MapPin,
  User,
  X,
  Clock,
  Menu,
  Sparkles,
} from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import {
  BookingWithRelations,
  Profile,
  isCleaner,
  isCustomer,
} from "@/types/types";
import { Calendar } from "@/components/ui/calendar";
import Header from "@/components/Header";
import Image from "next/image";
import fullCleaner from "@/app/images/fullCleaner.png";
import AbstractBubbles from "@/components/ui/AbstractBubbles";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import UserProfile from "@/components/UserProfile";
import Link from "next/link";
import Abby from "@/app/images/abby's.png";
import { services } from "@/lib/data/recurentData";

// Define your services array

const BookingPage = () => {
  const router = useRouter();
  const [selectedView, setSelectedView] = useState<"book" | "schedule">("book");
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTime, setSelectedTime] = useState<string>("10:00");
  const [userBookings, setUserBookings] = useState<BookingWithRelations[]>([]);
  const [availableBookings, setAvailableBookings] = useState<
    BookingWithRelations[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<Profile | null>(null);
  const [selectedService, setSelectedService] = useState(services[0]);
  const [showServiceSelection, setShowServiceSelection] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  const timeSlots = [
    { time: "09:00", available: true },
    { time: "10:00", available: true },
    { time: "11:00", available: true },
    { time: "13:00", available: true },
    { time: "14:00", available: true },
    { time: "15:00", available: true },
    { time: "16:00", available: true },
  ];

  useEffect(() => {
    const initializeData = async () => {
      try {
        // Get URL parameters first (if coming from service selection)
        const urlParams = new URLSearchParams(window.location.search);
        const serviceId = urlParams.get("service");
        const duration = urlParams.get("duration");
        const price = urlParams.get("price");

        if (serviceId && duration && price) {
          const service =
            services.find((s) => s.id === serviceId) || services[0];
          setSelectedService({
            ...service,
            duration: parseInt(duration),
            basePrice: parseInt(price),
          });
        }

        // Fetch user data
        const {
          data: { user: authUser },
        } = await supabase.auth.getUser();
        if (!authUser) {
          router.push("/auth/login");
          return;
        }

        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", authUser.id)
          .single();

        setUser(profile);
      } catch (error) {
        console.error("Error initializing data:", error);
      } finally {
        setLoading(false);
      }
    };

    initializeData();
  }, [router]);

  // Separate effect for fetching bookings when schedule view is selected
  useEffect(() => {
    if (selectedView === "schedule") {
      fetchUserBookings();
    }
    if (selectedView === "book" && user && isCleaner(user)) {
      fetchAvailableBookings();
    }
  }, [selectedView, user]);

  const fetchUserBookings = async () => {
    try {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) return;

      let query = supabase.from("bookings").select(
        `
        *,
        customer:profiles!bookings_customer_id_fkey(*),
        cleaner:profiles!bookings_cleaner_id_fkey(*)
      `
      );

      // For cleaners, only show bookings where they are the assigned cleaner
      if (user && isCleaner(user)) {
        query = query
          .eq("cleaner_id", authUser.id)
          .in("status", ["confirmed", "in_progress", "completed"]);
      } else {
        // For customers, show all their bookings
        query = query.or(
          `customer_id.eq.${authUser.id},cleaner_id.eq.${authUser.id}`
        );
      }

      const { data: bookings, error } = await query
        .order("booking_date", { ascending: true })
        .order("booking_time", { ascending: true });

      if (!error) {
        setUserBookings((bookings as BookingWithRelations[]) || []);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
    }
  };

  const fetchAvailableBookings = async () => {
    try {
      const { data: bookings, error } = await supabase
        .from("bookings")
        .select(
          `
          *,
          customer:profiles!bookings_customer_id_fkey(*),
          cleaner:profiles!bookings_cleaner_id_fkey(*)
        `
        )
        .eq("status", "pending")
        .is("cleaner_id", null)
        .order("booking_date", { ascending: true })
        .order("booking_time", { ascending: true });

      if (!error) {
        setAvailableBookings((bookings as BookingWithRelations[]) || []);
      }
    } catch (error) {
      console.error("Error fetching available bookings:", error);
    }
  };

  // Add the cancel booking function
  const handleCancelBooking = async (bookingId: string) => {
    if (
      !confirm(
        "Are you sure you want to cancel this booking? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      const { error } = await supabase
        .from("bookings")
        .update({
          status: "cancelled",
          cancelled_at: new Date().toISOString(),
        })
        .eq("id", bookingId);

      if (error) {
        console.error("Error cancelling booking:", error);
        alert("Failed to cancel booking. Please try again.");
        return;
      }

      alert("Booking cancelled successfully.");

      // Update local state immediately instead of refetching
      setUserBookings((prev) =>
        prev.filter((booking) => booking.id !== bookingId)
      );
      setActiveMenu(null);
    } catch (error) {
      console.error("Error cancelling booking:", error);
      alert("Failed to cancel booking. Please try again.");
    }
  };

  // Add the reschedule function
  const handleReschedule = (bookingId: string) => {
    router.push(`/bookings/edit?bookingId=${bookingId}`);
    setActiveMenu(null);
  };

  const handleConfirmBooking = async () => {
    try {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) {
        router.push("/auth/login");
        return;
      }

      // Only customers can book
      if (user && isCleaner(user)) {
        alert(
          "Cleaners cannot book services. Please use the schedule view to accept available jobs."
        );
        return;
      }

      // const bookingDate = selectedDate.toISOString().split("T")[0];
      const bookingDate = new Date(selectedDate);
      const localDateString = `${bookingDate.getFullYear()}-${(
        bookingDate.getMonth() + 1
      )
        .toString()
        .padStart(2, "0")}-${bookingDate
        .getDate()
        .toString()
        .padStart(2, "0")}`;

      // Create booking without cleaner_id initially (cleaners can accept later)
      const bookingData = {
        customer_id: authUser.id,
        booking_date: localDateString,
        scheduled_date: localDateString,
        booking_time: selectedTime,
        status: "pending", // Available for cleaners to accept
        address: user?.address || "Address to be confirmed",
        duration_hours: selectedService.duration,
        total_price: selectedService.basePrice,
        special_instructions: `${selectedService.name} service requested`,
        service_type: selectedService.id,
      };

      console.log("Creating booking with data:", bookingData);

      const { data: bookingResult, error } = await supabase
        .from("bookings")
        .insert([bookingData])
        .select()
        .single();

      if (error) {
        console.error("Error creating booking:", error);
        alert(`Booking failed: ${error.message}`);
      } else {
        // Navigate to payment page with booking details
        // router.push(`/payment?bookingId=${bookingResult.id}`);
        router.push(`/confirmation?bookingId=${bookingResult.id}`);
        console.log(bookingResult);
      }
    } catch (error) {
      console.error("Error confirming booking:", error);
      alert("An unexpected error occurred. Please try again.");
    }
  };

  const handleAcceptBooking = async (bookingId: string) => {
    try {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) return;

      // Update booking with cleaner_id and change status to confirmed
      const { error } = await supabase
        .from("bookings")
        .update({
          cleaner_id: authUser.id,
          status: "confirmed",
          updated_at: new Date().toISOString(),
        })
        .eq("id", bookingId);

      if (error) {
        console.error("Error accepting booking:", error);
        alert("Failed to accept booking");
      } else {
        alert("Booking accepted successfully!");
        fetchAvailableBookings(); // Refresh available bookings
        setSelectedView("schedule"); // Switch to schedule view
      }
    } catch (error) {
      console.error("Error accepting booking:", error);
      alert("Failed to accept booking");
    }
  };

  const handleViewBookingDetails = (booking: BookingWithRelations) => {
    // Navigate to booking details page
    router.push(`/bookings/${booking.id}`);
  };

  // Get booked dates for disabling in calendar
  const getBookedDates = () => {
    return userBookings
      .filter((booking) => {
        const bookingDate = new Date(booking.booking_date);
        return booking.status !== "cancelled";
      })
      .map((booking) => new Date(booking.booking_date));
  };

  const handleBack = () => {
    router.back();
  };

  const verifyLocation = async (
    userLat: number,
    userLng: number,
    jobLat: number,
    jobLng: number
  ) => {
    // Calculate distance between points (Haversine formula)
    const R = 6371000; // Earth's radius in meters
    const dLat = ((jobLat - userLat) * Math.PI) / 180;
    const dLng = ((jobLng - userLng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((userLat * Math.PI) / 180) *
        Math.cos((jobLat * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    // Allow within 100 meters radius
    return distance <= 100;
  };

  // Then your handleClockIn function can use it

  const handleClockIn = async (bookingId: string) => {
    try {
      if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser");
        return;
      }

      setLoading(true);

      // Request user’s location
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;

            const clockInTime = new Date().toISOString();

            // Update booking with clock-in time and location
            const { error } = await supabase
              .from("bookings")
              .update({
                status: "in_progress",
                clock_in_time: clockInTime,
                clock_in_lat: latitude,
                clock_in_lng: longitude,
                updated_at: new Date().toISOString(),
              })
              .eq("id", bookingId);

            if (error) {
              console.error("Error clocking in:", error);
              alert("Failed to clock in. Please try again.");
            } else {
              alert("Successfully clocked in!");
              fetchUserBookings();
            }
          } catch (error) {
            console.error("Error processing clock-in:", error);
            alert("Error processing clock-in");
          } finally {
            setLoading(false);
          }
        },

        // ⚙️ Error handling callback
        (error) => {
          console.error("Geolocation error:", error);

          if (error.code === 1) {
            alert(
              "⚠️ Location access is blocked. Please enable location permission for this site in your browser settings."
            );
          } else if (error.code === 2) {
            alert("📡 Location unavailable. Please check your GPS signal.");
          } else if (error.code === 3) {
            alert("⏱️ Location request timed out. Please try again.");
          } else {
            alert("❌ Unable to get your location. Please try again.");
          }

          setLoading(false);
        },

        // Optional geolocation settings
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } catch (error) {
      setLoading(false);
      console.error("Error in handleClockIn:", error);
      alert("Failed to start clock-in process");
    }
  };

  const handleClockOut = async (bookingId: string) => {
    // Navigate to booking details page for clock out
    router.push(`/bookings/${bookingId}?action=clockout`);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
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

  const getBookingStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "confirmed":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "pending":
      case "pending_payment":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "cancelled":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  // Function to disable dates that are already booked
  const isDateDisabled = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Disable past dates
    if (date < today) {
      return true;
    }

    // Disable dates that are already booked
    const bookedDates = getBookedDates();
    return bookedDates.some(
      (bookedDate) =>
        date.getDate() === bookedDate.getDate() &&
        date.getMonth() === bookedDate.getMonth() &&
        date.getFullYear() === bookedDate.getFullYear()
    );
  };

  const renderServiceSelection = () => (
    <div className="p-4">
      <div className="flex items-center mb-4">
        <button
          onClick={() => setShowServiceSelection(false)}
          className="flex items-center justify-center p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors mr-2"
        >
          <ArrowLeft className="text-slate-700 dark:text-slate-200 w-5 h-5" />
        </button>
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
          Select a Service
        </h3>
      </div>
      <div className="space-y-3">
        {services.map((service) => (
          <button
            key={service.id}
            onClick={() => {
              setSelectedService(service);
              setShowServiceSelection(false);
            }}
            className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
              selectedService.id === service.id
                ? "border-teal-500 bg-teal-50 dark:bg-teal-900/20"
                : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600"
            }`}
          >
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-semibold text-slate-800 dark:text-slate-100">
                  {service.name}
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {service.description}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-slate-800 dark:text-slate-100">
                  ${service.basePrice}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {service.duration} hours
                </p>
              </div>
            </div>
            {selectedService.id === service.id && (
              <div className="flex items-center justify-end mt-2">
                <Check className="w-4 h-4 text-teal-500 mr-1" />
                <span className="text-xs text-teal-500 font-medium">
                  Selected
                </span>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );

  const renderCleanerView = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div>
        </div>
      );
    }

    if (availableBookings.length === 0) {
      return (
        <div className="text-center py-8 px-4">
          <CalendarIcon className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-2">
            No Available Jobs
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            There are no pending cleaning requests at the moment. Check back
            later for new opportunities.
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-4 px-4 py-2">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-2">
            Available Cleaning Jobs
          </h3>
          <p className="text-slate-600 dark:text-slate-400 text-sm">
            Accept cleaning requests from customers in your area
          </p>
        </div>

        {availableBookings.map((booking) => (
          <div
            key={booking.id}
            className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-700"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-linear-to-br from-teal-100 to-emerald-100 dark:from-teal-900 dark:to-emerald-900 flex items-center justify-center">
                    <CalendarIcon className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                      {formatDate(new Date(booking.booking_date))} at{" "}
                      {formatTime(booking.booking_time)}
                    </p>
                    <p className="text-slate-600 dark:text-slate-400 text-sm">
                      {booking.duration_hours} hour service • $
                      {booking.total_price}
                    </p>
                    {booking.service_type && (
                      <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
                        {services.find((s) => s.id === booking.service_type)
                          ?.name || booking.service_type}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span className="truncate">{booking.address}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    <span>
                      Customer: {booking.customer?.full_name || "Customer"}
                    </span>
                  </div>
                </div>

                {booking.special_instructions && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/50 rounded-lg p-2 mt-2">
                    {booking.special_instructions}
                  </p>
                )}
              </div>

              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getBookingStatusColor(
                  booking.status
                )}`}
              >
                Available
              </span>
            </div>

            <div className="flex gap-2 mt-3">
              <button
                onClick={() => handleAcceptBooking(booking.id)}
                className="flex-1 bg-teal-500 text-white font-semibold py-2 px-4 rounded-xl hover:bg-teal-600 transition-colors"
              >
                Accept Job
              </button>
              <button
                onClick={() => handleViewBookingDetails(booking)}
                className="flex-1 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold py-2 px-4 rounded-xl hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
              >
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderScheduleView = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div>
        </div>
      );
    }

    if (userBookings.length === 0) {
      return (
        <div className="text-center py-8">
          <CalendarIcon className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-2">
            {user && isCleaner(user) ? "No Accepted Jobs" : "No Bookings Yet"}
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            {user && isCleaner(user)
              ? "You haven't accepted any cleaning jobs yet. Check available jobs to get started!"
              : "Book your first cleaning service to get started!"}
          </p>
          {user && isCleaner(user) ? (
            <button
              onClick={() => setSelectedView("book")}
              className="bg-teal-500 text-white px-6 py-2 rounded-lg hover:bg-teal-600 transition-colors"
            >
              View Available Jobs
            </button>
          ) : (
            <button
              onClick={() => setSelectedView("book")}
              className="bg-teal-500 text-white px-6 py-2 rounded-lg hover:bg-teal-600 transition-colors"
            >
              Book a Service
            </button>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-4 px-4 py-2">
        {/* Header for cleaner's schedule view */}
        {user && isCleaner(user) && (
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-2">
              My Cleaning Jobs
            </h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              Your accepted and completed cleaning assignments
            </p>
          </div>
        )}

        {userBookings.map((booking) => (
          <div
            key={booking.id}
            className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-700"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-linear-to-br from-teal-100 to-emerald-100 dark:from-teal-900 dark:to-emerald-900 flex items-center justify-center">
                    <CalendarIcon className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                      {formatDate(new Date(booking.booking_date))} at{" "}
                      {formatTime(booking.booking_time)}
                    </p>
                    <p className="text-slate-600 dark:text-slate-400 text-sm">
                      {booking.duration_hours} hour service • $
                      {booking.total_price}
                    </p>
                    {booking.service_type && (
                      <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
                        {services.find((s) => s.id === booking.service_type)
                          ?.name || booking.service_type}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span className="truncate">{booking.address}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    <span>
                      {user && isCleaner(user)
                        ? `Customer: ${
                            booking.customer?.full_name || "Customer"
                          }`
                        : `Cleaner: ${
                            booking.cleaner?.full_name || "Not assigned yet"
                          }`}
                    </span>
                  </div>
                </div>

                {/* Add action buttons for customers */}
                {user && isCustomer(user) && (
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReschedule(booking.id);
                      }}
                      className="flex items-center gap-2 px-3 py-2 bg-amber-500 text-white text-sm rounded-lg hover:bg-amber-600 transition-colors"
                    >
                      <CalendarIcon className="w-4 h-4" />
                      Reschedule
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCancelBooking(booking.id);
                      }}
                      className="flex items-center gap-2 px-3 py-2 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 transition-colors"
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </button>
                  </div>
                )}

                {/* Clock In/Out buttons for cleaners */}
                {user && isCleaner(user) && booking.status === "confirmed" && (
                  <div className="mt-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClockIn(booking.id);
                      }}
                      className="w-full bg-teal-500 text-white py-2 px-4 rounded-lg hover:bg-teal-600 transition-colors flex items-center justify-center gap-2"
                    >
                      <Clock className="w-4 h-4" />
                      Clock In at Location
                    </button>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 text-center">
                      Location verification required
                    </p>
                  </div>
                )}

                {user &&
                  isCleaner(user) &&
                  booking.status === "in_progress" && (
                    <div className="mt-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleClockOut(booking.id);
                        }}
                        className="w-full bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                      >
                        <Clock className="w-4 h-4" />
                        Clock Out
                      </button>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 text-center">
                        Job in progress
                      </p>
                    </div>
                  )}

                {/* Additional info for cleaners */}
                {user && isCleaner(user) && booking.special_instructions && (
                  <div className="mt-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">
                      Customer Instructions:
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/50 rounded-lg p-2">
                      {booking.special_instructions}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-col items-end gap-2">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getBookingStatusColor(
                    booking.status
                  )}`}
                >
                  {booking.status.charAt(0).toUpperCase() +
                    booking.status.slice(1)}
                </span>

                {/* Dropdown menu for additional actions */}
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMenu(
                        activeMenu === booking.id ? null : booking.id
                      );
                    }}
                    className="p-1 text-slate-500 hover:text-slate-700 transition-colors"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>

                  {activeMenu === booking.id && (
                    <div className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 py-1 z-10">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleViewBookingDetails(booking);
                          setActiveMenu(null);
                        }}
                        className="flex items-center gap-3 w-full text-left px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                      >
                        View Details
                      </button>
                      {user && isCleaner(user) && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReschedule(booking.id);
                            setActiveMenu(null);
                          }}
                          className="flex items-center gap-3 w-full text-left px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                        >
                          Reschedule
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCancelBooking(booking.id);
                          setActiveMenu(null);
                        }}
                        className="flex items-center gap-3 w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      >
                        Cancel Booking
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Show special instructions for customers */}
            {user && isCustomer(user) && booking.special_instructions && (
              <p className="text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/50 rounded-lg p-2">
                {booking.special_instructions}
              </p>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderBookView = () => {
    // If user is cleaner, show available jobs instead of booking form
    if (user && isCleaner(user)) {
      return renderCleanerView();
    }

    if (showServiceSelection) {
      return renderServiceSelection();
    }

    return (
      <>
        {/* Service Selection Card */}
        <div className="p-4">
          <div
            className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
            onClick={() => setShowServiceSelection(true)}
          >
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Select Service Type
                </p>
                <p className="font-bold text-slate-800 dark:text-slate-100">
                  {selectedService.name}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {selectedService.duration} hours • $
                  {selectedService.basePrice}
                </p>
              </div>
              <div className="flex items-center">
                <span className="text-slate-400 text-sm mr-2">Change</span>
                <CalendarIcon className="text-slate-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Shadcn Calendar Picker */}
        <div className="flex flex-col justify-center gap-2  px-2 lg:flex-row">
          <div className="flex flex-col justify-center items-center bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4 text-center">
              Select a Date
            </h3>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => date && setSelectedDate(date)}
              disabled={isDateDisabled}
              className="rounded-md w-[90%]"
            />
            <div className="mt-4 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Selected: {formatDate(selectedDate)}
              </p>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 mb-2">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 px-4 pb-0 pt-4">
              Select a Time
            </h3>

            {/* Time Slot Selector */}
            <div>
              <div className="flex gap-3 px-4 py-3 flex-wrap">
                {timeSlots.map((slot) => (
                  <button
                    key={slot.time}
                    onClick={() => slot.available && setSelectedTime(slot.time)}
                    disabled={!slot.available}
                    className={`flex h-10 shrink-0 items-center justify-center rounded-xl px-4 text-sm font-medium transition-all ${
                      !slot.available
                        ? "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed"
                        : selectedTime === slot.time
                        ? "bg-teal-100 dark:bg-teal-900/40 text-teal-600 dark:text-teal-400 ring-2 ring-teal-500"
                        : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600"
                    }`}
                  >
                    {formatTime(slot.time)}
                  </button>
                ))}
              </div>
            </div>

            <div className=" mt-2 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700">
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm p-4 w-full max-w-md mx-auto border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex flex-col">
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                      Date & Time
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-100">
                      {formatDate(selectedDate)} at {formatTime(selectedTime)}
                    </span>
                  </div>
                  <div className="flex flex-col text-right">
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                      Service
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-100">
                      {selectedService.name} ({selectedService.duration} hr)
                    </span>
                  </div>
                </div>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-sm text-slate-500 dark:text-slate-400">
                    Total
                  </span>
                  <span className="text-lg font-bold text-slate-800 dark:text-slate-100">
                    ${selectedService.basePrice}
                  </span>
                </div>
                <button
                  onClick={handleConfirmBooking}
                  className="w-full bg-linear-to-r from-teal-500 to-emerald-500 text-white font-semibold py-3 px-4 rounded-xl text-base h-12 flex items-center justify-center hover:from-teal-600 hover:to-emerald-600 transition-all shadow-md"
                >
                  Confirm Booking
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}

        <div className=" mt-2 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm p-4 w-full max-w-md mx-auto border border-slate-200 dark:border-slate-700">
            <div className="flex justify-between items-center mb-4">
              <div className="flex flex-col">
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  Date & Time
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-100">
                  {formatDate(selectedDate)} at {formatTime(selectedTime)}
                </span>
              </div>
              <div className="flex flex-col text-right">
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  Service
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-100">
                  {selectedService.name} ({selectedService.duration} hr)
                </span>
              </div>
            </div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm text-slate-500 dark:text-slate-400">
                Total
              </span>
              <span className="text-lg font-bold text-slate-800 dark:text-slate-100">
                ${selectedService.basePrice}
              </span>
            </div>
            <button
              onClick={handleConfirmBooking}
              className="w-full bg-linear-to-r from-teal-500 to-emerald-500 text-white font-semibold py-3 px-4 rounded-xl text-base h-12 flex items-center justify-center hover:from-teal-600 hover:to-emerald-600 transition-all shadow-md"
            >
              Confirm Booking
            </button>
          </div>
        </div>

        {/* Booking Summary Card & CTA (Sticky Footer) */}
        {/* <div className="mt-auto p-4 sticky bottom-0 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm p-4 w-full max-w-md mx-auto border border-slate-200 dark:border-slate-700">
            <div className="flex justify-between items-center mb-4">
              <div className="flex flex-col">
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  Date & Time
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-100">
                  {formatDate(selectedDate)} at {formatTime(selectedTime)}
                </span>
              </div>
              <div className="flex flex-col text-right">
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  Service
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-100">
                  {selectedService.name} ({selectedService.duration} hr)
                </span>
              </div>
            </div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm text-slate-500 dark:text-slate-400">
                Total
              </span>
              <span className="text-lg font-bold text-slate-800 dark:text-slate-100">
                ${selectedService.basePrice}
              </span>
            </div>
            <button
              onClick={handleConfirmBooking}
              className="w-full bg-linear-to-r from-teal-500 to-emerald-500 text-white font-semibold py-3 px-4 rounded-xl text-base h-12 flex items-center justify-center hover:from-teal-600 hover:to-emerald-600 transition-all shadow-md"
            >
              Confirm Booking
            </button>
          </div>
        </div> */}
      </>
    );
  };

  const getViewTitle = () => {
    if (selectedView === "schedule") {
      return user && isCleaner(user) ? "My Jobs" : "My Schedule";
    }
    if (user && isCleaner(user)) return "Available Jobs";
    return "Book a Cleaning";
  };

  return (
    <>
      <div className="min-h-screen dark:bg-slate-900 overflow-hidden">
        <header className=" bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200 dark:border-slate-700 flex px-4 lg:px-30">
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
                  <UserProfile />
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
        <div className="lg:h-screen lg:px-30 bg-white lg:grid grid-cols-2 py-10 bg-linear-to-r from-cyan-50 to-lime-200">
          <div className="col-span-1 px-1">
            <div className="flex h-12 p-1 flex-1 items-center justify-center rounded-xl bg-teal-500 dark:bg-slate-700">
              <button
                onClick={() => setSelectedView("book")}
                className={`flex h-10 grow items-center justify-center overflow-hidden rounded-lg px-2 text-sm font-medium transition-all ${
                  selectedView === "book"
                    ? "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"
                }`}
              >
                <span className="truncate">
                  {user && isCleaner(user)
                    ? "Available Jobs"
                    : "Book a Service"}
                </span>
              </button>
              <button
                onClick={() => setSelectedView("schedule")}
                className={`flex h-full grow items-center justify-center overflow-hidden rounded-lg px-2 text-sm font-medium transition-all ${
                  selectedView === "schedule"
                    ? "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"
                }`}
              >
                <span className="truncate">My Bookings</span>
              </button>
            </div>
            {user && isCleaner(user) ? (
              <div className="p-4">
                <h3 className="text-lg font-semibold">My Cleaning Jobs</h3>
                <p className="text-sm text-slate-500">
                  Your accepted and completed assignments
                </p>
              </div>
            ) : (
              <div className="p-4">
                <h3 className="text-lg font-semibold">My Bookings</h3>
                <p className="text-sm text-slate-500">
                  Your pending and completed bookings
                </p>
              </div>
            )}
            <div className="h-104 overflow-y-scroll p-4 bg-teal-50 border border-slate-300 rounded-lg">
              {selectedView === "book"
                ? renderBookView()
                : renderScheduleView()}
            </div>
          </div>

          {/* Main Content */}
          <div className="flex relative justify-center items-center px-0">
            <div className=" absolute top-1 left-55 z-7 h-60 w-60 rounded-full bg-teal-200"></div>
            <div className=" absolute top-1 left-2 z-5 h-100 w-100 rounded-full bg-white"></div>
            <div className=" absolute bottom-[-12] left-20 z-12 h-40 w-40 lg:h-60 lg:w-60 rounded-full bg-teal-200"></div>
            <div className=" absolute bottom-[-20] right-18 lg:bottom-1 lg:right-18 z-12 h-40 w-40 lg:h-60 lg:w-60 rounded-full bg-linear-to-r from-lime-200 to-cyan-50"></div>

            <Image
              src={fullCleaner}
              height={1200}
              width={1200}
              alt="cleaner"
              className="z-10 lg:h-130 lg:w-200 h-90 w-100"
            />
          </div>
        </div>
        <footer className="px-4 py-2">
          <div className="flex justify-between gap-2 rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm border border-slate-200 dark:border-slate-700">
            <Link
              href={"/terms-conditions"}
              className="text-teal-600 hover:text-teal-900 hover:underline"
            >
              Terms
            </Link>
            <Link
              href={"/privacy"}
              className="text-teal-600  hover:text-teal-900 hover:underline"
            >
              Privacy
            </Link>

            <p className="text-teal-600">© Homeaglow 2015 - 2025</p>
          </div>
        </footer>
      </div>
    </>
  );
};

export default BookingPage;
