
  export const getRecentActivities = (): Activity[] => {
    const activities: Activity[] = [];

    upcomingBookings.slice(0, 2).forEach((booking, index) => {
      activities.push({
        id: index + 1,
        icon: CheckCircle,
        iconColor: "text-teal-500",
        bgColor: "bg-teal-100 dark:bg-teal-900/30",
        title:
          user && isCleaner(user)
            ? `Assignment: ${formatBookingDate(booking)}`
            : `Booking ${
                booking.status === "pending" ? "requested" : "confirmed"
              } for ${formatBookingDate(booking)}`,
        time: getRelativeTime(new Date(booking.created_at)),
        action: () => router.push(`/bookings/${booking.id}`),
      });
    });

    if (activities.length < 3) {
      const defaultActivities: Activity[] = [
        {
          id: 10,
          icon: MessageSquare,
          iconColor: "text-amber-500",
          bgColor: "bg-amber-100 dark:bg-amber-900/30",
          title:
            user && isCleaner(user)
              ? "Welcome to Sparkle Clean Pro!"
              : "Welcome to Sparkle Clean!",
          time: "Just now",
          action: () => router.push("/messages"),
        },
        {
          id: 11,
          icon: CreditCard,
          iconColor: "text-emerald-500",
          bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
          title:
            user && isCleaner(user)
              ? "Payment settings updated"
              : "Your account is ready to use",
          time: "Today",
          action: () => router.push("/profile"),
        },
      ];
      activities.push(...defaultActivities.slice(0, 3 - activities.length));
    }

    return activities.slice(0, 3);
  };