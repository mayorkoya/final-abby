  
  
  
   const [notifications, setNotifications] = useState<any[]>([]);
    const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
    const [showNotifications, setShowNotifications] = useState(false);
    const [authChecked, setAuthChecked] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
  useEffect(() => {
    checkAuthAndFetchData();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_IN" && session) {
        await fetchDashboardData(session.user.id);
      } else if (event === "SIGNED_OUT") {
        setUser(null);
        router.push("/auth/login");
      } else if (event === "INITIAL_SESSION") {
        console.log("🔄 Initial session:", session ? "User exists" : "No user");
        if (!session) {
          router.push("/auth/login");
        }
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkAuthAndFetchData = async () => {
    try {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error) {
        console.error("❌ Session error:", error);
        router.push("/auth/login");
        return;
      }

      if (!session) {
        console.log("🚫 No session found, redirecting to login");
        router.push("/auth/login");
        return;
      }

      console.log("✅ Session found, user ID:", session.user.id);
      setAuthChecked(true);
      await fetchDashboardData(session.user.id);
    } catch (error) {
      console.error("💥 Auth check error:", error);
      router.push("/auth/login");
    }
  };

  const fetchDashboardData = async (userId: string) => {
    setLoading(true);
    try {
      console.log("📊 Fetching dashboard data for user:", userId);

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (profileError) {
        console.error("❌ Profile fetch error:", profileError);
        await createUserProfile(userId);
        return;
      }
      let userProfile = profile;
      const missingFields =
        !userProfile?.full_name ||
        !userProfile?.address ||
        !userProfile?.avatar_url ||
        !userProfile?.phone;

      if (missingFields) {
        console.log("🧭 Incomplete profile — triggering onboarding modal");
        setProfileComplete(false);
        setUser(userProfile);
        return;
      } else {
        setUser(userProfile);
      }

      await fetchUpcomingBookings(userId);
      await fetchPastBookings(userId);
      await fetchDashboardStats(userId, profile?.user_type);

      if (profile?.user_type === "customer") {
        await fetchFavoriteCleaners(userId);
      }

      await fetchNotifications(userId);
    } catch (error) {
      console.error("💥 Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };
  console.log("past bookings:", pastBookings);
  console.log("upcoming bookings:", upcomingBookings);
  const createUserProfile = async (userId: string) => {
    try {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) return;

      const { data: newProfile, error } = await supabase
        .from("profiles")
        .insert([
          {
            id: userId,
            full_name:
              authUser.user_metadata?.full_name ||
              authUser.email?.split("@")[0] ||
              "User",
            email: authUser.email,
            membership_type: "basic",
            user_type: "customer",
          },
        ])
        .select()
        .single();

      if (error) throw error;
      setUser(newProfile);
      console.log("✅ Created new profile:", newProfile);
    } catch (error) {
      console.error("❌ Error creating profile:", error);
    }
  };

  const fetchUpcomingBookings = async (userId: string) => {
    try {
      const today = new Date().toISOString().split("T")[0];

      let query = supabase
        .from("bookings")
        .select(
          `
          *,
          customer:profiles!bookings_customer_id_fkey(*),
          cleaner:profiles!bookings_cleaner_id_fkey(*)
        `
        )
        .gte("booking_date", today);

      if (user && isCleaner(user)) {
        query = query.eq("cleaner_id", userId).eq("status", "confirmed");
      } else {
        query = query
          .or(`customer_id.eq.${userId},cleaner_id.eq.${userId}`)
          .in("status", ["pending", "confirmed"]);
      }

      const { data: bookings, error: bookingsError } = await query
        .order("booking_date", { ascending: true })
        .order("booking_time", { ascending: true })
        .limit(3);

      if (!bookingsError) {
        console.log("✅ Upcoming bookings:", bookings?.length || 0);
        setUpcomingBookings((bookings as BookingWithJoins[]) || []);
      } else {
        console.error("❌ Error fetching bookings:", bookingsError);
      }
    } catch (error) {
      console.error("❌ Error fetching upcoming bookings:", error);
    }
  };

  const fetchPastBookings = async (userId: string) => {
    try {
      console.log("fetching past");
      const today = new Date().toISOString().split("T")[0];

      // Base select with joined profiles
      let query = supabase
        .from("bookings")
        .select(
          `
          *,
          customer:profiles!bookings_customer_id_fkey(*),
          cleaner:profiles!bookings_cleaner_id_fkey(*)
        `
        )
        .gte("booking_date", today);

      if (user && isCleaner(user)) {
        query = query
          .eq("cleaner_id", userId)
          .eq("status", "completed || cancelled");
      } else {
        query = query
          .or(`customer_id.eq.${userId},cleaner_id.eq.${userId}`)
          .in("status", ["completed", "cancelled"]);
      }
      const { data: bookings, error: bookingsError } = await query
        .order("booking_date", { ascending: true })
        .order("booking_time", { ascending: true });

      if (!bookingsError) {
        console.log("✅ Upcoming bookings:", bookings?.length || 0);
        setPastBookings((bookings as BookingWithJoins[]) || []);
      } else {
        console.error("❌ Error fetching bookings:", bookingsError);
      }
    } catch (error) {
      console.error("❌ Error fetching upcoming bookings:", error);
    }
  };

  const fetchDashboardStats = async (userId: string, userType?: string) => {
    try {
      const { count: totalBookings } = await supabase
        .from("bookings")
        .select("*", { count: "exact", head: true })
        .or(`customer_id.eq.${userId},cleaner_id.eq.${userId}`)
        .neq("status", "cancelled"); // Exclude cancelled bookings

      const today = new Date().toISOString().split("T")[0];
      const { count: upcomingBookings } = await supabase
        .from("bookings")
        .select("*", { count: "exact", head: true })
        .or(`customer_id.eq.${userId},cleaner_id.eq.${userId}`)
        .gte("booking_date", today)
        .in("status", ["pending", "confirmed"]);

      let completedBookings = 0;
      let totalSpent = 0;
      let pendingPayments = 0;

      if (userType === "customer") {
        const { count: completed, data: completedData } = await supabase
          .from("bookings")
          .select("total_price", { count: "exact" })
          .eq("customer_id", userId)
          .eq("status", "completed");

        completedBookings = completed || 0;
        totalSpent =
          completedData?.reduce(
            (sum, booking) => sum + (booking.total_price || 0),
            0
          ) || 0;
      } else if (userType === "cleaner") {
        const { count: completed } = await supabase
          .from("bookings")
          .select("*", { count: "exact", head: true })
          .eq("cleaner_id", userId)
          .eq("status", "completed");

        completedBookings = completed || 0;

        const { data: pendingJobs } = await supabase
          .from("bookings")
          .select("total_price")
          .eq("cleaner_id", userId)
          .eq("status", "completed")
          .eq("payment_status", "pending");

        pendingPayments =
          pendingJobs?.reduce((sum, job) => sum + (job.total_price || 0), 0) ||
          0;
      }

      setStats({
        totalBookings: totalBookings || 0,
        upcomingBookings: upcomingBookings || 0,
        completedBookings,
        totalSpent,
        pendingPayments,
      });
    } catch (error) {
      console.error("❌ Error fetching stats:", error);
    }
  };

  const fetchFavoriteCleaners = async (customerId: string) => {
    try {
      const { data: pastBookings, error } = await supabase
        .from("bookings")
        .select(
          `
          id,
          cleaner:profiles!bookings_cleaner_id_fkey(*)
        `
        )
        .eq("customer_id", customerId)
        .eq("status", "completed")
        .order("created_at", { ascending: false })
        .limit(3);

      if (!error && pastBookings) {
        const uniqueCleaners = pastBookings.reduce(
          (acc: FavoriteCleaner[], booking) => {
            if (
              booking.cleaner &&
              isCleaner(booking.cleaner) &&
              !acc.find((c) => c.id === booking.id)
            ) {
              acc.push({
                id: booking.cleaner.id,
                name: booking.cleaner.full_name,
                service: booking.cleaner.bio
                  ? `${booking.cleaner.bio.substring(0, 30)}${
                      booking.cleaner.bio.length > 30 ? "..." : ""
                    }`
                  : "Professional Cleaner",
                avatar_url: booking.cleaner.avatar_url,
                hourly_rate: booking.cleaner.hourly_rate,
              });
            }
            return acc;
          },
          []
        );

        setFavoriteCleaners(uniqueCleaners);
      }
    } catch (error) {
      console.error("❌ Error fetching favorite cleaners:", error);
    }
  };

  const fetchNotifications = async (userId: string) => {
    try {
      const { count: unreadMessages, error: messagesError } = await supabase
        .from("messages")
        .select("*", { count: "exact", head: true })
        .eq("receiver_id", userId)
        .eq("is_read", false);

      if (!messagesError) {
        setUnreadMessagesCount(unreadMessages || 0);
      }

      const { data: recentBookings, error: bookingsError } = await supabase
        .from("bookings")
        .select(
          `
        *,
        customer:profiles!bookings_customer_id_fkey(full_name),
        cleaner:profiles!bookings_cleaner_id_fkey(full_name)
      `
        )
        .or(`customer_id.eq.${userId},cleaner_id.eq.${userId}`)
        .order("created_at", { ascending: false })
        .limit(5);

      if (!bookingsError && recentBookings) {
        const notificationList = recentBookings.map((booking, index) => ({
          id: booking.id,
          type: "booking",
          title: getNotificationTitle(booking, userId),
          message: getNotificationMessage(booking, userId),
          time: getRelativeTime(new Date(booking.created_at)),
          isRead: false,
          action: () => router.push(`/bookings/${booking.id}`),
        }));
        setNotifications(notificationList);
      }
    } catch (error) {
      console.error("❌ Error fetching notifications:", error);
    }
  };

  const getNotificationTitle = (booking: any, userId: string) => {
    if (booking.status === "pending") {
      return user && isCleaner(user)
        ? "New Job Available"
        : "New Booking Request";
    } else if (booking.status === "confirmed") {
      return "Booking Confirmed";
    } else if (booking.status === "completed") {
      return "Booking Completed";
    } else if (booking.status === "cancelled") {
      return "Booking Cancelled";
    }
    return "Booking Update";
  };

  const getNotificationMessage = (booking: any, userId: string) => {
    const otherUser =
      booking.customer_id === userId ? booking.cleaner : booking.customer;
    const userName = otherUser?.full_name || "User";

    switch (booking.status) {
      case "pending":
        return user && isCleaner(user)
          ? `New cleaning job available for ${formatBookingDate(booking)}`
          : `${userName} requested a booking for ${formatBookingDate(booking)}`;
      case "confirmed":
        return `Your booking with ${userName} is confirmed`;
      case "completed":
        return `Your booking with ${userName} has been completed`;
      case "cancelled":
        return `Booking with ${userName} has been cancelled`;
      default:
        return `Update for booking on ${formatBookingDate(booking)}`;
    }
  };

  const getRecentActivities = (): Activity[] => {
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

  const getRelativeTime = (date: Date): string => {
    const now = new Date();
    const diffInHours = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60)
    );

    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    return `${Math.floor(diffInHours / 168)}w ago`;
  };
