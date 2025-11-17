"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/app/context/AuthContext";
import { MapPinIcon } from "@heroicons/react/24/solid";

export default function TodayTask() {
  const { bookings, loading, profile } = useAuth();
  const [nextTask, setNextTask] = useState<any | null>(null);

  useEffect(() => {
    if (!bookings || bookings.length === 0) return;

    const now = new Date();
    const today = now.toISOString().split("T")[0]; // "2025-11-11"

    // Convert to Date objects for comparison
    const parsedBookings = bookings.map((b) => ({
      ...b,
      bookingDate: new Date(b.booking_date),
    }));

    // 1️⃣ Find today's bookings
    const todaysBookings = parsedBookings.filter((b) => {
      const bookingDate = b.bookingDate.toISOString().split("T")[0];
      return bookingDate === today;
    });

    // 2️⃣ Find the next upcoming booking
    const futureBookings = parsedBookings
      .filter((b) => b.bookingDate > now)
      .sort((a, b) => a.bookingDate.getTime() - b.bookingDate.getTime());

    // 3️⃣ Set state: today's task or the nearest one
    if (todaysBookings.length > 0) {
      setNextTask(todaysBookings[0]);
    } else if (futureBookings.length > 0) {
      setNextTask(futureBookings[0]);
    } else {
      setNextTask(null);
    }
  }, [bookings]);

  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  const todayFormatted = `${year}-${month}-${day}`;

  const myNew = bookings.filter((booking) =>
    booking.booking_date.startsWith(todayFormatted)
  );
  if (loading) return <p>Loading tasks...</p>;

  if (!nextTask)
    return (
      <p className="text-gray-500 text-center p-6">
        No upcoming bookings found.
      </p>
    );

  return (
    <div className="mt-4 w-full">
      <div className="text-xl font-semibold mb-2 w-full ">
        {myNew[0] ? (
          <h3 className="text-md text-teal-600">Today's Job 👇</h3>
        ) : (
          <div className="flex flex-col">
            <p>
              No <span className="text-2xl text-teal-600">Confirmed </span>
              Assignment Today!
            </p>
            <p className="text-[18px] text-center">
              {bookings.length === 0
                ? "You have no assignments"
                : "Here 👇 is your next assignemnt"}
            </p>
          </div>
        )}
      </div>
      <div className="bg-green-200 flex flex-col justify-center items-left p-4 rounded-md shadow-md">
        <p className="text-gray-700 text-[16px] capitalize ">
          <strong>Client:</strong> {nextTask.customer.full_name}
        </p>
        <p className="text-gray-700 text-[16px] ">
          <strong>Address:</strong> {nextTask.address}
        </p>
        <p className="text-gray-700 text-[16px] ">
          <strong>Duration:</strong> {nextTask.duration} hours
        </p>

        <p className="text-gray-700 text-[16px] capitalize">
          <strong>Status:</strong> {nextTask.status}
        </p>
        <p className="text-gray-700 text-[16px]">
          <strong>Date:</strong>{" "}
          {new Date(nextTask.booking_date).toLocaleString("en-US", {
            timeZone: "UTC",
          })}
        </p>
      </div>
    </div>
  );
}
