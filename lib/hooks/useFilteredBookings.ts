// hooks/useFilteredBookings.ts
import { useAuth } from "@/app/context/AuthContext"
import { useMemo } from "react";

export function useFilteredBookings() {
  const { bookings } = useAuth();

  return useMemo(() => {
    const now = new Date();

    const upcoming = bookings.filter(
      (b) => new Date(b.booking_date) >= now && b.status !== "cancelled"
    );
    const past = bookings.filter(
      (b) => new Date(b.booking_date) < now || b.status === "completed"
    );

    return {
      upcomingBookings: upcoming.sort(
        (a, b) => new Date(a.booking_date).getTime() - new Date(b.booking_date).getTime()
      ),
      pastBookings: past.sort(
        (a, b) => new Date(b.booking_date).getTime() - new Date(a.booking_date).getTime()
      ),
    };
  }, [bookings]);
}
