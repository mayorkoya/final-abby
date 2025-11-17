// Base Profile type with common properties
export interface BaseProfile {
  id: string
  email: string
  full_name: string
  user_type: 'customer' | 'cleaner'
  phone?: string
  avatar_url?: string
  address?: string
  created_at: string
  subscription_type: string
  stripe_customer_id?: string;
  hour_rate?: number;
  bio?: string;
  experience_years?: number;
  rating?: number;
  reviews_count?: number;
}

// export type SubscriptionTier = "basic" | "premium"

// Cleaner-specific properties
export interface CleanerProfile extends BaseProfile {
  user_type: 'cleaner'
  hourly_rate: number
  bio?: string
  experience_years?: number
  rating: number
  reviews_count: number
  id: string
}
export interface BookingWithCleaner {
  id: string;
  cleaner: CleanerProfile | null
}

// Customer-specific properties
export interface CustomerProfile extends BaseProfile {
  user_type: 'customer'
  // Customer-specific fields can be added here later
}

// Union type for Profile - can be either Cleaner or Customer
export type Profile = CleanerProfile | CustomerProfile

// Booking interface without relations
export interface Booking {
  id: string
  customer_id: string
  cleaner: CleanerProfile | null
  booking_date: string
  scheduled_date: string // Add this line
  booking_time: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' |'in_progress' | 'pending_payment'
  address: string
  duration_hours: number
  total_price: number
  special_instructions?: string
  customer_rating?: number
  cleaner_rating?: number
  created_at: string
}

export type PaymentMethod = "card" | "apple_pay" | "paypal"
// Separate interface for bookings with joined data
export interface BookingWithRelations extends Omit<Booking, 'customer' | 'cleaner'> {
  customer?: CustomerProfile
  cleaner?: CleanerProfile
  service_type: string
  rating: number
  payment_method: PaymentMethod
  review_comment: string
  location_lat?: number;
  location_lng?: number;

}

// Type guard to check if a profile is a cleaner
export function isCleaner(profile: any): profile is CleanerProfile {
  return profile?.user_type === 'cleaner';
}

// Type guard to check if a profile is a customer
export function isCustomer(profile: any): profile is CustomerProfile {
  return profile?.user_type === 'customer';
}

// Safe accessor functions for joined data
export function getCleanerFromBooking(booking: BookingWithRelations): CleanerProfile | undefined {
  return booking.cleaner && isCleaner(booking.cleaner) ? booking.cleaner : undefined;
}

export function getCustomerFromBooking(booking: BookingWithRelations): CustomerProfile | undefined {
  return booking.customer && isCustomer(booking.customer) ? booking.customer : undefined;
}

// Message interface
export interface Message {
  id: string
  sender_id: string
  receiver_id: string
  booking_id?: string
  message: string
  read: boolean
  created_at: string
}

// Review interface
export interface Review {
  id: string
  booking_id: string
  reviewer_id: string
  reviewee_id: string
  rating: number
  comment: string
  created_at: string
}

// Dashboard stats
export interface DashboardStats {
  totalBookings: number
  upcomingBookings: number
  completedBookings: number
  totalSpent: number
  favoriteCleaners?: CleanerProfile[]
  pendingPayments: number
}
// Types for cleaner data
export interface Service {
  name: string;
  description: string;
  price: string;
  icon: React.ComponentType<any>;
}

export interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Cleaner {
  id: number;
  name: string;
  rating: number;
  reviews: number;
  price: string;
  image: string;
  tags: string[];
  description: string;
  verified: boolean;
  backgroundChecked: boolean;
  services: Service[];
  about?: string;
  reviewList?: Review[];
}

interface CleanerProfilePageProps {
  cleaner: Cleaner;
  rating: string;
}