"use client";
import React, { useState } from "react";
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

const LandingPage = () => {
  const [activeTab, setActiveTab] = useState("all");
  const [favorites, setFavorites] = useState<Set<string>>(new Set(["Jane D."]));
  const [activeNav, setActiveNav] = useState("search");
  const router = useRouter();

  // Sample data for cleaners
  const cleaners = [
    {
      id: 1,
      name: "Bright & Tidy Co.",
      rating: 4.9,
      reviews: 120,
      price: "$50/hr",
      image:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuBJioXzhHVm3xqKaHjJCLQddWeeqTwDtGWurUmb-AAYmw-9ZE70mfVnuijaxQy69EFJkGheNkbhxvet22AcYTV81PcBDXkKR5UUfzQVQBChY4CwTABQgydLMbMdCr5wAVQzNF2uwRMyAeksylOGWnsY6RGMqGrT_3bS1EHYJ72SyZFOOMofgXBtfdLLRaUlaIB5hgmJry2Yz6qm2nVr3r74QtYWqkXis71yfbR58rGzlFS2fU02-Pkpw3FqIxyntMiEM-bmfOgf0DbS",
      tags: ["Kitchen", "Bathroom", "Windows"],
      type: "home",
    },
    {
      id: 2,
      name: "Jane D.",
      rating: 4.8,
      reviews: 88,
      price: "Starts at $99",
      image:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuBeYEpVK5M75fEwahYJ0XPCVB_o3upkoRLcSWyfz5lQtR5dcru7CjRkPLSV7IHoaE55WcEV_-kg9ui4SnOsXEbRkG-unNKP2vg7GfayfzLzRSH1eOErCWQsNU_7sD75R_LETKAhcVJXCc7JAM5CmWBIrMOdMxGrpv1_naHx43JP9zy-p18sgnrnp34kbjNpljmqIclnirmRI_xsRJ1LKa9GrVVFSZKWEu8awr9Y9ok5KPumxtixpAPTi5Zi4-_CyaXSRaixf5fByvDR",
      tags: ["Apartment", "Pet-Friendly"],
      type: "deep-clean",
    },
    {
      id: 3,
      name: "EcoClean Solutions",
      rating: 5.0,
      reviews: 45,
      price: "$65/hr",
      image:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuC0f3wCCrcIUA5ym7YenT8gOnW4Gu9Xp9LypPWU3jKWamTup_mAt3U1g6OQxc1g63eTbu992LjFefjmfuEQ_9QBJ6zXMftoqbe4ZLBiXRYhezLZ3lVqBHwdATnxKWtN8Yp80p_Ka2f5JyR3VBfxFUyVKlWye4_nZoqA2hjz6cAbnUxIJS8ANOlCjUj_VOz-FKBAIB536BSFSHD94AAIzJxj5Or0hWBnsYjKu1CeUw2RIvPya86Dlut10BqbmXT_jXBGCJBECGfhhlQT",
      tags: ["Organic", "Office", "Sustainable"],
      type: "eco-friendly",
    },
  ];

  // Filter cleaners based on active tab
  const filteredCleaners = cleaners.filter(
    (cleaner) => activeTab === "all" || cleaner.type === activeTab
  );

  const toggleFavorite = (cleanerName: string, event: React.MouseEvent) => {
    event.stopPropagation(); // Prevent card click when clicking favorite
    setFavorites((prev) => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(cleanerName)) {
        newFavorites.delete(cleanerName);
      } else {
        newFavorites.add(cleanerName);
      }
      return newFavorites;
    });
  };

  const handleCleanerClick = (cleanerId: number) => {
    router.push(`/cleaner/${cleanerId}`);
  };

  const handleMapClick = () => {
    console.log("Map button clicked - would open map view");
  };

  const handleNavClick = (navId: string, href: string) => {
    setActiveNav(navId);
    router.push(href);
  };

  const tabs = [
    { id: "all", label: "All Filters" },
    { id: "home", label: "Home" },
    { id: "deep-clean", label: "Deep Clean" },
    { id: "eco-friendly", label: "Eco-Friendly" },
    { id: "move-in-out", label: "Move-in/out" },
  ];

  const navItems = [
    { id: "home", icon: Home, label: "Home", href: "/dashboard" },
    { id: "search", icon: Search, label: "Search", href: "/landing" },
    { id: "bookings", icon: Calendar, label: "Bookings", href: "/booking" },
    {
      id: "messages",
      icon: MessageCircle,
      label: "Messages",
      href: "/messages",
    },
    { id: "profile", icon: User, label: "Profile", href: "/profile" },
  ];

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col group/design-root overflow-x-hidden pb-24 bg-slate-50 dark:bg-slate-900">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white dark:bg-slate-800 pt-4 shadow-sm"></div>
      <div className="flex h-12 items-center justify-between px-4 pt-5">
        <div className="flex flex-row gap-2">
          <h3 className="text-lg font-bold">Abby's</h3>
          <Sparkles className="w-6 h-6 text-teal-600" />
        </div>

        <h3 className="text-2xl font-bold">Find Cleaner</h3>
        <div className="flex w-12 items-center justify-end">
          <button
            onClick={() => router.push("/profile")}
            className="flex h-12 w-12 cursor-pointer items-center justify-center overflow-hidden rounded-xl bg-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <User className="w-6 h-6" />
          </button>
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
              className="flex w-full min-w-0 flex-1 resize-none overflow-hidden text-slate-800 dark:text-slate-200 focus:outline-0 focus:ring-0 border-none bg-transparent h-full placeholder:text-slate-400 px-3 text-base font-normal"
              placeholder="Search by address, city, or zip..."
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

      {/* Cleaners List */}
      <div className="flex flex-col gap-4 p-4">
        {filteredCleaners.map((cleaner) => (
          <div
            key={cleaner.id}
            onClick={() => handleCleanerClick(cleaner.id)}
            className="flex flex-col gap-4 rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm border border-slate-100 dark:border-slate-700 cursor-pointer hover:shadow-md transition-all active:scale-[0.98]"
          >
            <div className="flex items-start justify-between gap-4">
              <div
                className="w-20 h-20 bg-center bg-no-repeat bg-cover rounded-xl shrink-0 border-2 border-slate-100 dark:border-slate-700"
                style={{ backgroundImage: `url(${cleaner.image})` }}
              ></div>
              <div className="flex flex-col gap-1 flex-1">
                <p className="text-slate-800 dark:text-slate-100 text-lg font-semibold">
                  {cleaner.name}
                </p>
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-amber-400 fill-current" />
                  <p className="text-slate-600 dark:text-slate-300 text-sm font-medium">
                    {cleaner.rating}{" "}
                    <span className="font-normal">
                      ({cleaner.reviews} reviews)
                    </span>
                  </p>
                </div>
                <p className="text-teal-600 dark:text-teal-400 text-base font-semibold">
                  {cleaner.price}
                </p>
              </div>
              <button
                onClick={(e) => toggleFavorite(cleaner.name, e)}
                className="p-2 hover:scale-110 transition-transform"
              >
                <Heart
                  className={`w-6 h-6 transition-colors ${
                    favorites.has(cleaner.name)
                      ? "text-rose-500 fill-rose-500"
                      : "text-slate-400 hover:text-rose-400"
                  }`}
                />
              </button>
            </div>
            <div className="flex gap-2 flex-wrap">
              {cleaner.tags.map((tag, index) => (
                <span
                  key={index}
                  className="text-xs font-medium text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 rounded-full px-3 py-1"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Floating Map Button */}
      <button
        onClick={handleMapClick}
        className="fixed bottom-24 right-4 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 text-white shadow-lg hover:from-teal-600 hover:to-emerald-600 transition-all hover:scale-105 active:scale-95 z-20 shadow-xl"
      >
        <MapPin className="w-6 h-6" />
      </button>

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

export default LandingPage;
