"use client";
import React, { useEffect, useState } from "react";
import { useAuth } from "@/app/context/AuthContext";
import AddressMap from "@/components/AddressMap";
import CleanerMobileHeader from "@/components/CleanerMobileHeader";
import TodayTask from "@/components/TodayTask";
import WeeklyTaskCalendar from "@/components/WeeklyTaskCalendar";
import { MapPinIcon } from "@heroicons/react/24/solid";

export default function CleanerHero() {
  const { user, loading, bookings, profile } = useAuth();
  const [nextTask, setNextTask] = useState<any | null>(null);

  useEffect(() => {
    if (!bookings || bookings.length === 0) return;

    const now = new Date();
    const today = now.toISOString().split("T")[0];

    const parsedBookings = bookings.map((b) => ({
      ...b,
      bookingDate: new Date(b.booking_date),
    }));

    const todaysBookings = parsedBookings.filter((b) => {
      const bookingDate = b.bookingDate.toISOString().split("T")[0];
      return bookingDate === today;
    });

    const futureBookings = parsedBookings
      .filter((b) => b.bookingDate > now)
      .sort((a, b) => a.bookingDate.getTime() - b.bookingDate.getTime());

    if (todaysBookings.length > 0) {
      setNextTask(todaysBookings[0]);
    } else if (futureBookings.length > 0) {
      setNextTask(futureBookings[0]);
    } else {
      setNextTask(null);
    }
  }, [bookings]);

  if (loading) return <p>Loading tasks...</p>;

  if (!nextTask)
    return (
      <p className="text-gray-500 text-center p-6">
        No upcoming bookings found.
      </p>
    );
  console.log(nextTask.address);
  return (
    <div>
      <div className="flex flex-col justify-center items-center mt-2 w-full">
        <div className="mb-4 lg:mb-10 w-full">
          <TodayTask />
        </div>

        <div className="flex justify-center items-center mb-4 w-full  bg-red-50">
          {typeof nextTask?.address === "string" &&
          nextTask.address.trim() !== "" &&
          nextTask.address !== "Address to be confirmed" ? (
            <AddressMap address={nextTask.address} />
          ) : (
            <div className="w-full bg-gray-100 rounded-2xl shadow-sm flex flex-col items-center justify-center p-6 text-center">
              <MapPinIcon className="h-10 w-10 text-gray-400 mb-2" />
              <h3 className="text-lg font-semibold text-gray-700">
                Address not available
              </h3>
              <p className="text-gray-500 text-sm">
                This booking’s location will be confirmed soon.{" "}
                <span className="text-red-500 font-medium">
                  Contact{" "}
                  <span
                    className="underline"
                    onClick={() => alert("Here is the number to call")}
                  >
                    Customer Service
                  </span>{" "}
                  if no address within 2 hours of expected start time.
                </span>
              </p>
            </div>
          )}
        </div>
      </div>
      <WeeklyTaskCalendar />
    </div>
  );
}
