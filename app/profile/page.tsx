"use client";
import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  Edit,
  MapPin,
  Upload,
  User,
  Camera,
  Sparkles,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";

interface ProfileData {
  id: string;
  full_name: string;
  avatar_url: string;
  address: string;
  user_type: string;
  hourly_rate: number;
  bio: string;
  email: string;
}

const ProfilePage = () => {
  const router = useRouter();
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageKey, setImageKey] = useState(0);

  const [formData, setFormData] = useState<ProfileData>({
    id: "",
    full_name: "",
    avatar_url: "",
    address: "",
    user_type: "customer",
    hourly_rate: 25,
    bio: "",
    email: "",
  });

  const totalSteps = 2; // Reduced to just personal info and review

  useEffect(() => {
    checkProfileStatus();
  }, []);

  const checkProfileStatus = async () => {
    try {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) {
        router.push("/auth/login");
        return;
      }

      // Check if profile exists and is complete
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authUser.id)
        .single();

      if (error) {
        console.error("Error fetching profile:", error);
        setIsFirstTime(true);
        setFormData((prev) => ({
          ...prev,
          id: authUser.id,
          email: authUser.email || "",
        }));
      } else if (profile) {
        const isComplete = profile.full_name && profile.address;
        setIsFirstTime(!isComplete);

        setFormData({
          id: profile.id,
          full_name: profile.full_name || "",
          avatar_url: profile.avatar_url || "",
          address: profile.address || "",
          user_type: profile.user_type || "customer",
          hourly_rate: profile.hourly_rate || 25,
          bio: profile.bio || "",
          email: authUser.email || "",
        });
      }
    } catch (error) {
      console.error("Error checking profile status:", error);
      setIsFirstTime(true);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleBack = () => {
    if (isFirstTime) {
      if (currentStep > 1) {
        setCurrentStep(currentStep - 1);
      } else {
        router.back();
      }
    } else {
      router.back();
    }
  };

  const saveProfile = async (isComplete: boolean = true) => {
    setSaving(true);
    try {
      const { error } = await supabase.from("profiles").upsert({
        ...formData,
        profile_complete: isComplete,
        updated_at: new Date().toISOString(),
      });

      if (error) throw error;
      return true;
    } catch (error) {
      console.error("Error saving profile:", error);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleNext = async () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      const success = await saveProfile(true);
      if (success) {
        setIsFirstTime(false);
        router.push("/dashboard");
      } else {
        alert("Failed to save profile. Please try again.");
      }
    }
  };

  const handleSaveProfile = async () => {
    const success = await saveProfile(true);
    if (success) {
      setIsEditing(false);
      alert("Profile updated successfully!");
    } else {
      alert("Failed to update profile. Please try again.");
    }
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (!authUser) {
        alert("Please log in to upload images");
        return;
      }

      // File validation
      if (!file.type.startsWith("image/")) {
        alert("Please select an image file (JPEG, PNG, GIF, etc.)");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5MB");
        return;
      }

      console.log("Starting upload for user:", authUser.id);

      // Create unique file name
      const fileExt = file.name.split(".").pop();
      const fileName = `${authUser.id}-${Date.now()}.${fileExt}`;

      console.log("Uploading file:", fileName);

      // Upload to storage - using simple approach without folders
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(fileName, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        console.error("Upload error:", uploadError);

        // If file exists, try with a different name
        if (uploadError.message?.includes("exists")) {
          const newFileName = `${authUser.id}-${Date.now()}-${Math.random()
            .toString(36)
            .substring(2, 9)}.${fileExt}`;
          console.log("Retrying with new filename:", newFileName);

          const { error: retryError } = await supabase.storage
            .from("avatars")
            .upload(newFileName, file);

          if (retryError) {
            throw retryError;
          }

          await updateProfileWithAvatar(newFileName, authUser.id);
          return;
        }
        throw uploadError;
      }

      console.log("Upload successful");

      // Update profile with the new image
      await updateProfileWithAvatar(fileName, authUser.id);
    } catch (error: any) {
      console.error("Error uploading image:", error);

      // More specific error messages
      if (error?.message?.includes("not found")) {
        alert("Storage bucket not found. Please contact support.");
      } else if (error?.message?.includes("JWT")) {
        alert("Authentication error. Please try logging in again.");
      } else if (error?.message?.includes("row-level security")) {
        alert("Storage permissions issue. Please contact support.");
      } else {
        alert("Failed to upload image. Please try again.");
      }
    } finally {
      setUploading(false);
    }
  };

  const updateProfileWithAvatar = async (fileName: string, userId: string) => {
    try {
      // Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from("avatars").getPublicUrl(fileName);

      console.log("Generated public URL:", publicUrl);

      // Test if the image is accessible
      const img = new Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = publicUrl;
      });

      console.log("Image is accessible, updating profile...");

      // Update the database
      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          avatar_url: publicUrl,
          updated_at: new Date().toISOString(),
        })
        .eq("id", userId);

      if (updateError) {
        console.error("Database update error:", updateError);
        throw updateError;
      }

      // Update local state
      setFormData((prev) => ({
        ...prev,
        avatar_url: publicUrl,
      }));

      setImageKey((prev) => prev + 1);
      console.log("Profile updated successfully with new avatar");
      alert("Profile picture updated successfully!");
    } catch (error) {
      console.error("Error in updateProfileWithAvatar:", error);
      throw error;
    }
  };

  const renderProgressBar = () => {
    return (
      <div className="flex w-full flex-row items-center justify-center gap-2 py-6">
        {Array.from({ length: totalSteps }, (_, index) => (
          <div
            key={index}
            className={`h-2 w-8 rounded-full transition-all duration-300 ${
              index + 1 <= currentStep
                ? "bg-gradient-to-r from-teal-500 to-emerald-500"
                : "bg-slate-200 dark:bg-slate-700"
            }`}
          ></div>
        ))}
      </div>
    );
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-r from-teal-500 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-3">
                Welcome to Sparkle Clean!
              </h1>
              <p className="text-slate-600 dark:text-slate-300 text-lg">
                Let's set up your profile to get started
              </p>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-sm border border-slate-200 dark:border-slate-700">
              <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">
                Personal Information
              </h2>
              <p className="text-slate-600 dark:text-slate-300 mb-6">
                Let's start with the basics. This information helps build trust
                with other users.
              </p>

              {/* Profile Picture Section */}
              <div className="flex justify-center mb-8">
                <div className="text-center">
                  <div className="relative inline-block">
                    {formData.avatar_url ? (
                      <img
                        src={`${formData.avatar_url}?t=${imageKey}`}
                        alt="Profile"
                        className="h-32 w-32 rounded-2xl object-cover border-4 border-white dark:border-slate-800 shadow-lg"
                        onError={(e) => {
                          // If image fails to load, hide it and show placeholder
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="h-32 w-32 rounded-2xl border-4 border-white dark:border-slate-800 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 shadow-lg flex items-center justify-center">
                        <User className="w-12 h-12 text-slate-400" />
                      </div>
                    )}
                    <label
                      htmlFor="profile-upload"
                      className={`absolute bottom-2 right-2 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 text-white cursor-pointer hover:from-teal-600 hover:to-emerald-600 transition-all shadow-lg border-2 border-white dark:border-slate-800 ${
                        uploading ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                    >
                      {uploading ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      ) : (
                        <Camera className="w-5 h-5" />
                      )}
                      <input
                        id="profile-upload"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageUpload}
                        disabled={uploading}
                      />
                    </label>
                  </div>
                  <p className="text-slate-800 dark:text-slate-100 text-lg font-semibold mt-4">
                    {formData.avatar_url
                      ? "Update Profile Picture"
                      : "Add Profile Picture"}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300 text-sm">
                    {uploading ? "Uploading..." : "Click the camera to upload"}
                  </p>
                </div>
              </div>

              {/* Form Fields */}
              <div className="grid gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">
                    Full Name *
                  </label>
                  <input
                    className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 text-slate-800 dark:text-slate-200 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/20 focus:outline-none transition-all"
                    placeholder="e.g., Jane Doe"
                    type="text"
                    value={formData.full_name}
                    onChange={(e) =>
                      handleInputChange("full_name", e.target.value)
                    }
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">
                    I am a *
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => handleInputChange("user_type", "customer")}
                      className={`p-4 rounded-2xl border-2 text-center transition-all ${
                        formData.user_type === "customer"
                          ? "border-teal-500 bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300"
                          : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300"
                      }`}
                    >
                      <User className="w-6 h-6 mx-auto mb-2" />
                      <span className="font-semibold">Customer</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInputChange("user_type", "cleaner")}
                      className={`p-4 rounded-2xl border-2 text-center transition-all ${
                        formData.user_type === "cleaner"
                          ? "border-teal-500 bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300"
                          : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300"
                      }`}
                    >
                      <Sparkles className="w-6 h-6 mx-auto mb-2" />
                      <span className="font-semibold">Cleaner</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">
                    Address / Service Area *
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input
                      className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 pl-12 text-slate-800 dark:text-slate-200 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/20 focus:outline-none transition-all"
                      placeholder="e.g., 123 Main St, San Francisco, CA"
                      type="text"
                      value={formData.address}
                      onChange={(e) =>
                        handleInputChange("address", e.target.value)
                      }
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">
                    Bio
                  </label>
                  <textarea
                    className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 text-slate-800 dark:text-slate-200 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/20 focus:outline-none transition-all resize-none"
                    placeholder="Tell us about yourself, your experience, or what you're looking for..."
                    rows={4}
                    value={formData.bio}
                    onChange={(e) => handleInputChange("bio", e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-r from-teal-500 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-3">
                Ready to Get Started!
              </h1>
              <p className="text-slate-600 dark:text-slate-300 text-lg">
                Your profile is complete and ready to use
              </p>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-sm border border-slate-200 dark:border-slate-700">
              <div className="text-center mb-8">
                <div className="relative inline-block mb-6">
                  {formData.avatar_url ? (
                    <img
                      src={`${formData.avatar_url}?t=${imageKey}`}
                      alt="Profile"
                      className="h-24 w-24 rounded-2xl object-cover border-4 border-white dark:border-slate-800 shadow-lg mx-auto"
                    />
                  ) : (
                    <div className="h-24 w-24 rounded-2xl border-4 border-white dark:border-slate-800 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 shadow-lg flex items-center justify-center mx-auto">
                      <User className="w-10 h-10 text-slate-400" />
                    </div>
                  )}
                </div>

                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">
                  {formData.full_name}
                </h2>
                <p className="text-slate-600 dark:text-slate-400 capitalize mb-4">
                  {formData.user_type} • {formData.address}
                </p>
                {formData.bio && (
                  <p className="text-slate-600 dark:text-slate-400 text-lg italic">
                    "{formData.bio}"
                  </p>
                )}
              </div>

              <div className="bg-gradient-to-r from-teal-50 to-emerald-50 dark:from-teal-900/20 dark:to-emerald-900/20 rounded-2xl p-6 border border-teal-200 dark:border-teal-800">
                <div className="text-center">
                  <h3 className="font-semibold text-teal-800 dark:text-teal-300 text-lg mb-2">
                    🎉 Profile Complete!
                  </h3>
                  <p className="text-teal-700 dark:text-teal-400">
                    You're all set to start using Sparkle Clean. You can always
                    update your profile later in settings.
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const renderProfileView = () => {
    if (loading) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto"></div>
            <p className="mt-4 text-slate-600 dark:text-slate-400">
              Loading your profile...
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
        <div className="max-w-4xl mx-auto px-4 py-6">
          {/* Header */}
          <div className="flex items-center justify-center mb-8">
            <button
              onClick={() => router.back()}
              className=" absolute top2 left-4 p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            >
              <ArrowLeft size={20} />
            </button>

            <div className="text-center">
              <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                My Profile
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                Manage your personal information
              </p>
            </div>
          </div>

          {/* Main Profile Card */}
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-sm border border-slate-200 dark:border-slate-700">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
              {/* Profile Image Section */}
              <div className="text-center">
                <div className="relative inline-block">
                  {formData.avatar_url ? (
                    <img
                      src={`${formData.avatar_url}?t=${imageKey}`}
                      alt="Profile"
                      className="h-32 w-32 rounded-2xl object-cover border-4 border-white dark:border-slate-800 shadow-lg"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="h-32 w-32 rounded-2xl border-4 border-white dark:border-slate-800 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 shadow-lg flex items-center justify-center">
                      <User className="w-16 h-16 text-slate-400" />
                    </div>
                  )}
                  {isEditing && (
                    <label
                      htmlFor="profile-upload-edit"
                      className={`absolute -bottom-2 -right-2 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 text-white cursor-pointer hover:from-teal-600 hover:to-emerald-600 transition-all shadow-lg border-2 border-white dark:border-slate-800 ${
                        uploading ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                    >
                      {uploading ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      ) : (
                        <Camera className="w-4 h-4" />
                      )}
                      <input
                        id="profile-upload-edit"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageUpload}
                        disabled={uploading}
                      />
                    </label>
                  )}
                </div>
                {isEditing && (
                  <p className="text-slate-600 dark:text-slate-400 text-sm mt-3">
                    {uploading ? "Uploading..." : "Click to change photo"}
                  </p>
                )}
              </div>

              {/* Profile Information */}
              <div className="flex-1 space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">
                    {isEditing ? (
                      <input
                        className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 text-slate-800 dark:text-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none transition-all text-2xl font-bold"
                        value={formData.full_name}
                        onChange={(e) =>
                          handleInputChange("full_name", e.target.value)
                        }
                        placeholder="Your Name"
                      />
                    ) : (
                      formData.full_name || "No Name Set"
                    )}
                  </h2>
                  <div className="flex items-center gap-4 text-slate-600 dark:text-slate-400">
                    <span className="capitalize">{formData.user_type}</span>
                    <span>•</span>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {isEditing ? (
                        <input
                          className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 text-slate-800 dark:text-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none transition-all"
                          value={formData.address}
                          onChange={(e) =>
                            handleInputChange("address", e.target.value)
                          }
                          placeholder="Your Address"
                        />
                      ) : (
                        <span>{formData.address || "No address set"}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-600 dark:text-slate-400 mb-2">
                    Email
                  </label>
                  <p className="text-slate-800 dark:text-slate-100 text-lg">
                    {formData.email}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-600 dark:text-slate-400 mb-2">
                    Bio
                  </label>
                  {isEditing ? (
                    <textarea
                      className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 text-slate-800 dark:text-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none transition-all resize-none"
                      rows={3}
                      value={formData.bio}
                      onChange={(e) => handleInputChange("bio", e.target.value)}
                      placeholder="Tell us about yourself..."
                    />
                  ) : (
                    <p className="text-slate-800 dark:text-slate-100">
                      {formData.bio || "No bio yet"}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 text-white hover:from-teal-600 hover:to-emerald-600 transition-all shadow-lg"
                >
                  <Edit className="w-10 h-5" />
                  <span className="font-semibold">
                    {isEditing ? "Cancel" : "Edit Profile"}
                  </span>
                </button>

                {/* Save Button for Edit Mode */}
                {isEditing && (
                  <div className="flex gap-4 pt-4">
                    <button
                      onClick={() => setIsEditing(false)}
                      className="px-6 py-3 rounded-2xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-2 border-slate-200 dark:border-slate-700 font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveProfile}
                      disabled={saving}
                      className="px-6 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-semibold hover:from-teal-600 hover:to-emerald-600 transition-all shadow-lg disabled:opacity-50"
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const getNextButtonText = () => {
    if (currentStep === totalSteps) {
      return saving ? "Completing..." : "Get Started";
    }
    return "Continue";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto"></div>
          <p className="mt-4 text-slate-600 dark:text-slate-400">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  // First-time setup flow
  if (isFirstTime) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-teal-50 dark:from-slate-900 dark:to-teal-900">
        <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
          {/* Header */}
          <div className="flex items-center p-6 justify-between">
            <button
              onClick={handleBack}
              className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 backdrop-blur-sm hover:bg-white dark:hover:bg-slate-800 transition-all shadow-sm border border-slate-200 dark:border-slate-700"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-semibold">
                {currentStep === 1 ? "Cancel" : "Back"}
              </span>
            </button>

            <div className="text-center">
              <div className="flex items-center gap-2 justify-center">
                <Sparkles className="w-6 h-6 text-teal-500" />
                <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                  Sparkle Clean
                </h1>
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Profile Setup
              </p>
            </div>

            <div className="w-20"></div>
          </div>

          {/* Progress Bar */}
          {renderProgressBar()}

          {/* Main Content */}
          <main className="flex-1 px-4 pb-32">{renderStepContent()}</main>

          {/* Footer Buttons */}
          <div className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-lg border-t border-slate-200 dark:border-slate-700 p-6">
            <div className="max-w-2xl mx-auto">
              <div className="flex items-center gap-4">
                <button
                  onClick={handleBack}
                  className="flex-1 px-6 py-4 rounded-2xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-2 border-slate-200 dark:border-slate-700 font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all shadow-sm"
                >
                  <span>{currentStep === 1 ? "Cancel" : "Back"}</span>
                </button>
                <button
                  onClick={handleNext}
                  disabled={
                    saving ||
                    (currentStep === 1 &&
                      (!formData.full_name || !formData.address))
                  }
                  className="flex-1 px-6 py-4 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-semibold hover:from-teal-600 hover:to-emerald-600 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <span>{getNextButtonText()}</span>
                  {saving && (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Return the main profile view for returning users
  return renderProfileView();
};

export default ProfilePage;
