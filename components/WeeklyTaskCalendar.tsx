"use client";

import { useEffect, useState } from "react";
import { useJobs } from "@/lib/hooks/useJobs";
import { useAuth } from "@/app/context/AuthContext";
import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function WeeklyTaskCalendar() {
  const { user, profile } = useAuth();
  const { jobs, loading, error, acceptJob } = useJobs(user?.id);
  const [currentWeekStart, setCurrentWeekStart] = useState(new Date());
  const [weekDays, setWeekDays] = useState<Date[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [filteredTasks, setFilteredTasks] = useState<any[]>([]);
  const [acceptingJob, setAcceptingJob] = useState<number | null>(null);

  // 🧭 Compute start of week (Sunday)
  const getStartOfWeek = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay(); // 0 = Sunday
    const diff = d.getDate() - day;
    d.setDate(diff);
    d.setHours(0, 0, 0, 0);
    return d;
  };

  // 🔹 Generate the week days array
  const generateWeek = (start: Date) => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
    setWeekDays(days);
  };

  // Initialize on mount
  useEffect(() => {
    const start = getStartOfWeek(new Date());
    setCurrentWeekStart(start);
    generateWeek(start);
  }, []);

  // 🗓️ Navigate weeks
  const changeWeek = (offset: number) => {
    const newStart = new Date(currentWeekStart);
    newStart.setDate(currentWeekStart.getDate() + offset * 7);
    setCurrentWeekStart(newStart);
    generateWeek(newStart);
    setSelectedDate(newStart);
  };

  // 🔎 Filter jobs for selected date
  useEffect(() => {
    if (!jobs || jobs.length === 0) {
      setFilteredTasks([]);
      return;
    }

    const selectedISO = selectedDate.toISOString().split("T")[0];
    const dayTasks = jobs.filter((job) => {
      if (!job.booking_date) return false;
      const jobISO = new Date(job.booking_date).toISOString().split("T")[0];
      return jobISO === selectedISO;
    });

    setFilteredTasks(dayTasks);
  }, [selectedDate, jobs]);

  const handleAcceptJob = async (jobId: number) => {
    if (!user?.id) {
      alert("You must be logged in to accept jobs");
      return;
    }

    try {
      setAcceptingJob(jobId);
      await acceptJob(jobId);
      // Job will be removed from list automatically via the hook
    } catch (err: unknown) {
      console.error("Error accepting job:", err);
      const message =
        err instanceof Error
          ? err.message
          : String(err ?? "Failed to accept job");
      alert(message);
    } finally {
      setAcceptingJob(null);
    }
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "accepted":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Get job type color
  const getJobTypeColor = (type: string) => {
    switch (type) {
      case "Deep Cleaning":
        return "bg-purple-100 text-purple-800";
      case "Regular Cleaning":
        return "bg-blue-100 text-blue-800";
      case "Move-out Cleaning":
        return "bg-orange-100 text-orange-800";
      case "Office Cleaning":
        return "bg-indigo-100 text-indigo-800";
      case "Airbnb Cleaning":
        return "bg-teal-100 text-teal-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading)
    return (
      <div className="bg-white shadow-md rounded-xl p-6 max-w-3xl mx-auto">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <span className="ml-3 text-gray-600">Loading available jobs...</span>
        </div>
      </div>
    );

  if (error)
    return (
      <div className="bg-white shadow-md rounded-xl p-6 max-w-3xl mx-auto">
        <div className="text-center py-8 text-red-600">
          <p>Error loading jobs: {error}</p>
        </div>
      </div>
    );

  const formatWeekRange = () => {
    const endOfWeek = new Date(currentWeekStart);
    endOfWeek.setDate(currentWeekStart.getDate() + 6);
    const options: Intl.DateTimeFormatOptions = {
      month: "short",
      day: "numeric",
    };
    return `${currentWeekStart.toLocaleDateString(
      "en-US",
      options
    )} – ${endOfWeek.toLocaleDateString("en-US", options)}`;
  };

  return (
    <div className="bg-white shadow-md rounded-xl p-6 max-w-4xl mx-auto mb-6">
      {/* 🗓️ Header with week navigation */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => changeWeek(-1)}
          className="p-2 rounded-full hover:bg-gray-100 transition"
          aria-label="Previous week"
        >
          <ChevronLeft className="w-5 h-5 text-gray-700" />
        </button>

        <div className="text-center">
          <h2 className="text-lg font-semibold text-gray-800">
            {formatWeekRange()}
          </h2>
          <p className="text-sm text-gray-600 mt-1">Available Cleaning Jobs</p>
        </div>

        <button
          onClick={() => changeWeek(1)}
          className="p-2 rounded-full hover:bg-gray-100 transition"
          aria-label="Next week"
        >
          <ChevronRight className="w-5 h-5 text-gray-700" />
        </button>
      </div>

      {/* 🧭 Weekday selector */}
      <div className="grid grid-cols-7 gap-2 text-center mb-6">
        {weekDays.map((day) => {
          const isToday = day.toDateString() === new Date().toDateString();
          const isSelected = day.toDateString() === selectedDate.toDateString();
          const dayJobs = jobs.filter((job) => {
            if (!job.booking_date) return false;
            const jobISO = new Date(job.booking_date)
              .toISOString()
              .split("T")[0];
            const dayISO = day.toISOString().split("T")[0];
            return jobISO === dayISO;
          });

          return (
            <button
              key={day.toISOString()}
              onClick={() => setSelectedDate(day)}
              className={clsx(
                "p-3 rounded-lg transition-all flex flex-col items-center relative",
                isSelected
                  ? "bg-teal-600 text-white"
                  : isToday
                  ? "border-2 border-teal-400 text-teal-600"
                  : "hover:bg-gray-100 text-gray-600"
              )}
            >
              <span className="text-sm font-medium">
                {day.toLocaleDateString("en-US", { weekday: "short" })}
              </span>
              <span className="text-lg font-semibold">{day.getDate()}</span>

              {/* Show job count badge */}
              {dayJobs.length > 0 && (
                <span
                  className={clsx(
                    "absolute -top-1 -right-1 w-5 h-5 rounded-full text-xs flex items-center justify-center",
                    isSelected
                      ? "bg-white text-teal-600"
                      : "bg-teal-600 text-white"
                  )}
                >
                  {dayJobs.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 📋 Available jobs list */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-semibold text-gray-800">
            {selectedDate.toLocaleDateString("en-US", {
              weekday: "long",
              month: "short",
              day: "numeric",
            })}
          </h3>
          <span className="text-sm text-gray-500">
            {filteredTasks.length} job{filteredTasks.length !== 1 ? "s" : ""}{" "}
            available = (
            {filteredTasks.reduce((sum, job) => sum + job.price, 0)}) $
          </span>
        </div>

        {filteredTasks.length > 0 ? (
          <ul className="space-y-4">
            {filteredTasks.map((job) => (
              <li
                key={job.id}
                className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-semibold text-gray-800">{job.address}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          job.status
                        )}`}
                      >
                        {job.status === "pending" ? "Available" : job.status}
                      </span>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getJobTypeColor(
                          job.type
                        )}`}
                      >
                        {job.type}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-green-600">
                      ${job.price}
                    </p>
                    <p className="text-sm text-gray-600">{job.duration}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-3">
                  <div className="flex items-center">
                    <span className="font-medium mr-2">Time:</span>
                    <span>
                      {job.booking_date
                        ? new Date(job.booking_date).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "N/A"}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <span className="font-medium mr-2">Client Rating:</span>
                    <span className="flex items-center">
                      ⭐ {job.client_rating || 5.0}/5
                    </span>
                  </div>
                </div>

                {job.special_requirements && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded p-2 mb-3">
                    <p className="text-sm text-yellow-800">
                      <span className="font-medium">Special Requirements:</span>{" "}
                      {job.special_requirements}
                    </p>
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={() => handleAcceptJob(job.id)}
                    disabled={acceptingJob === job.id}
                    className="flex-1 bg-teal-600 text-white py-2 px-4 rounded-lg hover:bg-teal-500 transition duration-200 font-medium disabled:bg-blue-300 disabled:cursor-not-allowed"
                  >
                    {acceptingJob === job.id ? "Accepting..." : "Accept Job"}
                  </button>
                  <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition duration-200">
                    View Details
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
            <div className="text-gray-400 mb-3">
              <svg
                className="w-12 h-12 mx-auto"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <p className="text-gray-500 text-lg font-medium">
              No available jobs for this day
            </p>
            <p className="text-gray-400 text-sm mt-1">
              Check other dates for available cleaning jobs
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
