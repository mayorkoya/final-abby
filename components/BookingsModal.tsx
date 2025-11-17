"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface Props {
  pastBookings: any[];
}

export default function BookingsModal({ pastBookings }: Props) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="text-teal-600 text-sm font-medium hover:underline">
          View All
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto p-6">
        <DialogHeader>
          <DialogTitle>All Past Bookings</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-4 ">
          {pastBookings.map((booking) => (
            <div
              key={booking.id}
              className="flex items-center justify-between p-4 border border-slate-200 shadow-md rounded-lg bg-slate-50 dark:bg-slate-800"
            >
              <div>
                <p className="font-medium">{booking.service_type}</p>
                <p className="text-sm text-slate-500">{booking.booking_date}</p>
              </div>
              <span
                className={`text-xs font-medium px-2 py-1 rounded ${
                  booking.status === "completed"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {booking.status}
              </span>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
