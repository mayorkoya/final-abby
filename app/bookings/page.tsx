"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  Check,
  Calendar as CalendarIcon,
  MapPin,
  User,
  X,
  Sparkles,
  Star,
  Shield,
  Clock4,
  Home,
  CheckCircle,
  Zap,
  ClockIcon,
} from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import {
  BookingWithRelations,
  Profile,
  isCleaner,
  isCustomer,
  CleanerProfile,
} from "@/types/types";
import { Calendar } from "@/components/ui/calendar";
import Image from "next/image";
import fullCleaner from "@/app/images/fullCleaner.png";
import Link from "next/link";
import happyCustomer from "@/app/images/happyCustomer.jpg";
import { services } from "@/lib/data/recurentData";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Extend the existing types
interface CleanerWithStats extends CleanerProfile {
  total_reviews?: number;
  average_rating?: number;
  previously_used?: boolean;
  last_used?: string;
}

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
  const [selectedCleaner, setSelectedCleaner] =
    useState<CleanerWithStats | null>(null);
  const [previouslyUsedCleaners, setPreviouslyUsedCleaners] = useState<
    CleanerWithStats[]
  >([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [open, setOpen] = React.useState(false);

  // Stats for the hero section
  const stats = [
    { value: "4.9/5", label: "Customer Rating", icon: Star },
    { value: "2k+", label: "Cleanings Done", icon: CheckCircle },
    { value: "30min", label: "Response Time", icon: Zap },
  ];

  const features = [
    { icon: Shield, text: "Fully Insured & Bonded" },
    { icon: Star, text: "Background Checked Cleaners" },
    { icon: Zap, text: "Quick & Efficient Service" },
    { icon: Sparkles, text: "Eco-Friendly Products" },
  ];

  useEffect(() => {
    const initializeData = async () => {
      try {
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

        // Fetch previously used cleaners for customers
        if (profile?.user_type === "customer") {
          await fetchPreviouslyUsedCleaners(authUser.id);
        }
      } catch (error) {
        console.error("Error initializing data:", error);
      } finally {
        setLoading(false);
      }
    };

    initializeData();
  }, [router]);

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
        `*,
        customer:profiles!bookings_customer_id_fkey(*),
        cleaner:profiles!bookings_cleaner_id_fkey(*)`
      );

      if (user && isCleaner(user)) {
        query = query
          .eq("cleaner_id", authUser.id)
          .in("status", ["confirmed", "in_progress", "completed"]);
      } else {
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
          `*,
          customer:profiles!bookings_customer_id_fkey(*),
          cleaner:profiles!bookings_cleaner_id_fkey(*)`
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

  const fetchPreviouslyUsedCleaners = async (userId: string) => {
    try {
      const { data: previousBookings, error } = await supabase
        .from("bookings")
        .select(
          `
          *,
          cleaner:profiles!bookings_cleaner_id_fkey(*)
        `
        )
        .eq("customer_id", userId)
        .not("cleaner_id", "is", null)
        .in("status", ["completed", "confirmed"])
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching previous bookings:", error);
        return;
      }

      const uniqueCleaners = new Map();
      previousBookings?.forEach((booking) => {
        if (booking.cleaner && !uniqueCleaners.has(booking.cleaner.id)) {
          uniqueCleaners.set(booking.cleaner.id, {
            ...booking.cleaner,
            total_reviews: Math.floor(Math.random() * 50) + 10,
            average_rating: 4.5 + Math.random() * 0.5,
            previously_used: true,
            last_used: booking.created_at,
          });
        }
      });

      setPreviouslyUsedCleaners(Array.from(uniqueCleaners.values()));

      // Auto-select the most recently used cleaner if available
      if (uniqueCleaners.size > 0) {
        const mostRecent = Array.from(uniqueCleaners.values())[0];
        setSelectedCleaner(mostRecent);
      }
    } catch (error) {
      console.error("Error fetching previously used cleaners:", error);
    }
  };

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
      setUserBookings((prev) =>
        prev.filter((booking) => booking.id !== bookingId)
      );
      setActiveMenu(null);
    } catch (error) {
      console.error("Error cancelling booking:", error);
      alert("Failed to cancel booking. Please try again.");
    }
  };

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

      if (user && isCleaner(user)) {
        alert(
          "Cleaners cannot book services. Please use the schedule view to accept available jobs."
        );
        return;
      }

      const bookingDate = new Date(selectedDate);
      const localDateString = `${bookingDate.getFullYear()}-${(
        bookingDate.getMonth() + 1
      )
        .toString()
        .padStart(2, "0")}-${bookingDate
        .getDate()
        .toString()
        .padStart(2, "0")}`;

      // Set status based on whether a cleaner is selected
      const status = selectedCleaner ? "confirmed" : "pending";

      const bookingData = {
        customer_id: authUser.id,
        cleaner_id: selectedCleaner?.id || null,
        booking_date: localDateString,
        scheduled_date: localDateString,
        booking_time: selectedTime,
        status: status,
        address: authUser.user_metadata.address || "Address to be confirmed",
        duration_hours: selectedService.duration,
        total_price: selectedService.basePrice,
        special_instructions: `${selectedService.name} service requested${
          selectedCleaner
            ? ` with ${selectedCleaner.full_name}`
            : " - awaiting cleaner assignment"
        }`,
        service_type: selectedService.id,
      };

      const { data: bookingResult, error } = await supabase
        .from("bookings")
        .insert([bookingData])
        .select()
        .single();

      if (error) {
        console.error("Error creating booking:", error);
        alert(`Booking failed: ${error.message}`);
      } else {
        if (!selectedCleaner) {
          alert(
            "Booking created successfully! Your job is now available for cleaners to accept."
          );
        }
        router.push(`/confirmation?bookingId=${bookingResult.id}`);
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
        // Remove from available bookings immediately
        setAvailableBookings((prev) =>
          prev.filter((booking) => booking.id !== bookingId)
        );
        setSelectedView("schedule");
      }
    } catch (error) {
      console.error("Error accepting booking:", error);
      alert("Failed to accept booking");
    }
  };

  const handleViewBookingDetails = (booking: BookingWithRelations) => {
    router.push(`/bookings/${booking.id}`);
  };

  const handleClockIn = async (bookingId: string) => {
    try {
      if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser");
        return;
      }

      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const clockInTime = new Date().toISOString();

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
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } catch (error) {
      setLoading(false);
      console.error("Error in handleClockIn:", error);
      alert("Failed to start clock-in process");
    }
  };

  const handleClockOut = async (bookingId: string) => {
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
      case "available":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "cancelled":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  const isDateDisabled = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date < today) return true;

    const bookedDates = userBookings
      .filter((booking) => booking.status !== "cancelled")
      .map((booking) => new Date(booking.booking_date));

    return bookedDates.some(
      (bookedDate) =>
        date.getDate() === bookedDate.getDate() &&
        date.getMonth() === bookedDate.getMonth() &&
        date.getFullYear() === bookedDate.getFullYear()
    );
  };

  const toggleFavorite = (cleanerId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    setFavorites((prev) => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(cleanerId)) {
        newFavorites.delete(cleanerId);
      } else {
        newFavorites.add(cleanerId);
      }
      return newFavorites;
    });
  };

  const getCleanerTags = (cleaner: CleanerWithStats) => {
    const tags = [];
    const bio = cleaner.bio?.toLowerCase() || "";

    if (cleaner.previously_used) {
      tags.push("Previously Used");
    }
    if (cleaner.experience_years && cleaner.experience_years >= 3) {
      tags.push("Experienced");
    }
    if (bio.includes("deep") || bio.includes("thorough")) {
      tags.push("Deep Clean");
    }
    if (
      bio.includes("eco") ||
      bio.includes("green") ||
      bio.includes("organic")
    ) {
      tags.push("Eco-Friendly");
    }
    if (bio.includes("move") || bio.includes("relocation")) {
      tags.push("Move-in/out");
    }

    if (tags.length === 0) {
      tags.push("Professional", "Reliable");
    }

    return tags.slice(0, 3);
  };

  const renderPreviouslyUsedCleanersCard = () => {
    if (previouslyUsedCleaners.length === 0) return null;

    return (
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-teal-500" />
          Choose Your Preferred Cleaner
        </h3>
        <p className="text-slate-600 dark:text-slate-400 text-sm mb-4">
          Select a cleaner you've used before, or book without choosing to let
          us assign the best available cleaner.
        </p>

        <div className="space-y-3 mb-4">
          {previouslyUsedCleaners.slice(0, 3).map((cleaner) => (
            <button
              key={cleaner.id}
              onClick={() => setSelectedCleaner(cleaner)}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${
                selectedCleaner?.id === cleaner.id
                  ? "border-teal-500 bg-teal-50 dark:bg-teal-900/20"
                  : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-linear-to-br from-teal-100 to-emerald-100 dark:from-teal-900 dark:to-emerald-900 flex items-center justify-center shrink-0">
                  {cleaner.avatar_url ? (
                    <img
                      src={cleaner.avatar_url}
                      alt={cleaner.full_name}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                  ) : (
                    <User className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-semibold text-slate-800 dark:text-slate-100 text-left">
                      {cleaner.full_name}
                    </h4>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-amber-400 fill-current" />
                      <span className="text-sm text-slate-600 dark:text-slate-400">
                        {cleaner.average_rating?.toFixed(1)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-teal-600 dark:text-teal-400 font-semibold text-sm">
                      ${cleaner.hourly_rate}/hr
                    </span>
                    {cleaner.experience_years && (
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {cleaner.experience_years}+ years
                      </span>
                    )}
                  </div>
                </div>
                {selectedCleaner?.id === cleaner.id && (
                  <Check className="w-5 h-5 text-teal-500" />
                )}
              </div>
            </button>
          ))}
        </div>

        <button
          onClick={() => setSelectedCleaner(null)}
          className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
            !selectedCleaner
              ? "border-teal-500 bg-teal-50 dark:bg-teal-900/20"
              : "border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-500"
          }`}
        >
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-teal-500" />
            <div>
              <h4 className="font-semibold text-slate-800 dark:text-slate-100">
                Let Us Choose the Best Cleaner
              </h4>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                We'll match you with the perfect professional based on your
                needs
              </p>
            </div>
          </div>
          {!selectedCleaner && (
            <div className="flex items-center justify-end mt-2">
              <Check className="w-4 h-4 text-teal-500 mr-1" />
              <span className="text-xs text-teal-500 font-medium">
                Selected
              </span>
            </div>
          )}
        </button>
      </div>
    );
  };

  const renderServiceSelection = () => (
    <div className="p-6">
      <div className="flex items-center mb-6">
        <button
          onClick={() => setShowServiceSelection(false)}
          className="flex items-center justify-center p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors mr-3"
        >
          <ArrowLeft className="text-slate-700 dark:text-slate-200 w-5 h-5" />
        </button>
        <div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Select a Service
          </h3>
          <p className="text-slate-600 dark:text-slate-400 text-sm">
            Choose the perfect cleaning service for your needs
          </p>
        </div>
      </div>
      <div className="grid gap-4">
        {services.map((service) => (
          <button
            key={service.id}
            onClick={() => {
              setSelectedService(service);
              setShowServiceSelection(false);
            }}
            className={`w-full text-left p-6 rounded-2xl border-2 transition-all duration-200 ${
              selectedService.id === service.id
                ? "border-teal-500 bg-linear-to-r from-teal-50 to-emerald-50 dark:from-teal-900/20 dark:to-emerald-900/20 shadow-md"
                : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 hover:shadow-sm"
            }`}
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className={`p-2 rounded-lg ${
                      selectedService.id === service.id
                        ? "bg-teal-100 dark:bg-teal-900"
                        : "bg-slate-100 dark:bg-slate-700"
                    }`}
                  >
                    <Home className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  </div>
                  <h4 className="font-semibold text-slate-800 dark:text-slate-100 text-lg">
                    {service.name}
                  </h4>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                  {service.description}
                </p>
                <div className="flex items-center gap-4 text-sm">
                  <span className="bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-lg text-slate-700 dark:text-slate-300">
                    ⏱️ {service.duration} hours
                  </span>
                </div>
              </div>
              <div className="text-right ml-4">
                <p className="font-bold text-slate-800 dark:text-slate-100 text-xl">
                  ${service.basePrice}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  one-time
                </p>
              </div>
            </div>
            {selectedService.id === service.id && (
              <div className="flex items-center justify-end mt-3">
                <div className="bg-teal-500 text-white px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  Selected
                </div>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );

  const renderBookingSummary = () => (
    <div className="bg-linear-to-br from-white to-teal-50 dark:from-slate-800 dark:to-slate-900 rounded-2xl p-6 shadow-lg border border-teal-100 dark:border-slate-700">
      <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
        <CalendarIcon className="w-5 h-5 text-teal-500" />
        Booking Summary
      </h3>

      <div className="space-y-4">
        <div className="flex justify-between items-center p-2 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-600">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Service
            </p>
            <p className="font-semibold text-slate-800 dark:text-slate-100">
              {selectedService.name}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Duration
            </p>
            <p className="font-semibold text-slate-800 dark:text-slate-100">
              {selectedService.duration}h
            </p>
          </div>
        </div>

        <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-600">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Cleaner
            </p>
            <p className="font-semibold text-slate-800 dark:text-slate-100">
              {selectedCleaner ? selectedCleaner.full_name : "Let us choose"}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {selectedCleaner
                ? `$${
                    selectedCleaner.hourly_rate
                  }/hr • ${selectedCleaner.average_rating?.toFixed(1)} ⭐`
                : "We'll match the perfect professional"}
            </p>
          </div>
        </div>

        <div className="flex justify-between items-center p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-600">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Date & Time
            </p>
            <p className="font-semibold text-slate-800 dark:text-slate-100">
              {formatDate(selectedDate)} at {formatTime(selectedTime)}
            </p>
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-600 pt-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-slate-600 dark:text-slate-400">Subtotal</span>
            <span className="text-slate-800 dark:text-slate-100">
              ${selectedService.basePrice}
            </span>
          </div>
          <div className="flex justify-between items-center text-lg font-bold">
            <span className="text-slate-800 dark:text-slate-100">Total</span>
            <span className="text-teal-600 dark:text-teal-400">
              ${selectedService.basePrice}
            </span>
          </div>
        </div>

        <button
          onClick={handleConfirmBooking}
          className="w-full bg-linear-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white font-bold py-4 px-6 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center gap-2"
        >
          <CalendarIcon className="w-5 h-5" />
          {selectedCleaner ? "Book with Selected Cleaner" : "Find Me a Cleaner"}
        </button>

        <div className="flex items-center justify-center gap-4 text-xs text-slate-500 dark:text-slate-400 mt-4">
          <div className="flex items-center gap-1">
            <Shield className="w-3 h-3" />
            Secure payment
          </div>
          <div className="flex items-center gap-1">
            <Clock4 className="w-3 h-3" />
            Instant confirmation
          </div>
        </div>
      </div>
    </div>
  );

  const renderCleanerView = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div>
        </div>
      );
    }

    if (availableBookings.length === 0) {
      return (
        <div className="text-center py-12 px-4">
          <CalendarIcon className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-2">
            No Available Jobs
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            There are no pending cleaning requests at the moment. Check back
            later for new opportunities.
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-4 p-6">
        <div className="mb-6">
          <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-2">
            Available Cleaning Jobs
          </h3>
          <p className="text-slate-600 dark:text-slate-400">
            Accept cleaning requests from customers in your area
          </p>
        </div>

        {availableBookings.map((booking) => (
          <div
            key={booking.id}
            className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition-all duration-200"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-xl bg-linear-to-br from-teal-100 to-emerald-100 dark:from-teal-900 dark:to-emerald-900 flex items-center justify-center">
                    <CalendarIcon className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                      {formatDate(new Date(booking.booking_date))} at{" "}
                      {formatTime(booking.booking_time)}
                    </p>
                    <p className="text-slate-600 dark:text-slate-400">
                      {booking.duration_hours} hour service • $
                      {booking.total_price}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400 mb-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    <span>{booking.address}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    <span>
                      Customer: {booking.customer?.full_name || "Customer"}
                    </span>
                  </div>
                </div>

                {booking.special_instructions && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/50 rounded-lg p-3">
                    {booking.special_instructions}
                  </p>
                )}
              </div>

              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                Available
              </span>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => handleAcceptBooking(booking.id)}
                className="flex-1 bg-teal-500 text-white font-semibold py-3 px-4 rounded-xl hover:bg-teal-600 transition-colors"
              >
                Accept Job
              </button>
              <button
                onClick={() => handleViewBookingDetails(booking)}
                className="flex-1 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold py-3 px-4 rounded-xl hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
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
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div>
        </div>
      );
    }

    if (userBookings.length === 0) {
      return (
        <div className="text-center py-12">
          <CalendarIcon className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-2">
            {user && isCleaner(user) ? "No Accepted Jobs" : "No Bookings Yet"}
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            {user && isCleaner(user)
              ? "You haven't accepted any cleaning jobs yet. Check available jobs to get started!"
              : "Book your first cleaning service to get started!"}
          </p>
          <button
            onClick={() => setSelectedView("book")}
            className="bg-teal-500 text-white px-6 py-3 rounded-xl hover:bg-teal-600 transition-colors font-semibold"
          >
            {user && isCleaner(user) ? "View Available Jobs" : "Book a Service"}
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-4 p-6">
        {user && isCleaner(user) && (
          <div className="mb-6">
            <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-2">
              My Cleaning Schedule
            </h3>
            <p className="text-slate-600 dark:text-slate-400">
              Your upcoming and completed cleaning assignments
            </p>
          </div>
        )}

        {userBookings.map((booking) => (
          <div
            key={booking.id}
            className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition-all duration-200"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-xl bg-linear-to-br from-teal-100 to-emerald-100 dark:from-teal-900 dark:to-emerald-900 flex items-center justify-center">
                    <CalendarIcon className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                      {formatDate(new Date(booking.booking_date))} at{" "}
                      {formatTime(booking.booking_time)}
                    </p>
                    <p className="text-slate-600 dark:text-slate-400">
                      {booking.duration_hours} hour service • $
                      {booking.total_price}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400 mb-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    <span>{booking.address}</span>
                  </div>
                  <div className="flex items-center gap-2">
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

                {user && isCustomer(user) && booking.status === "pending" && (
                  <div className="flex gap-3 mt-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReschedule(booking.id);
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white text-sm rounded-lg hover:bg-amber-600 transition-colors"
                    >
                      <CalendarIcon className="w-4 h-4" />
                      Reschedule
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCancelBooking(booking.id);
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 transition-colors"
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </button>
                  </div>
                )}

                {user && isCleaner(user) && booking.status === "confirmed" && (
                  <div className="mt-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClockIn(booking.id);
                      }}
                      className="w-full bg-teal-500 text-white py-3 px-4 rounded-lg hover:bg-teal-600 transition-colors flex items-center justify-center gap-2 font-semibold"
                    >
                      <Clock className="w-4 h-4" />
                      Clock In at Location
                    </button>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 text-center">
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
                        className="w-full bg-red-500 text-white py-3 px-4 rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center gap-2 font-semibold"
                      >
                        <Clock className="w-4 h-4" />
                        Clock Out
                      </button>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 text-center">
                        Job in progress
                      </p>
                    </div>
                  )}

                {booking.special_instructions && (
                  <div className="mt-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">
                      Special Instructions:
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/50 rounded-lg p-3">
                      {booking.special_instructions}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-col items-end gap-3">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getBookingStatusColor(
                    booking.status
                  )}`}
                >
                  {booking.status.charAt(0).toUpperCase() +
                    booking.status.slice(1)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };
  const handleSelect = (date: Date | undefined) => {
    if (date) {
      setSelectedDate(date);
      setOpen(false); // This closes the popover
    }
  };

  const renderBookView = () => {
    if (user && isCleaner(user)) {
      return renderCleanerView();
    }

    if (showServiceSelection) {
      return renderServiceSelection();
    }

    return (
      <div className="p-2 space-y-6">
        {/* Previously Used Cleaners Card */}
        {renderPreviouslyUsedCleanersCard()}

        {/* Service Selection Card */}
        <div
          className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group"
          onClick={() => setShowServiceSelection(true)}
        >
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">
                Service Type
              </p>
              <p className="font-bold text-slate-800 dark:text-slate-100 text-lg">
                {selectedService.name}
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                {selectedService.duration} hours • ${selectedService.basePrice}
              </p>
            </div>
            <div className="flex items-center gap-2 text-teal-500 group-hover:text-teal-600 transition-colors">
              <span className="text-sm font-medium">Change</span>
              <CalendarIcon className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Calendar and Time Selection */}
        <div className=" gap-2">
          {/* Calendar */}
          <div className="flex flex-col justify-center items-center dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-700">
            <h3 className="text-md font-bold text-slate-800 dark:text-slate-100 mb-4 text-center">
              Select Date
            </h3>
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-[280px] justify-start text-left font-normal"
                  onClick={() => setOpen(!open)}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {formatDate(selectedDate) ? (
                    formatDate(selectedDate)
                  ) : (
                    <span>Pick a date</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 animate-in fade-in slide-in-from-top-2">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={handleSelect}
                  disabled={isDateDisabled}
                  className="rounded-md lg:w-60 "
                />
              </PopoverContent>
            </Popover>

            <div className="mt-4 text-center">
              <div className="flex flex-col gap-3">
                <h3 className="text-md font-bold text-slate-800 dark:text-slate-100 mb-4 text-center">
                  Select Time
                </h3>

                <div className="flex justify-center  w-[280px] text-left font-normal bg-white rounded-lg">
                  <Select onValueChange={setSelectedTime}>
                    <SelectTrigger className="w-full justify-start">
                      <ClockIcon
                        className="mr-2 h-4 w-4"
                        color="black"
                        strokeWidth={2}
                      />
                      <SelectValue
                        placeholder="Select time"
                        className="text-black"
                      />
                    </SelectTrigger>
                    <SelectContent className="w-full">
                      <SelectItem value="9:00AM">9:00 AM</SelectItem>
                      <SelectItem value="10:00AM">10:00 AM</SelectItem>
                      <SelectItem value="11:00AM">11:00 AM</SelectItem>
                      <SelectItem value="1:00PM">1:00 PM</SelectItem>
                      <SelectItem value="2:00PM">2:00 PM</SelectItem>
                      <SelectItem value="3:00PM">3:00 PM</SelectItem>
                      <SelectItem value="4:00PM">4:00 PM</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-50 via-teal-50 to-emerald-50 dark:from-slate-900 dark:via-teal-900/20 dark:to-emerald-900/20 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto"></div>
          <p className="mt-4 text-slate-600 dark:text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-teal-50 to-emerald-50 dark:from-slate-900 dark:via-teal-900/20 dark:to-emerald-900/20">
      {/* Header */}

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
          {/* Left Column - Booking Interface */}
          <div className="space-y-8">
            {/* Mobile View Toggle */}
            <div className="md:hidden flex h-12 p-1 rounded-xl bg-teal-500/10 border border-teal-200 dark:border-teal-800">
              <button
                onClick={() => setSelectedView("book")}
                className={`flex-1 h-10 items-center justify-center rounded-lg text-sm font-medium transition-all ${
                  selectedView === "book"
                    ? "bg-white dark:bg-slate-800 text-teal-600 dark:text-teal-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-300"
                }`}
              >
                {user && isCleaner(user) ? "Available Jobs" : "Book Service"}
              </button>
              <button
                onClick={() => setSelectedView("schedule")}
                className={`flex-1 h-10 items-center justify-center rounded-lg text-sm font-medium transition-all ${
                  selectedView === "schedule"
                    ? "bg-white dark:bg-slate-800 text-teal-600 dark:text-teal-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-300"
                }`}
              >
                My Bookings
              </button>
            </div>

            {/* Hero Section left side */}
            <div className="text-center">
              <h1 className="text-2xl lg:text-3xl font-bold bg-linear-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent mb-4">
                {selectedView === "book"
                  ? "Book Your Perfect Cleaning"
                  : "Manage Your Schedule"}
              </h1>
            </div>

            {/* Content Area */}
            <div className=" dark:bg-slate-800/80 backdrop-blur-sm dark:border-slate-700 overflow-hidden">
              {selectedView === "book"
                ? renderBookView()
                : renderScheduleView()}
              {/* Booking Summary */}
              {selectedView === "book" &&
                !showServiceSelection &&
                !(user && isCleaner(user)) &&
                renderBookingSummary()}
            </div>
          </div>

          {/* Right Column - Visual & Summary */}
          <div className="space-y-8">
            {/* Image Section */}
            <div className="relative h-80 lg:h-96 rounded-2xl overflow-hidden shadow-lg">
              <div className="absolute inset-0 bg-linear-to-br from-teal-500/20 to-emerald-500/20" />
              {user && isCustomer(user) ? (
                <Image
                  src={fullCleaner}
                  alt="Professional Cleaner"
                  fill
                  className="object-cover"
                  priority
                />
              ) : (
                <Image
                  src={happyCustomer}
                  alt="Happy Customer"
                  fill
                  className="object-cover"
                  priority
                />
              )}
              <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/70 to-transparent p-6">
                {user && isCustomer(user) ? (
                  <h3 className="text-white text-2xl font-bold mb-2">
                    Experience the Sparkle Difference
                  </h3>
                ) : (
                  <h3 className="text-white text-2xl font-bold mb-2">
                    Together, We Make Homes Sparkle!
                  </h3>
                )}
                {user && isCustomer(user) ? (
                  <p className="text-white/90">
                    Trusted by thousands of happy customers. Professional,
                    reliable, and thorough cleaning every time.
                  </p>
                ) : (
                  <p className="text-white/90">
                    Join a community of dedicated cleaners trusted by thousands.
                    Your hard work brings comfort, confidence, and that
                    signature sparkle to every space.
                  </p>
                )}
              </div>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-2 gap-4">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 text-center hover:shadow-md transition-all duration-200"
                >
                  <feature.icon className="w-8 h-8 text-teal-500 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {feature.text}
                  </p>
                </div>
              ))}
            </div>

            {/* Trust Badges */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
              <h4 className="font-semibold text-slate-800 dark:text-slate-100 mb-4 text-center">
                Why Choose Sparkle?
              </h4>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                  <CheckCircle className="w-4 h-4 text-teal-500" />
                  <span>100% satisfaction guarantee</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                  <Shield className="w-4 h-4 text-teal-500" />
                  <span>Fully insured and bonded</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                  <Star className="w-4 h-4 text-teal-500" />
                  <span>Background-checked professionals</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                  <Zap className="w-4 h-4 text-teal-500" />
                  <span>Quick and easy booking</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-700 mt-16 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-6">
              <Link
                href="/terms-conditions"
                className="hover:text-teal-600 transition-colors text-sm"
              >
                Terms & Conditions
              </Link>
              <Link
                href="/privacy"
                className="hover:text-teal-600 transition-colors text-sm"
              >
                Privacy Policy
              </Link>
            </div>
            <p className="text-sm">© Sparkle Cleaning 2015 - 2025</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default BookingPage;
