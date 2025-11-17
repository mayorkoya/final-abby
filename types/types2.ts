// types/subscription.ts
import { LucideIcon } from 'lucide-react';
import { Star, Zap, Crown, Building } from 'lucide-react';

export type SubscriptionTier = 'free'|'basic' | 'premium' | 'pro' | 'regular' | 'graded';
export type SubscriptionStatus = 'active' | 'canceled' | 'past_due' | 'incomplete' | 'trialing';
export type BillingInterval = 'month' | 'year';

export interface SubscriptionFeature {
  name: string;
  included: boolean;
  tooltip?: string;
}

export interface SubscriptionPlan {
  tier: SubscriptionTier;
  name: string;
  description: string;
  price: {
    monthly: number;
    yearly?: number;
  };
  stripePriceId: {
    monthly: string;
    yearly?: string;
  };
  features: SubscriptionFeature[];
  mostPopular: boolean;
  icon: LucideIcon;
  limits: {
    monthlyBookings: number;
    maxCleaners?: number;
    supportResponseTime: string;
    recurringBookings: boolean;
    priorityScheduling: boolean;
  };
  badge?: string;
}

export interface UserSubscription {
  id: string;
  tier: SubscriptionTier;
  status: SubscriptionStatus;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  stripeSubscriptionId?: string;
  stripeCustomerId?: string;
}

// Constants for subscription plans
// export const SUBSCRIPTION_PLANS: Record<SubscriptionTier, SubscriptionPlan> = {
//   basic: {
//     tier: 'free',
//     name: 'Free',
//     description: 'Great for regular cleaning schedules',
//     price: { monthly: 1999 }, // in cents
//     stripePriceId: { monthly: process.env.NEXT_PUBLIC_STRIPE_BASIC_PRICE_ID! },
//     features: [
//       { name: 'Up to 8 bookings per month', included: true },
//       { name: 'Priority support', included: true },
//       { name: 'Advanced cleaner matching', included: true },
//       { name: '4-hour response time', included: true },
//       { name: 'Recurring bookings', included: true },
//       { name: 'No booking fees', included: true },
//       { name: 'Dedicated support', included: false },
//     ],
//     mostPopular: true,
//     icon: Zap,
//     limits: {
//       monthlyBookings: 8,
//       supportResponseTime: '4 hours',
//       recurringBookings: true,
//       priorityScheduling: false,
//     },
//     badge: 'free',
//   },
//   basic: {
//     tier: 'basic',
//     name: 'Basic',
//     description: 'Great for regular cleaning schedules',
//     price: { monthly: 1999 }, // in cents
//     stripePriceId: { monthly: process.env.NEXT_PUBLIC_STRIPE_BASIC_PRICE_ID! },
//     features: [
//       { name: 'Up to 8 bookings per month', included: true },
//       { name: 'Priority support', included: true },
//       { name: 'Advanced cleaner matching', included: true },
//       { name: '4-hour response time', included: true },
//       { name: 'Recurring bookings', included: true },
//       { name: 'No booking fees', included: true },
//       { name: 'Dedicated support', included: false },
//     ],
//     mostPopular: true,
//     icon: Zap,
//     limits: {
//       monthlyBookings: 8,
//       supportResponseTime: '4 hours',
//       recurringBookings: true,
//       priorityScheduling: false,
//     },
//     badge: 'Most Popular',
//   },
//   premium: {
//     tier: 'premium',
//     name: 'Premium',
//     description: 'Best for busy households and businesses',
//     price: { monthly: 3999 }, // in cents
//     stripePriceId: { monthly: process.env.NEXT_PUBLIC_STRIPE_PREMIUM_PRICE_ID! },
//     features: [
//       { name: 'Unlimited bookings', included: true },
//       { name: '24/7 premium support', included: true },
//       { name: 'Dedicated cleaner matching', included: true },
//       { name: '1-hour response time', included: true },
//       { name: 'Recurring bookings', included: true },
//       { name: 'No booking fees', included: true },
//       { name: 'Priority scheduling', included: true },
//       { name: 'Quality guarantee', included: true },
//     ],
//     mostPopular: false,
//     icon: Crown,
//     limits: {
//       monthlyBookings: -1, // -1 for unlimited
//       supportResponseTime: '1 hour',
//       recurringBookings: true,
//       priorityScheduling: true,
//     },
//     badge: 'Best Value',
//   },
 
// };

// // Helper functions
// export function canUserBook(usersSubscription: UserSubscription, bookedThisMonth: number): boolean {
//   const plan = SUBSCRIPTION_PLANS[usersSubscription.tier];
  
//   if (plan.limits.monthlyBookings === -1) return true; // Unlimited
  
//   return bookedThisMonth < plan.limits.monthlyBookings;
// }

// export function getRemainingBookings(usersSubscription: UserSubscription, bookedThisMonth: number): number {
//   const plan = SUBSCRIPTION_PLANS[usersSubscription.tier];
  
//   if (plan.limits.monthlyBookings === -1) return Infinity;
  
//   return Math.max(0, plan.limits.monthlyBookings - bookedThisMonth);
// }