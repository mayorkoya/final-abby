"use client";
import React, { useState, useEffect, Suspense } from "react";
import {
  Search,
  Calendar,
  User,
  MapPin,
  Heart,
  Menu,
  Star,
  Filter,
  Sparkles,
  Clock,
  CheckCircle,
  DollarSign,
  Sparkle,
  Shield,
  Zap,
  ThumbsUp,
  Award,
} from "lucide-react";

import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import {
  Profile,
  CleanerProfile,
  isCleaner,
  isCustomer,
  BookingWithRelations,
} from "@/types/types";
import Image from "next/image";
import professionalCleaner from "@/app/images/kitchen.png";
import happyCustomer from "@/app/images/happyCustomer.jpg";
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

// Type for cleaner data with joins
type CleanerWithJoins = CleanerProfile & {
  total_reviews?: number;
  average_rating?: number;
};

function CleanerView() {
  const [activeTab, setActiveTab] = useState("all");
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [cleaners, setCleaners] = useState<CleanerWithJoins[]>([]);
  const [availableJobs, setAvailableJobs] = useState<BookingWithRelations[]>(
    []
  );
  const [filteredCleaners, setFilteredCleaners] = useState<CleanerWithJoins[]>(
    []
  );
  const [filteredJobs, setFilteredJobs] = useState<BookingWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [selectedCleaner, setSelectedCleaner] =
    useState<CleanerWithJoins | null>(null);
  const [selectedJob, setSelectedJob] = useState<BookingWithRelations | null>(
    null
  );

  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId");

  // Stats for the hero section
  const stats = [
    { value: "4.9/5", label: "Average Rating", icon: Star },
    { value: "2k+", label: "Jobs Completed", icon: CheckCircle },
    { value: "98%", label: "Satisfaction Rate", icon: ThumbsUp },
  ];

  const features = [
    { icon: Shield, text: "Background Checked", color: "text-blue-500" },
    { icon: Award, text: "Professional Training", color: "text-amber-500" },
    { icon: Zap, text: "Quick Response", color: "text-green-500" },
    { icon: Sparkles, text: "Quality Guaranteed", color: "text-purple-500" },
  ];

  useEffect(() => {
    fetchUserAndData();
  }, []);

  useEffect(() => {
    if (currentUser) {
      if (isCustomer(currentUser)) {
        filterCleaners();
      } else if (isCleaner(currentUser)) {
        filterJobs();
      }
    }
  }, [cleaners, availableJobs, searchTerm, activeTab, currentUser]);

  const fetchUserAndData = async () => {
    try {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) {
        router.push("/auth/login");
        return;
      }

      // Fetch current user profile
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authUser.id)
        .single();

      setCurrentUser(profile);

      if (profile?.user_type === "customer") {
        await fetchCleaners();
      } else if (profile?.user_type === "cleaner") {
        await fetchAvailableJobs();
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCleaners = async () => {
    try {
      // Fetch cleaners with their profile data
      const { data: cleanersData, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_type", "cleaner")
        .order("full_name");

      if (error) {
        console.error("Error fetching cleaners:", error);
      } else {
        // Type assertion and add calculated fields
        const cleanersWithStats = (cleanersData || []).map((cleaner) => ({
          ...cleaner,
          total_reviews: Math.floor(Math.random() * 50) + 10,
          average_rating: 4.5 + Math.random() * 0.5,
        })) as CleanerWithJoins[];

        setCleaners(cleanersWithStats);
        if (cleanersWithStats.length > 0) {
          setSelectedCleaner(cleanersWithStats[0]);
        }
      }
    } catch (error) {
      console.error("Error fetching cleaners:", error);
    }
  };

  const fetchAvailableJobs = async () => {
    try {
      // Fetch available jobs (bookings without assigned cleaners)
      const { data: jobsData, error } = await supabase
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

      if (error) {
        console.error("Error fetching available jobs:", error);
      } else {
        const jobs = (jobsData as BookingWithRelations[]) || [];
        setAvailableJobs(jobs);
        if (jobs.length > 0) {
          setSelectedJob(jobs[0]);
        }
      }
    } catch (error) {
      console.error("Error fetching available jobs:", error);
    }
  };

  const filterCleaners = () => {
    let filtered = cleaners;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (cleaner) =>
          cleaner.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          cleaner.bio?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          cleaner.address?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Tab filter
    if (activeTab !== "all") {
      filtered = filtered.filter((cleaner) => {
        const bio = cleaner.bio?.toLowerCase() || "";
        switch (activeTab) {
          case "deep-clean":
            return bio.includes("deep") || bio.includes("thorough");
          case "eco-friendly":
            return (
              bio.includes("eco") ||
              bio.includes("green") ||
              bio.includes("organic")
            );
          case "move-in-out":
            return bio.includes("move") || bio.includes("relocation");
          default:
            return true;
        }
      });
    }

    setFilteredCleaners(filtered);
    if (filtered.length > 0 && !filtered.includes(selectedCleaner!)) {
      setSelectedCleaner(filtered[0]);
    }
  };

  const filterJobs = () => {
    let filtered = availableJobs;

    // Search filter for jobs
    if (searchTerm) {
      filtered = filtered.filter(
        (job) =>
          job.customer?.full_name
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          job.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.service_type?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Tab filter for jobs
    if (activeTab !== "all") {
      filtered = filtered.filter((job) => {
        switch (activeTab) {
          case "deep-clean":
            return job.service_type === "deep";
          case "eco-friendly":
            return job.service_type === "eco";
          case "move-in-out":
            return job.service_type === "move";
          default:
            return true;
        }
      });
    }

    setFilteredJobs(filtered);
    if (filtered.length > 0 && !filtered.includes(selectedJob!)) {
      setSelectedJob(filtered[0]);
    }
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

  const handleCleanerClick = (cleaner: CleanerWithJoins) => {
    setSelectedCleaner(cleaner);
  };

  const handleJobClick = (job: BookingWithRelations) => {
    setSelectedJob(job);
  };

  const handleBookCleaner = (cleanerId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    router.push(`/bookings/new?cleaner=${cleanerId}`);
  };

  const handleAcceptJob = async (jobId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    try {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) return;

      // Update job with cleaner_id and change status to confirmed
      const { error } = await supabase
        .from("bookings")
        .update({
          cleaner_id: authUser.id,
          status: "confirmed",
          updated_at: new Date().toISOString(),
        })
        .eq("id", jobId);

      if (error) {
        console.error("Error accepting job:", error);
        alert("Failed to accept job");
      } else {
        alert("Job accepted successfully!");
        // Refresh available jobs
        await fetchAvailableJobs();
      }
    } catch (error) {
      console.error("Error accepting job:", error);
      alert("Failed to accept job");
    }
  };

  const handleViewDetails = (cleanerId: string) => {
    router.push(`/cleaner/${cleanerId}`);
  };

  const getCleanerTags = (cleaner: CleanerWithJoins) => {
    const tags = [];
    const bio = cleaner.bio?.toLowerCase() || "";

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
    if (bio.includes("apartment") || bio.includes("condo")) {
      tags.push("Apartment");
    }
    if (bio.includes("office") || bio.includes("commercial")) {
      tags.push("Office");
    }
    if (bio.includes("pet") || bio.includes("animal")) {
      tags.push("Pet-Friendly");
    }

    // Ensure we have at least some tags
    if (tags.length === 0) {
      tags.push("Professional", "Reliable");
    }

    return tags.slice(0, 4); // Limit to 4 tags
  };

  const getJobServiceName = (serviceType: string) => {
    const services: { [key: string]: string } = {
      standard: "Standard Cleaning",
      deep: "Deep Cleaning",
      move: "Move-in/Move-out",
      eco: "Eco-Friendly Cleaning",
      office: "Office Cleaning",
    };
    return services[serviceType] || serviceType || "Cleaning Service";
  };

  const formatBookingDate = (booking: BookingWithRelations) => {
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

  const tabs = [
    { id: "all", label: "All Filters" },
    { id: "deep-clean", label: "Deep Clean" },
    { id: "eco-friendly", label: "Eco-Friendly" },
    { id: "move-in-out", label: "Move-in/out" },
  ];

  const getPageTitle = () => {
    if (!currentUser) return "Find View";
    return isCleaner(currentUser)
      ? "Available Jobs"
      : "Find Your Perfect Cleaner";
  };

  const getSearchPlaceholder = () => {
    if (!currentUser) return "Search...";
    return isCleaner(currentUser)
      ? "Search by customer, location, or service..."
      : "Search by name, specialty, or location...";
  };

  const getResultsText = () => {
    if (!currentUser) return "";

    if (isCleaner(currentUser)) {
      return `${filteredJobs.length} ${
        filteredJobs.length === 1 ? "job" : "jobs"
      } found${
        searchTerm || activeTab !== "all" ? " with current filters" : ""
      }`;
    } else {
      return `${filteredCleaners.length} ${
        filteredCleaners.length === 1 ? "cleaner" : "cleaners"
      } found${
        searchTerm || activeTab !== "all" ? " with current filters" : ""
      }`;
    }
  };

  const renderCleanerDetail = () => {
    if (!selectedCleaner) return null;

    return (
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 rounded-xl border-2 border-slate-200 dark:border-slate-600 bg-linear-to-br from-teal-100 to-emerald-100 dark:from-teal-900 dark:to-emerald-900 flex items-center justify-center">
            {selectedCleaner.avatar_url ? (
              <img
                src={selectedCleaner.avatar_url}
                alt={selectedCleaner.full_name}
                className="w-20 h-20 rounded-xl object-cover"
              />
            ) : (
              <User className="w-8 h-8 text-teal-600 dark:text-teal-400" />
            )}
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
              {selectedCleaner.full_name}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-amber-400 fill-current" />
                <span className="text-slate-700 dark:text-slate-300 font-medium">
                  {selectedCleaner.average_rating?.toFixed(1)}
                </span>
                <span className="text-slate-500 dark:text-slate-400 text-sm">
                  ({selectedCleaner.total_reviews} reviews)
                </span>
              </div>
              <CheckCircle className="w-4 h-4 text-teal-500" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="text-center p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
            <p className="text-2xl font-bold text-teal-600 dark:text-teal-400">
              ${selectedCleaner.hourly_rate}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              per hour
            </p>
          </div>
          <div className="text-center p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
            <p className="text-2xl font-bold text-teal-600 dark:text-teal-400">
              {selectedCleaner.experience_years}+
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              years experience
            </p>
          </div>
        </div>

        {selectedCleaner.bio && (
          <div className="mb-6">
            <h4 className="font-semibold text-slate-800 dark:text-slate-100 mb-2">
              About
            </h4>
            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
              {selectedCleaner.bio}
            </p>
          </div>
        )}

        <div className="mb-6">
          <h4 className="font-semibold text-slate-800 dark:text-slate-100 mb-3">
            Specialties
          </h4>
          <div className="flex flex-wrap gap-2">
            {getCleanerTags(selectedCleaner).map((tag, index) => (
              <span
                key={index}
                className="text-xs font-medium text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 rounded-full px-3 py-1"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <button
          onClick={() =>
            handleBookCleaner(
              selectedCleaner.id,
              new MouseEvent("click") as any
            )
          }
          className="w-full bg-linear-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white font-bold py-3 px-6 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl"
        >
          Book This Cleaner
        </button>
      </div>
    );
  };

  const renderJobDetail = () => {
    if (!selectedJob) return null;

    return (
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 rounded-xl border-2 border-slate-200 dark:border-slate-600 bg-linear-to-br from-teal-100 to-emerald-100 dark:from-teal-900 dark:to-emerald-900 flex items-center justify-center">
            {selectedJob.customer?.avatar_url ? (
              <img
                src={selectedJob.customer.avatar_url}
                alt={selectedJob.customer.full_name}
                className="w-20 h-20 rounded-xl object-cover"
              />
            ) : (
              <User className="w-8 h-8 text-teal-600 dark:text-teal-400" />
            )}
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
              {selectedJob.customer?.full_name || "Customer"}
            </h3>
            <p className="text-teal-600 dark:text-teal-400 font-medium">
              {getJobServiceName(selectedJob.service_type)}
            </p>
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
            <Calendar className="w-5 h-5 text-teal-500" />
            <span className="font-medium">
              {formatBookingDate(selectedJob)}
            </span>
          </div>

          <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
            <Clock className="w-5 h-5 text-teal-500" />
            <span>
              {selectedJob.duration_hours} hour
              {selectedJob.duration_hours !== 1 ? "s" : ""}
            </span>
          </div>

          <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
            <DollarSign className="w-5 h-5 text-teal-500" />
            <span className="font-bold text-slate-800 dark:text-slate-100">
              ${selectedJob.total_price}
            </span>
          </div>

          {selectedJob.address && (
            <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
              <MapPin className="w-5 h-5 text-teal-500" />
              <span>{selectedJob.address}</span>
            </div>
          )}
        </div>

        {selectedJob.special_instructions && (
          <div className="mb-6">
            <h4 className="font-semibold text-slate-800 dark:text-slate-100 mb-2">
              Special Instructions
            </h4>
            <p className="text-slate-600 dark:text-slate-400 text-sm bg-slate-50 dark:bg-slate-700 rounded-lg p-3">
              "{selectedJob.special_instructions}"
            </p>
          </div>
        )}

        <button
          onClick={(e) => handleAcceptJob(selectedJob.id, e)}
          className="w-full bg-linear-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white font-bold py-3 px-6 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl"
        >
          Accept This Job
        </button>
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
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200 dark:border-slate-700 sticky top-0 z-50">
        <div className="container mx-auto px-4 lg:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Sheet>
                <SheetTrigger>
                  <Menu className="text-teal-600 dark:text-teal-400 w-8 h-8 hover:bg-teal-50 dark:hover:bg-teal-900/30 p-1 rounded-lg transition-colors" />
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
              <Link href="/" className="flex items-center gap-3">
                <Image
                  src={Abby}
                  width={50}
                  height={50}
                  alt="Sparkle"
                  className="rounded-xl"
                  loading="eager"
                />
                <h1 className="text-2xl font-bold bg-linear-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
                  Sparkle
                </h1>
                <Sparkles className="w-5 h-5 text-teal-600" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
          {/* Left Column - Search & Results */}
          <div className="space-y-6">
            {/* Hero Section */}
            <div className="text-center lg:text-left">
              <h1 className="text-4xl lg:text-5xl font-bold bg-linear-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent mb-4">
                {getPageTitle()}
              </h1>
              <p className="text-xl text-slate-600 dark:text-slate-400 mb-6">
                {currentUser && isCleaner(currentUser)
                  ? "Find your next cleaning opportunity and grow your business"
                  : "Browse trusted professionals for your cleaning needs"}
              </p>

              {/* Stats */}
              <div className="flex flex-wrap justify-center lg:justify-start gap-6 mb-8">
                {stats.map((stat, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 text-slate-600 dark:text-slate-400"
                  >
                    <stat.icon className="w-4 h-4 text-teal-500" />
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {stat.value}
                    </span>
                    <span className="text-sm">{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Search & Filters */}
            <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-6">
              {/* Search Bar */}
              <div className="mb-6">
                <div className="flex w-full items-center rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700 h-14 px-4">
                  <Search className="w-5 h-5 text-slate-400 mr-3" />
                  <input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1 bg-transparent border-none focus:outline-none text-slate-800 dark:text-slate-200 placeholder-slate-400"
                    placeholder={getSearchPlaceholder()}
                  />
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="flex gap-2 mb-6 overflow-x-auto">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-full px-4 transition-all ${
                      activeTab === tab.id
                        ? "bg-teal-500 text-white shadow-sm"
                        : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <p className="text-sm font-medium">{tab.label}</p>
                    {tab.id === "all" && <Filter className="w-4 h-4" />}
                  </button>
                ))}
              </div>

              {/* Results Count */}
              <div className="mb-4">
                <p className="text-slate-600 dark:text-slate-400 text-sm">
                  {getResultsText()}
                </p>
              </div>

              {/* Results List */}
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {currentUser && isCleaner(currentUser) ? (
                  /* JOBS LIST FOR CLEANERS */
                  filteredJobs.length > 0 ? (
                    filteredJobs.map((job) => (
                      <div
                        key={job.id}
                        onClick={() => handleJobClick(job)}
                        className={`flex items-center gap-4 rounded-xl p-4 cursor-pointer transition-all ${
                          selectedJob?.id === job.id
                            ? "bg-teal-50 dark:bg-teal-900/20 border-2 border-teal-200 dark:border-teal-800"
                            : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
                        }`}
                      >
                        <div className="w-12 h-12 rounded-lg bg-linear-to-br from-teal-100 to-emerald-100 dark:from-teal-900 dark:to-emerald-900 flex items-center justify-center">
                          <Calendar className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-slate-800 dark:text-slate-100">
                            {job.customer?.full_name || "Customer"}
                          </h3>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            {formatBookingDate(job)} • ${job.total_price}
                          </p>
                        </div>
                        <Sparkle className="w-5 h-5 text-amber-400" />
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                      <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No jobs found</p>
                    </div>
                  )
                ) : /* CLEANERS LIST FOR CUSTOMERS */
                filteredCleaners.length > 0 ? (
                  filteredCleaners.map((cleaner) => (
                    <div
                      key={cleaner.id}
                      onClick={() => handleCleanerClick(cleaner)}
                      className={`flex items-center gap-4 rounded-xl p-4 cursor-pointer transition-all ${
                        selectedCleaner?.id === cleaner.id
                          ? "bg-teal-50 dark:bg-teal-900/20 border-2 border-teal-200 dark:border-teal-800"
                          : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
                      }`}
                    >
                      <div className="w-12 h-12 rounded-lg bg-linear-to-br from-teal-100 to-emerald-100 dark:from-teal-900 dark:to-emerald-900 flex items-center justify-center">
                        {cleaner.avatar_url ? (
                          <img
                            src={cleaner.avatar_url}
                            alt={cleaner.full_name}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                        ) : (
                          <User className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-slate-800 dark:text-slate-100">
                          {cleaner.full_name}
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                          <Star className="w-4 h-4 text-amber-400 fill-current" />
                          <span>{cleaner.average_rating?.toFixed(1)}</span>
                          <span>•</span>
                          <span>${cleaner.hourly_rate}/hr</span>
                        </div>
                      </div>
                      <button
                        onClick={(e) => toggleFavorite(cleaner.id, e)}
                        className="p-2 hover:scale-110 transition-transform"
                      >
                        <Heart
                          className={`w-5 h-5 transition-colors ${
                            favorites.has(cleaner.id)
                              ? "text-rose-500 fill-rose-500"
                              : "text-slate-400 hover:text-rose-400"
                          }`}
                        />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                    <User className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No cleaners found</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Details & Visual */}
          <div className="space-y-6">
            {/* Hero Image */}
            <div className="relative h-64 rounded-2xl overflow-hidden shadow-lg">
              <Image
                src={
                  currentUser && isCleaner(currentUser)
                    ? happyCustomer
                    : professionalCleaner
                }
                alt={
                  currentUser && isCleaner(currentUser)
                    ? "Happy Customer"
                    : "Professional Cleaner"
                }
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                <h3 className="text-xl font-bold mb-2">
                  {currentUser && isCleaner(currentUser)
                    ? "Make Customers Happy"
                    : "Professional Results"}
                </h3>
                <p className="text-white/90 text-sm">
                  {currentUser && isCleaner(currentUser)
                    ? "Deliver exceptional service and build your reputation"
                    : "Experience the difference of professional cleaning"}
                </p>
              </div>
            </div>

            {/* Detail Card */}
            {currentUser && isCleaner(currentUser)
              ? renderJobDetail()
              : renderCleanerDetail()}

            {/* Features Grid */}
            <div className="grid grid-cols-2 gap-4">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 text-center"
                >
                  <feature.icon
                    className={`w-8 h-8 ${feature.color} mx-auto mb-2`}
                  />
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
                  <span>Verified professionals only</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                  <Shield className="w-4 h-4 text-teal-500" />
                  <span>Fully insured and bonded</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                  <Star className="w-4 h-4 text-teal-500" />
                  <span>Rated 4.9/5 by customers</span>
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
    </div>
  );
}

const CleanerPage: React.FC = () => {
  return (
    <Suspense>
      <CleanerView />
    </Suspense>
  );
};

export default CleanerPage;
