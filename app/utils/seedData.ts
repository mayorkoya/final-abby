export const seedData = {
  profiles: [
    {
      id: 'cleaner1',
      email: 'sarah.cleaner@email.com',
      full_name: 'Sarah Johnson',
      user_type: 'cleaner',
      phone: '+1234567890',
      hourly_rate: 30,
      bio: 'Professional cleaner with 5 years experience. Specialized in deep cleaning and eco-friendly products.',
      experience_years: 5,
      address: '123 Green St, Boston, MA'
    },
    {
      id: 'cleaner2', 
      email: 'mike.cleaner@email.com',
      full_name: 'Mike Chen',
      user_type: 'cleaner',
      phone: '+1234567891',
      hourly_rate: 28,
      bio: 'Detail-oriented cleaner focusing on kitchen and bathroom sanitation. Available weekdays.',
      experience_years: 3,
      address: '456 Oak Ave, Boston, MA'
    },
    {
      id: 'customer1',
      email: 'john.doe@email.com',
      full_name: 'John Doe',
      user_type: 'customer',
      phone: '+1234567892',
      address: '101 Main St, Boston, MA'
    }
  ],
  bookings: [
    {
      id: 'booking1',
      customer_id: 'customer1',
      cleaner_id: 'cleaner1',
      booking_date: '2024-01-15',
      booking_time: '10:00',
      status: 'completed',
      address: '101 Main St, Boston, MA',
      duration_hours: 3,
      total_price: 90,
      special_instructions: 'Please focus on kitchen and bathrooms'
    }
  ]
}