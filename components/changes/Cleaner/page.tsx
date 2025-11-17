"use client";
import React, { useState, useEffect } from "react";
import {
  Search,
  Calendar,
  MessageCircle,
  User,
  MapPin,
  Heart,
  Menu,
  Bell,
  Star,
  Filter,
  Sparkles,
  Home,
  Clock,
  CheckCircle,
  DollarSign,
  Sparkle,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useRouter } from "next/navigation";
import UserProfile from "@/components/UserProfile";
import { supabase } from "@/lib/supabase/client";
import {
  Profile,
  CleanerProfile,
  isCleaner,
  isCustomer,
  BookingWithRelations,
} from "@/types/types";

// Type for cleaner data with joins
type CleanerWithJoins = CleanerProfile & {
  total_reviews?: number;
  average_rating?: number;
};

const CleanerPage = () => {
  const [activeTab, setActiveTab] = useState("all");
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [activeNav, setActiveNav] = useState("search");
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
  const router = useRouter();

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
          total_reviews: Math.floor(Math.random() * 50) + 10, // Placeholder - replace with actual review count
          average_rating: 4.5 + Math.random() * 0.5, // Placeholder - replace with actual rating
        })) as CleanerWithJoins[];

        setCleaners(cleanersWithStats);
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
        setAvailableJobs((jobsData as BookingWithRelations[]) || []);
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

  const handleCleanerClick = (cleanerId: string) => {
    router.push(`/cleaner/${cleanerId}`);
  };

  const handleJobClick = (jobId: string) => {
    router.push(`/bookings/${jobId}`);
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

  const handleMapClick = () => {
    console.log("Map button clicked - would open map view");
  };

  const handleNavClick = (navId: string, href: string) => {
    setActiveNav(navId);
    router.push(href);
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

  const navItems = [
    { id: "home", icon: Home, label: "Home", href: "/dashboard" },
    { id: "search", icon: Search, label: "Search", href: "/cleaner" },
    { id: "bookings", icon: Calendar, label: "Bookings", href: "/bookings" },
    {
      id: "messages",
      icon: MessageCircle,
      label: "Messages",
      href: "/messages",
    },
    { id: "profile", icon: User, label: "Profile", href: "/profile" },
  ];

  const getPageTitle = () => {
    if (!currentUser) return "Find Cleaner";
    return isCleaner(currentUser) ? "Available Jobs" : "Find Cleaner";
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

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto"></div>
          <p className="mt-4 text-slate-600 dark:text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col group/design-root overflow-x-hidden pb-24 bg-slate-50 dark:bg-slate-900">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white dark:bg-slate-800 pt-4 shadow-sm">
        <div className="flex h-12 items-center justify-between px-4 pt-5">
          <div className="flex flex-row gap-2">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              Sparkle
            </h3>
            <Sparkles className="w-6 h-6 text-teal-600" />
          </div>

          <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            {getPageTitle()}
          </h3>
          <div className="flex w-12 items-center justify-end">
            <Menu className="text-slate-700 dark:text-slate-200 w-6 h-6" />
          </div>
        </div>

        {/* Search Bar */}
        <div className="px-4 py-4">
          <label className="flex flex-col min-w-40 h-14 w-full">
            <div className="flex w-full flex-1 items-stretch rounded-xl h-full bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700">
              <div className="text-slate-400 flex items-center justify-center pl-4">
                <Search className="w-5 h-5" />
              </div>
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex w-full min-w-0 flex-1 resize-none overflow-hidden text-slate-800 dark:text-slate-200 focus:outline-0 focus:ring-0 border-none bg-transparent h-full placeholder:text-slate-400 px-3 text-base font-normal"
                placeholder={getSearchPlaceholder()}
              />
            </div>
          </label>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 px-4 py-2 overflow-x-auto whitespace-nowrap">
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
      </div>

      {/* Results Count */}
      <div className="px-4 py-3">
        <p className="text-slate-600 dark:text-slate-400 text-sm">
          {getResultsText()}
        </p>
      </div>

      {/* Content based on user type */}
      {currentUser && isCleaner(currentUser) ? (
        /* JOBS LIST FOR CLEANERS */
        <div className="flex flex-col gap-4 p-4">
          {filteredJobs.length > 0 ? (
            filteredJobs.map((job) => (
              <div
                key={job.id}
                onClick={() => handleJobClick(job.id)}
                className="flex flex-col gap-4 rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm border border-slate-100 dark:border-slate-700 cursor-pointer hover:shadow-md transition-all active:scale-[0.98]"
              >
                <div className="flex items-start justify-between gap-4">
                  {/* Customer Avatar */}
                  <div className="w-20 h-20 rounded-xl shrink-0 border-2 border-slate-100 dark:border-slate-700 bg-gradient-to-br from-teal-100 to-emerald-100 dark:from-teal-900 dark:to-emerald-900 flex items-center justify-center">
                    {job.customer?.avatar_url ? (
                      <img
                        src={job.customer.avatar_url}
                        alt={job.customer.full_name}
                        className="w-20 h-20 rounded-xl object-cover"
                      />
                    ) : (
                      <User className="w-8 h-8 text-teal-600 dark:text-teal-400" />
                    )}
                  </div>

                  {/* Job Info */}
                  <div className="flex flex-col gap-1 flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-slate-800 dark:text-slate-100 text-lg font-semibold">
                          {job.customer?.full_name || "Customer"}
                        </p>
                        <p className="text-slate-600 dark:text-slate-300 text-sm mt-1">
                          {getJobServiceName(job.service_type)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Sparkle className="w-5 h-5 text-amber-400" />
                        <span className="text-amber-600 dark:text-amber-400 text-sm font-medium">
                          Available
                        </span>
                      </div>
                    </div>

                    {/* Date and Time */}
                    <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                      <Calendar className="w-4 h-4" />
                      <span>{formatBookingDate(job)}</span>
                    </div>

                    {/* Duration and Price */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-400">
                        <Clock className="w-4 h-4" />
                        {job.duration_hours} hour
                        {job.duration_hours !== 1 ? "s" : ""}
                      </div>
                      <div className="flex items-center gap-1 text-teal-600 dark:text-teal-400 font-semibold">
                        <DollarSign className="w-4 h-4" />
                        {job.total_price}
                      </div>
                    </div>

                    {/* Location */}
                    {job.address && (
                      <div className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-400">
                        <MapPin className="w-4 h-4" />
                        <span className="truncate">
                          {job.address.split(",")[0]}
                        </span>
                      </div>
                    )}

                    {/* Special Instructions */}
                    {job.special_instructions && (
                      <p className="text-slate-600 dark:text-slate-400 text-sm line-clamp-2 mt-1">
                        "{job.special_instructions}"
                      </p>
                    )}
                  </div>
                </div>

                {/* Action Button */}
                <button
                  onClick={(e) => handleAcceptJob(job.id, e)}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-semibold hover:from-teal-600 hover:to-emerald-600 transition-all shadow-sm"
                >
                  Accept Job
                </button>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Calendar className="w-16 h-16 text-slate-400 mb-4" />
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-2">
                No jobs available
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                {searchTerm || activeTab !== "all"
                  ? "Try adjusting your filters or search terms"
                  : "Check back later for new cleaning opportunities"}
              </p>
              {(searchTerm || activeTab !== "all") && (
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setActiveTab("all");
                  }}
                  className="px-4 py-2 rounded-lg bg-teal-500 text-white text-sm font-medium hover:bg-teal-600 transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        /* CLEANERS LIST FOR CUSTOMERS */
        <div className="flex flex-col gap-4 p-4">
          {filteredCleaners.length > 0 ? (
            filteredCleaners.map((cleaner) => (
              <div
                key={cleaner.id}
                onClick={() => handleCleanerClick(cleaner.id)}
                className="flex flex-col gap-4 rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm border border-slate-100 dark:border-slate-700 cursor-pointer hover:shadow-md transition-all active:scale-[0.98]"
              >
                <div className="flex items-start justify-between gap-4">
                  {/* Cleaner Avatar */}
                  <div className="w-20 h-20 rounded-xl shrink-0 border-2 border-slate-100 dark:border-slate-700 bg-gradient-to-br from-teal-100 to-emerald-100 dark:from-teal-900 dark:to-emerald-900 flex items-center justify-center">
                    {cleaner.avatar_url ? (
                      <img
                        src={cleaner.avatar_url}
                        alt={cleaner.full_name}
                        className="w-20 h-20 rounded-xl object-cover"
                      />
                    ) : (
                      <User className="w-8 h-8 text-teal-600 dark:text-teal-400" />
                    )}
                  </div>

                  {/* Cleaner Info */}
                  <div className="flex flex-col gap-1 flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-slate-800 dark:text-slate-100 text-lg font-semibold">
                          {cleaner.full_name}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-amber-400 fill-current" />
                            <p className="text-slate-600 dark:text-slate-300 text-sm font-medium">
                              {cleaner.average_rating?.toFixed(1)}{" "}
                              <span className="font-normal">
                                ({cleaner.total_reviews} reviews)
                              </span>
                            </p>
                          </div>
                          <CheckCircle className="w-4 h-4 text-teal-500" />
                        </div>
                      </div>
                      <button
                        onClick={(e) => toggleFavorite(cleaner.id, e)}
                        className="p-2 hover:scale-110 transition-transform"
                      >
                        <Heart
                          className={`w-6 h-6 transition-colors ${
                            favorites.has(cleaner.id)
                              ? "text-rose-500 fill-rose-500"
                              : "text-slate-400 hover:text-rose-400"
                          }`}
                        />
                      </button>
                    </div>

                    {/* Price and Experience */}
                    <div className="flex items-center justify-between">
                      <p className="text-teal-600 dark:text-teal-400 text-base font-semibold">
                        ${cleaner.hourly_rate}/hr
                      </p>
                      {cleaner.experience_years && (
                        <div className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-400">
                          <Clock className="w-4 h-4" />
                          {cleaner.experience_years}+ years
                        </div>
                      )}
                    </div>

                    {/* Location */}
                    {cleaner.address && (
                      <div className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-400">
                        <MapPin className="w-4 h-4" />
                        <span className="truncate">
                          {cleaner.address.split(",")[0]}
                        </span>
                      </div>
                    )}

                    {/* Bio Snippet */}
                    {cleaner.bio && (
                      <p className="text-slate-600 dark:text-slate-400 text-sm line-clamp-2">
                        {cleaner.bio}
                      </p>
                    )}
                  </div>
                </div>

                {/* Tags */}
                <div className="flex gap-2 flex-wrap">
                  {getCleanerTags(cleaner).map((tag, index) => (
                    <span
                      key={index}
                      className="text-xs font-medium text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 rounded-full px-3 py-1"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Action Button */}
                <button
                  onClick={(e) => handleBookCleaner(cleaner.id, e)}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-semibold hover:from-teal-600 hover:to-emerald-600 transition-all shadow-sm"
                >
                  Book Now
                </button>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <User className="w-16 h-16 text-slate-400 mb-4" />
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-2">
                No cleaners found
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                {searchTerm || activeTab !== "all"
                  ? "Try adjusting your filters or search terms"
                  : "No cleaners are currently available"}
              </p>
              {(searchTerm || activeTab !== "all") && (
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setActiveTab("all");
                  }}
                  className="px-4 py-2 rounded-lg bg-teal-500 text-white text-sm font-medium hover:bg-teal-600 transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Floating Map Button - Only show for customers */}
      {currentUser && isCustomer(currentUser) && (
        <button
          onClick={handleMapClick}
          className="fixed bottom-24 right-4 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 text-white shadow-lg hover:from-teal-600 hover:to-emerald-600 transition-all hover:scale-105 active:scale-95 z-20 shadow-xl"
        >
          <MapPin className="w-6 h-6" />
        </button>
      )}

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 z-10 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700">
        <div className="h-16 flex items-center justify-around px-2">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeNav === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id, item.href)}
                className="flex flex-col items-center justify-center gap-1 w-full h-full transition-all duration-200 relative group"
              >
                {/* Active indicator */}
                {isActive && (
                  <div className="absolute -top-1 w-1 h-1 bg-teal-500 rounded-full"></div>
                )}

                {/* Icon container */}
                <div
                  className={`p-2 rounded-lg transition-all duration-200 ${
                    isActive
                      ? "bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400"
                      : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300"
                  }`}
                >
                  <IconComponent className="w-5 h-5" />
                </div>

                {/* Label */}
                <p
                  className={`text-xs transition-all duration-200 ${
                    isActive
                      ? "text-teal-600 dark:text-teal-400 font-semibold"
                      : "text-slate-500 dark:text-slate-400 font-medium group-hover:text-slate-700 dark:group-hover:text-slate-300"
                  }`}
                >
                  {item.label}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CleanerPage;
