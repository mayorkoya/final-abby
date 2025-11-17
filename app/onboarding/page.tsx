"use client";

import React, { useState, useEffect } from "react";
import { Camera, Sparkles, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { useAuth } from "../context/AuthContext";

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
}

const Onboarding = () => {
  const router = useRouter();
  const { loading, user, profile } = useAuth(); // Using profile from context
  const [currentStep, setCurrentStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageKey, setImageKey] = useState(0);

  // Initialize form data from context or defaults
  const [formData, setFormData] = useState<ProfileData>({
    id: user?.id || "",
    full_name: profile?.full_name || "",
    avatar_url: profile?.avatar_url || "",
    address: profile?.address || "",
    phone: profile?.phone || "",
    user_type: profile?.user_type || "customer",
    hourly_rate: (profile as any)?.hourly_rate ?? 20,
    bio: profile?.bio || "",
    email: user?.email || "",
  });

  const totalSteps = 2;

  // Update form data when profile context changes
  useEffect(() => {
    if (profile && user) {
      setFormData({
        id: user.id,
        full_name: profile.full_name || "",
        avatar_url: profile.avatar_url || "",
        address: profile.address || "",
        phone: profile.phone || "",
        user_type: profile.user_type || "customer",
        hourly_rate: (profile as any)?.hourly_rate ?? 20,
        bio: (profile as any)?.bio || "",
        email: user.email || "",
      });
    }
  }, [profile, user]);

  const handleInputChange = (
    field: keyof ProfileData,
    value: string | number
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const saveProfile = async (isComplete: boolean = true): Promise<boolean> => {
    setSaving(true);
    try {
      const { error } = await supabase.from("profiles").upsert({
        id: formData.id,
        full_name: formData.full_name,
        avatar_url: formData.avatar_url,
        address: formData.address,
        phone: formData.phone,
        user_type: formData.user_type,
        hourly_rate: formData.hourly_rate,
        bio: formData.bio,
        profile_complete: isComplete,
        updated_at: new Date().toISOString(),
      });

      if (error) throw error;
      console.log("Profile saved successfully");
      return true;
    } catch (error) {
      console.error("Error saving profile:", error);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleNext = async () => {
    if (currentStep === 1) {
      if (!formData.full_name.trim() || !formData.address.trim()) {
        alert("Please fill in all required fields");
        return;
      }
    }

    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      const success = await saveProfile(true);
      if (success) {
        // Refresh the page to get updated profile data
        router.refresh();
        router.push("/account");
      } else {
        alert("Failed to save profile. Please try again.");
      }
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
      if (!authUser) return;

      const fileExt = file.name.split(".").pop();
      const fileName = `${authUser.id}-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("avatars").getPublicUrl(fileName);

      setFormData((prev) => ({ ...prev, avatar_url: publicUrl }));
      setImageKey((prev) => prev + 1);
    } catch (error) {
      console.error(error);
      alert("Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  // Get avatar URL - use placeholder if none exists
  const getAvatarUrl = () => {
    if (formData.avatar_url) {
      return `${formData.avatar_url}?t=${imageKey}`;
    }
    // Return a placeholder avatar URL - you can replace this with your own
    return "/placeholder-avatar.png"; // Make sure this exists in your public folder
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-center">
              Update Your Profile
            </h2>
            <p className="text-gray-600 text-center">
              Keep your information up to date
            </p>

            <div className="flex justify-center mb-6">
              <div className="relative">
                <img
                  src={getAvatarUrl()}
                  alt="Avatar"
                  className="h-24 w-24 rounded-full object-cover border-4 border-white shadow"
                  onError={(e) => {
                    // Fallback if image fails to load
                    e.currentTarget.src = "/placeholder-avatar.png";
                  }}
                />
                <label className="absolute bottom-0 right-0 p-2 bg-teal-500 rounded-full cursor-pointer text-white hover:bg-teal-600 transition-colors">
                  <Camera size={16} />
                  <input
                    type="file"
                    className="hidden"
                    onChange={handleImageUpload}
                    accept="image/*"
                    disabled={uploading}
                  />
                </label>
                {uploading && (
                  <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    className="w-full p-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                    value={formData.full_name}
                    onChange={(e) =>
                      handleInputChange("full_name", e.target.value)
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    placeholder="Enter your phone number"
                    className="w-full p-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address / Service Area *
                </label>
                <textarea
                  placeholder="Enter your complete address"
                  className="w-full h-32 p-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none resize-none"
                  value={formData.address}
                  onChange={(e) => handleInputChange("address", e.target.value)}
                />
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                I am a:
              </label>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => handleInputChange("user_type", "customer")}
                  className={`flex-1 p-4 rounded-xl border-2 text-center transition ${
                    formData.user_type === "customer"
                      ? "border-teal-500 bg-teal-50 text-teal-700"
                      : "border-gray-300 bg-white text-gray-600 hover:border-teal-300"
                  }`}
                >
                  <User className="mx-auto mb-2" size={24} />
                  <span className="font-semibold">Customer</span>
                  <p className="text-sm mt-1">
                    I want to book cleaning services
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => handleInputChange("user_type", "cleaner")}
                  className={`flex-1 p-4 rounded-xl border-2 text-center transition ${
                    formData.user_type === "cleaner"
                      ? "border-teal-500 bg-teal-50 text-teal-700"
                      : "border-gray-300 bg-white text-gray-600 hover:border-teal-300"
                  }`}
                >
                  <Sparkles className="mx-auto mb-2" size={24} />
                  <span className="font-semibold">Cleaner</span>
                  <p className="text-sm mt-1">
                    I want to provide cleaning services
                  </p>
                </button>
              </div>
            </div>

            {formData.user_type === "cleaner" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Hourly Rate ($)
                </label>
                <input
                  type="number"
                  placeholder="Enter your hourly rate"
                  className="w-full p-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                  value={formData.hourly_rate}
                  onChange={(e) =>
                    handleInputChange(
                      "hourly_rate",
                      parseFloat(e.target.value) || 0
                    )
                  }
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bio (Optional)
              </label>
              <textarea
                placeholder="Tell us a bit about yourself..."
                className="w-full p-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none resize-none"
                rows={3}
                value={formData.bio}
                onChange={(e) => handleInputChange("bio", e.target.value)}
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="text-center space-y-6">
            <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto">
              <Sparkles className="w-8 h-8 text-teal-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              Profile Updated!
            </h2>
            <p className="text-gray-600 max-w-md mx-auto">
              Your profile has been successfully updated. You can always come
              back to make changes.
            </p>

            <div className="bg-gray-50 rounded-xl p-6 max-w-md mx-auto">
              <h3 className="font-semibold text-gray-900 mb-4">
                Profile Summary
              </h3>
              <div className="space-y-3 text-left">
                <div className="flex justify-between">
                  <span className="text-gray-600">Name:</span>
                  <span className="font-semibold">{formData.full_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Role:</span>
                  <span className="font-semibold capitalize">
                    {formData.user_type}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Email:</span>
                  <span className="font-semibold">{formData.email}</span>
                </div>
                {formData.user_type === "cleaner" && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Hourly Rate:</span>
                    <span className="font-semibold">
                      ${formData.hourly_rate}/hr
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-4 justify-center">
              <Button
                onClick={() => router.push("/account")}
                className="bg-teal-600 hover:bg-teal-700"
              >
                Go to Dashboard
              </Button>
              <Button onClick={() => setCurrentStep(1)} variant="outline">
                Edit Profile Again
              </Button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your profile...</p>
        </div>
      </div>
    );
  }

  // Redirect if not authenticated
  if (!user) {
    router.push("/auth/login");
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {currentStep === 1 ? "Update Your Profile" : "Profile Updated"}
          </h1>
          <p className="text-gray-600">
            {currentStep === 1
              ? "Keep your information current for the best experience"
              : "Your changes have been saved successfully"}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="flex justify-between items-center mb-8">
          {Array.from({ length: totalSteps }, (_, i) => i + 1).map((step) => (
            <React.Fragment key={step}>
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${
                  step <= currentStep
                    ? "bg-teal-500 border-teal-500 text-white"
                    : "bg-white border-gray-300 text-gray-500"
                }`}
              >
                {step}
              </div>
              {step < totalSteps && (
                <div
                  className={`flex-1 h-1 transition-colors ${
                    step < currentStep ? "bg-teal-500" : "bg-gray-300"
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Content Card */}
        <div className="bg-white rounded-2xl shadow-sm border p-6 md:p-8">
          {renderStepContent()}
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-6">
          {currentStep > 1 && (
            <Button variant="outline" onClick={handleBack}>
              Back
            </Button>
          )}

          {currentStep < totalSteps && (
            <Button
              onClick={handleNext}
              disabled={saving}
              className="ml-auto bg-teal-600 hover:bg-teal-700"
            >
              {saving ? "Saving..." : "Continue"}
            </Button>
          )}
        </div>

        {/* Skip option for returning users */}
        {currentStep === 1 && profile?.full_name && profile?.address && (
          <div className="text-center mt-4">
            <Button
              variant="ghost"
              onClick={() => router.push("/account")}
              className="text-gray-600 hover:text-gray-800"
            >
              Skip for now
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Onboarding;
