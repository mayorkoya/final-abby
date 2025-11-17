import { supabase } from '@/lib/supabase/client'
import { NextRequest, NextResponse } from 'next/server'
// import { supabase } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { customer_id, cleaner_id, booking_date, booking_time, address, duration_hours, total_price, special_instructions } = body

    const { data, error } = await supabase
      .from('bookings')
      .insert([{
        customer_id,
        cleaner_id,
        booking_date,
        booking_time,
        address,
        duration_hours,
        total_price,
        special_instructions,
        status: 'pending'
      }])
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('user_id')
    const userType = searchParams.get('user_type')

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 })
    }

    let query = supabase
      .from('bookings')
      .select(`
        *,
        customer:profiles!bookings_customer_id_fkey(full_name, email, phone),
        cleaner:profiles!bookings_cleaner_id_fkey(full_name, email, phone)
      `)

    if (userType === 'customer') {
      query = query.eq('customer_id', userId)
    } else if (userType === 'cleaner') {
      query = query.eq('cleaner_id', userId)
    } else {
      query = query.or(`customer_id.eq.${userId},cleaner_id.eq.${userId}`)
    }

    const { data, error } = await query.order('booking_date', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}