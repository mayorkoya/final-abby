import { Crown, Star, User } from "lucide-react";

export const services = [
  {
    id: "standard",
    name: "Standard Cleaning",
    duration: 2,
    basePrice: 80,
    description: "Basic cleaning for regular maintenance",
  },
  {
    id: "deep",
    name: "Deep Cleaning",
    duration: 4,
    basePrice: 160,
    description: "Thorough cleaning for all areas",
  },
  {
    id: "move",
    name: "Move-in/Move-out",
    duration: 5,
    basePrice: 200,
    description: "Complete cleaning for moving",
  },
  {
    id: "eco",
    name: "Eco-Friendly Cleaning",
    duration: 2,
    basePrice: 90,
    description: "Environmentally friendly products",
  },
  {
    id: "office",
    name: "Office Cleaning",
    duration: 3,
    basePrice: 120,
    description: "Commercial space cleaning",
  },
];

export const CustomerTierDescription =[
                {
                  tier: "free",
                  title: "Free",
                  icon: User,
                  price: "$0/month",
                  features: [
                    "Limited access",
                    "Community support",
                  ],
                },
                {
                  tier: "basic",
                  title: "Basic",
                  icon: Star,
                  price: "$19.99/month",
                  features: [
                    "All basic features",
                    "Priority support",
                    "Advanced analytics",
                  ],
                },
                {
                  tier: "premium",
                  title: "Premium",
                  icon: Crown,
                  price: "$39.99/month",
                  features: [
                    "All features",
                    "24/7 support",
                    "Custom integrations",
                    "API access",
                  ],
                },
                {
                  tier: "pro",
                  title: "Pro",
                  icon: Crown,
                  price: "$39.99/month",
                  features: [
                    "All features",
                    "24/7 support",
                    "Custom integrations",
                    "API access",
                  ],
                },
]
export const CleanerTierDescription =[
                {
                  tier: "regular",
                  title: "Regular",
                  icon: Star,
                  price: "$19.99/month",
                  features: [
                    "All basic features",
                    "Priority support",
                    "Advanced analytics",
                  ],
                },
                {
                  tier: "graded",
                  title: "Graded",
                  icon: Crown,
                  price: "$39.99/month",
                  features: [
                    "All features",
                    "24/7 support",
                    "Custom integrations",
                    "API access",
                  ],
                }
]