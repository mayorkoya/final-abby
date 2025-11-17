// components/JobCard.tsx
import Image from "next/image";
import { Calendar, Clock, MapPin, User } from "lucide-react";
import newPhoto from "@/app/images/home2.jpeg";
import {
  Booking,
  BookingWithRelations,
  BookingWithCleaner,
} from "@/types/types";

interface JobCardProps {
  job: Booking;
}

export default function JobCard({ job }: JobCardProps) {
  //   const getPriorityColor = (priority: string) => {
  //     switch (priority) {
  //       case "high":
  //         return "bg-red-100 text-red-800 border-red-200";
  //       case "medium":
  //         return "bg-yellow-100 text-yellow-800 border-yellow-200";
  //       case "low":
  //         return "bg-green-100 text-green-800 border-green-200";
  //       default:
  //         return "bg-gray-100 text-gray-800 border-gray-200";
  //     }
  //   };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "in-progress":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "pending":
        return "bg-green-100 text-amber-800 border-green-200";
      case "completed":
        return "bg-green-100 text-green-800 border-green-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300">
      {/* Job Image */}
      <div className="relative h-48 w-full">
        <Image
          src={newPhoto}
          alt="job"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute top-3 right-3 flex gap-2">
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(
              job.status
            )}`}
          >
            {job.status}
          </span>
        </div>
        <div className="flex items-center gap-2 mb-3">
          <User className="w-4 h-4 text-gray-500" />
          <span className="text-gray-700 font-medium">{job.customer_id}</span>
        </div>

        {/* Address */}
        <div className="flex items-start gap-2 mb-3">
          <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
          <span className="text-gray-600 text-sm">{job.address}</span>
        </div>
      </div>

      {/* Job Details */}
      <div className="p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          {job.special_instructions}
        </h3>

        {/* Client Info */}
        <div className="flex items-center gap-2 mb-3">
          <User className="w-4 h-4 text-gray-500" />
          <span className="text-gray-700 font-medium">{job.customer_id}</span>
        </div>

        {/* Address */}
        <div className="flex items-start gap-2 mb-3">
          <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
          <span className="text-gray-600 text-sm">{job.address}</span>
        </div>

        {/* Date & Time */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-500" />
            <div>
              <p className="text-xs text-gray-500">Date</p>
              <p className="text-sm font-medium text-gray-900">
                {job.booking_date}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-500" />
            <div>
              <p className="text-xs text-gray-500">Time</p>
              <p className="text-sm font-medium text-gray-900">
                {job.booking_time}
              </p>
            </div>
          </div>
        </div>

        {/* Duration */}
        <div className="mb-4">
          <p className="text-xs text-gray-500 mb-1">Duration</p>
          <p className="text-sm font-medium text-gray-900">
            {job.duration_hours}
          </p>
        </div>

        {/* Instructions */}
        <div>
          <p className="text-xs text-gray-500 mb-2">Special Instructions</p>
          <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md border border-gray-200">
            {job.special_instructions}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mt-6">
          <button className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors duration-200 text-sm font-medium">
            Start Job
          </button>
          <button className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-50 transition-colors duration-200 text-sm font-medium">
            View Details
          </button>
        </div>
      </div>
    </div>
  );
}
