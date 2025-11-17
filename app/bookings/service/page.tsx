"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Clock, DollarSign, Check } from "lucide-react";

const ServiceSelectionPage = () => {
  const router = useRouter();
  const [selectedService, setSelectedService] = useState<string>("");

  const cleaningServices = [
    {
      id: "standard",
      name: "Standard Cleaning",
      description:
        "Basic cleaning including dusting, vacuuming, and bathroom sanitization",
      duration: 2,
      basePrice: 80,
      category: "standard",
      features: [
        "Dusting surfaces",
        "Vacuuming floors",
        "Bathroom sanitization",
        "Kitchen cleaning",
      ],
    },
    {
      id: "deep",
      name: "Deep Cleaning",
      description:
        "Thorough cleaning including hard-to-reach areas and detailed sanitization",
      duration: 4,
      basePrice: 180,
      category: "deep",
      features: [
        "Inside appliances",
        "Window cleaning",
        "Baseboard cleaning",
        "Detailed bathroom scrubbing",
      ],
    },
    {
      id: "move",
      name: "Move-in/Move-out",
      description: "Complete cleaning for moving situations",
      duration: 5,
      basePrice: 250,
      category: "move",
      features: [
        "Wall washing",
        "Inside cabinets",
        "Light fixtures",
        "Complete floor care",
      ],
    },
    {
      id: "eco",
      name: "Eco-Friendly Cleaning",
      description: "Green cleaning using environmentally friendly products",
      duration: 3,
      basePrice: 120,
      category: "eco",
      features: [
        "Non-toxic products",
        "Eco-friendly supplies",
        "Allergy-safe",
        "Sustainable practices",
      ],
    },
    {
      id: "office",
      name: "Office Cleaning",
      description: "Commercial cleaning for office spaces",
      duration: 3,
      basePrice: 150,
      category: "office",
      features: [
        "Desk sanitization",
        "Common areas",
        "Kitchenette cleaning",
        "Trash removal",
      ],
    },
  ];

  const handleServiceSelect = (serviceId: string) => {
    setSelectedService(serviceId);
  };

  const handleContinue = () => {
    if (selectedService) {
      const service = cleaningServices.find((s) => s.id === selectedService);
      router.push(
        `/bookings/schedule?service=${selectedService}&duration=${service?.duration}&price=${service?.basePrice}`
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="relative flex h-auto min-h-screen w-full flex-col">
        {/* Header */}
        <header className="flex items-center bg-white dark:bg-slate-800 p-4 justify-between sticky top-0 z-10 border-b border-slate-200 dark:border-slate-700">
          <button
            onClick={() => router.back()}
            className="flex items-center justify-center p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <ArrowLeft className="text-slate-700 dark:text-slate-200 w-6 h-6" />
          </button>
          <h1 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex-1 text-center">
            Choose Cleaning Service
          </h1>
          <div className="w-6"></div>
        </header>

        {/* Service Selection */}
        <div className="flex-1 p-4 space-y-4">
          {cleaningServices.map((service) => (
            <div
              key={service.id}
              onClick={() => handleServiceSelect(service.id)}
              className={`bg-white dark:bg-slate-800 rounded-2xl p-4 border-2 transition-all cursor-pointer ${
                selectedService === service.id
                  ? "border-teal-500 bg-teal-50 dark:bg-teal-900/20"
                  : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                    {service.name}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
                    {service.description}
                  </p>

                  <div className="flex items-center gap-4 mt-3">
                    <div className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-400">
                      <Clock className="w-4 h-4" />
                      {service.duration} hours
                    </div>
                    <div className="flex items-center gap-1 text-sm font-semibold text-teal-600 dark:text-teal-400">
                      <DollarSign className="w-4 h-4" />${service.basePrice}
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="flex flex-wrap gap-1">
                      {service.features.map((feature, index) => (
                        <span
                          key={index}
                          className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 px-2 py-1 rounded-full"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {selectedService === service.id && (
                  <div className="ml-4">
                    <Check className="w-6 h-6 text-teal-500" />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Continue Button */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <button
            onClick={handleContinue}
            disabled={!selectedService}
            className="w-full bg-linear-to-r from-teal-500 to-emerald-500 text-white font-semibold py-3 px-4 rounded-xl text-base h-12 flex items-center justify-center hover:from-teal-600 hover:to-emerald-600 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Continue to Schedule
          </button>
        </div>
      </div>
    </div>
  );
};

export default ServiceSelectionPage;
