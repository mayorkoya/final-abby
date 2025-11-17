"use client";

import React, { useState, useEffect } from "react";
import {
  Camera,
  User,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Crown,
  Star,
  CreditCard,
  Settings,
  Bell,
  Shield,
  LogOut,
  Edit,
  Save,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { useAuth } from "../context/AuthContext";
import { loadStripe } from "@stripe/stripe-js";

interface ProfileData {
  id: string;
  full_name: string;
  avatar_url: string;
  address: string;
  phone: string;
  user_type: string;
  hourly_rate: number;
  bio: string;
  email: string;
  subscription_type?: "free" | "basic" | "premium" | "pro";
  stripe_customer_id?: string;
  subscription_status?: string;
  created_at?: string;
}

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

const AccountPage = () => {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageKey, setImageKey] = useState(0);
  const [activeTab, setActiveTab] = useState("profile");
  const [formData, setFormData] = useState<Partial<ProfileData>>({});

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) {
        router.push("/auth/login");
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (error) {
        console.error("Error fetching profile:", error);
        return;
      }

      setProfile(data);
      setFormData(data);
    };

    if (!loading && user) {
      fetchProfile();
    }
  }, [user, loading, router]);

  const handleInputChange = (
    field: keyof ProfileData,
    value: string | number
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = async () => {
    if (!profile?.id) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: formData.full_name,
          address: formData.address,
          phone: formData.phone,
          bio: formData.bio,
          hourly_rate: formData.hourly_rate,
          updated_at: new Date().toISOString(),
        })
        .eq("id", profile.id);

      if (error) throw error;

      setProfile((prev) => (prev ? { ...prev, ...formData } : null));
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setFormData(profile || {});
    setIsEditing(false);
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file || !profile?.id) return;
    setUploading(true);

    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${profile.id}-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("avatars").getPublicUrl(fileName);

      // Update profile with new avatar
      const { error } = await supabase
        .from("profiles")
        .update({ avatar_url: publicUrl })
        .eq("id", profile.id);

      if (error) throw error;

      setProfile((prev) => (prev ? { ...prev, avatar_url: publicUrl } : null));
      setFormData((prev) => ({ ...prev, avatar_url: publicUrl }));
      setImageKey((prev) => prev + 1);
    } catch (error) {
      console.error("Error uploading image:", error);
      alert("Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const getSubscriptionBadge = (tier: string) => {
    const badges = {
      free: { color: "bg-gray-100 text-gray-800", icon: User, label: "Free" },
      basic: { color: "bg-blue-100 text-blue-800", icon: Star, label: "Basic" },
      premium: {
        color: "bg-purple-100 text-purple-800",
        icon: Sparkles,
        label: "Premium",
      },
      pro: { color: "bg-teal-100 text-teal-800", icon: Crown, label: "Pro" },
    };

    const badge = badges[tier as keyof typeof badges] || badges.free;
    const IconComponent = badge.icon;

    return (
      <span
        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${badge.color}`}
      >
        <IconComponent size={14} className="mr-1" />
        {badge.label}
      </span>
    );
  };

  const getSubscriptionPrice = (tier: string) => {
    const prices = {
      free: "Free",
      basic: "$19.99/month",
      premium: "$39.99/month",
      pro: "$49.99/month",
    };
    return prices[tier as keyof typeof prices] || "Free";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your account...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Unable to load profile</p>
          <Button onClick={() => router.push("/auth/login")} className="mt-4">
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-gray-900">
              Account Settings
            </h1>
            <Button
              variant="outline"
              onClick={() => supabase.auth.signOut()}
              className="flex items-center"
            >
              <LogOut size={16} className="mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border p-6 space-y-4">
              <div className="flex items-center space-x-4 pb-4 border-b">
                <div className="relative">
                  {profile.avatar_url ? (
                    <img
                      src={`${profile.avatar_url}?t=${imageKey}`}
                      alt="Avatar"
                      className="h-12 w-12 rounded-full object-cover border-2 border-white shadow"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-full bg-gray-200 flex items-center justify-center border-2 border-white shadow">
                      <User className="w-6 h-6 text-gray-400" />
                    </div>
                  )}
                  <label className="absolute -bottom-1 -right-1 p-1 bg-teal-500 rounded-full cursor-pointer text-white shadow">
                    <Camera size={12} />
                    <input
                      type="file"
                      className="hidden"
                      onChange={handleImageUpload}
                      accept="image/*"
                    />
                  </label>
                </div>
                <div>
                  <h2 className="font-semibold text-gray-900">
                    {profile.full_name}
                  </h2>
                  <p className="text-sm text-gray-500">{profile.email}</p>
                </div>
              </div>

              <nav className="space-y-2">
                {[
                  { id: "profile", label: "Profile", icon: User },
                  { id: "subscription", label: "Subscription", icon: Crown },
                  { id: "billing", label: "Billing", icon: CreditCard },
                  { id: "notifications", label: "Notifications", icon: Bell },
                  { id: "security", label: "Security", icon: Shield },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center space-x-3 px-3 py-2 text-sm rounded-lg transition ${
                      activeTab === item.id
                        ? "bg-teal-50 text-teal-700 border border-teal-200"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <item.icon size={18} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Profile Tab */}
            {activeTab === "profile" && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-900">
                    Profile Information
                  </h2>
                  {!isEditing ? (
                    <Button
                      onClick={() => setIsEditing(true)}
                      className="flex items-center"
                    >
                      <Edit size={16} className="mr-2" />
                      Edit Profile
                    </Button>
                  ) : (
                    <div className="flex space-x-2">
                      <Button variant="outline" onClick={handleCancelEdit}>
                        <X size={16} className="mr-2" />
                        Cancel
                      </Button>
                      <Button
                        onClick={handleSaveProfile}
                        disabled={saving}
                        className="flex items-center"
                      >
                        <Save size={16} className="mr-2" />
                        {saving ? "Saving..." : "Save Changes"}
                      </Button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Full Name
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={formData.full_name || ""}
                          onChange={(e) =>
                            handleInputChange("full_name", e.target.value)
                          }
                          className="w-full p-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none"
                        />
                      ) : (
                        <p className="p-3 bg-gray-50 rounded-xl">
                          {profile.full_name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address
                      </label>
                      <div className="flex items-center p-3 bg-gray-50 rounded-xl">
                        <Mail size={16} className="text-gray-400 mr-2" />
                        <span className="text-gray-900">{profile.email}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Email cannot be changed
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Phone Number
                      </label>
                      {isEditing ? (
                        <input
                          type="tel"
                          value={formData.phone || ""}
                          onChange={(e) =>
                            handleInputChange("phone", e.target.value)
                          }
                          className="w-full p-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none"
                        />
                      ) : (
                        <div className="flex items-center p-3 bg-gray-50 rounded-xl">
                          <Phone size={16} className="text-gray-400 mr-2" />
                          <span className="text-gray-900">
                            {profile.phone || "Not provided"}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Address
                      </label>
                      {isEditing ? (
                        <textarea
                          value={formData.address || ""}
                          onChange={(e) =>
                            handleInputChange("address", e.target.value)
                          }
                          rows={3}
                          className="w-full p-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none resize-none"
                        />
                      ) : (
                        <div className="flex items-start p-3 bg-gray-50 rounded-xl">
                          <MapPin
                            size={16}
                            className="text-gray-400 mr-2 mt-1 shrink-0"
                          />
                          <span className="text-gray-900">
                            {profile.address || "Not provided"}
                          </span>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        User Type
                      </label>
                      <div
                        className={`p-3 rounded-xl capitalize ${
                          profile.user_type === "cleaner"
                            ? "bg-teal-50 text-teal-700 border border-teal-200"
                            : "bg-blue-50 text-blue-700 border border-blue-200"
                        }`}
                      >
                        <div className="flex items-center">
                          <Sparkles size={16} className="mr-2" />
                          {profile.user_type}
                        </div>
                      </div>
                    </div>

                    {profile.user_type === "cleaner" && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Hourly Rate
                        </label>
                        {isEditing ? (
                          <input
                            type="number"
                            value={formData.hourly_rate || 0}
                            onChange={(e) =>
                              handleInputChange(
                                "hourly_rate",
                                parseFloat(e.target.value)
                              )
                            }
                            className="w-full p-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none"
                          />
                        ) : (
                          <p className="p-3 bg-gray-50 rounded-xl">
                            ${profile.hourly_rate}/hour
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {isEditing && (
                  <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Bio
                    </label>
                    <textarea
                      value={formData.bio || ""}
                      onChange={(e) => handleInputChange("bio", e.target.value)}
                      rows={4}
                      placeholder="Tell us about yourself..."
                      className="w-full p-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none resize-none"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Subscription Tab */}
            {activeTab === "subscription" && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-900">
                    Subscription Plan
                  </h2>
                  <Button onClick={() => router.push("/pricing")}>
                    Change Plan
                  </Button>
                </div>

                <div className="bg-linear-to-r from-teal-500 to-blue-600 rounded-xl p-6 text-white mb-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-2xl font-bold mb-2">Current Plan</h3>
                      <div className="flex items-center space-x-3">
                        {getSubscriptionBadge(
                          profile.subscription_type || "free"
                        )}
                        <span className="text-xl font-semibold">
                          {getSubscriptionPrice(
                            profile.subscription_type || "free"
                          )}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-teal-100">Status</p>
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                          profile.subscription_status === "active"
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {profile.subscription_status === "active"
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="text-center p-4 border border-gray-200 rounded-xl">
                    <div className="text-2xl font-bold text-gray-900">0</div>
                    <div className="text-sm text-gray-600">Bookings Made</div>
                  </div>
                  <div className="text-center p-4 border border-gray-200 rounded-xl">
                    <div className="text-2xl font-bold text-gray-900">$0</div>
                    <div className="text-sm text-gray-600">Total Spent</div>
                  </div>
                  <div className="text-center p-4 border border-gray-200 rounded-xl">
                    <div className="text-2xl font-bold text-gray-900">
                      {profile.created_at
                        ? new Date(profile.created_at).toLocaleDateString()
                        : "N/A"}
                    </div>
                    <div className="text-sm text-gray-600">Member Since</div>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">Plan Features</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      "Priority Customer Support",
                      "Advanced Booking Features",
                      "No Service Fees",
                      "Exclusive Deals",
                      "Cancel Anytime",
                      "Secure Payments",
                    ].map((feature, index) => (
                      <div key={index} className="flex items-center">
                        <div className="w-2 h-2 bg-teal-500 rounded-full mr-3"></div>
                        <span className="text-gray-700">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Billing Tab */}
            {activeTab === "billing" && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">
                  Billing & Payments
                </h2>

                <div className="space-y-6">
                  <div className="flex justify-between items-center p-4 border border-gray-200 rounded-xl">
                    <div>
                      <h3 className="font-semibold">Payment Method</h3>
                      <p className="text-sm text-gray-600">
                        No payment method on file
                      </p>
                    </div>
                    <Button variant="outline">Add Payment Method</Button>
                  </div>

                  <div className="border border-gray-200 rounded-xl">
                    <div className="p-4 border-b">
                      <h3 className="font-semibold">Billing History</h3>
                    </div>
                    <div className="p-8 text-center">
                      <CreditCard
                        size={48}
                        className="mx-auto text-gray-400 mb-4"
                      />
                      <p className="text-gray-600">
                        No billing history available
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === "notifications" && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">
                  Notification Preferences
                </h2>

                <div className="space-y-6">
                  {[
                    {
                      title: "Email Notifications",
                      description:
                        "Receive updates about your account and bookings",
                    },
                    {
                      title: "SMS Alerts",
                      description: "Get text messages for important updates",
                    },
                    {
                      title: "Push Notifications",
                      description: "Receive push notifications on your device",
                    },
                    {
                      title: "Marketing Emails",
                      description:
                        "Get updates about new features and promotions",
                    },
                  ].map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-xl"
                    >
                      <div>
                        <h3 className="font-semibold">{item.title}</h3>
                        <p className="text-sm text-gray-600">
                          {item.description}
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          defaultChecked
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-500"></div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Security Tab */}
            {activeTab === "security" && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">
                  Security Settings
                </h2>

                <div className="space-y-6">
                  <div className="p-4 border border-gray-200 rounded-xl">
                    <h3 className="font-semibold mb-2">Change Password</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Update your password to keep your account secure
                    </p>
                    <Button variant="outline">Change Password</Button>
                  </div>

                  <div className="p-4 border border-gray-200 rounded-xl">
                    <h3 className="font-semibold mb-2">
                      Two-Factor Authentication
                    </h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Add an extra layer of security to your account
                    </p>
                    <Button variant="outline">Enable 2FA</Button>
                  </div>

                  <div className="p-4 border border-red-200 rounded-xl bg-red-50">
                    <h3 className="font-semibold mb-2 text-red-800">
                      Danger Zone
                    </h3>
                    <p className="text-sm text-red-600 mb-4">
                      Once you delete your account, there is no going back.
                      Please be certain.
                    </p>
                    <Button
                      variant="outline"
                      className="border-red-300 text-red-700 hover:bg-red-100"
                    >
                      Delete Account
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountPage;
