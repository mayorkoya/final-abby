import { NextApiRequest, NextApiResponse } from 'next';
import Stripe from 'stripe';
import { supabase } from '@/lib/supabase/client';
import { buffer } from 'micro';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-10-29.clover',
});

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const sig = req.headers['stripe-signature'] as string;
  const buf = await buffer(req);

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      buf,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.error(`Webhook signature verification failed.`, err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutCompleted(session);
        break;

      case 'customer.subscription.created':
        const subscriptionCreated = event.data.object as Stripe.Subscription;
        await handleSubscriptionCreated(subscriptionCreated);
        break;

      case 'customer.subscription.updated':
        const subscriptionUpdated = event.data.object as Stripe.Subscription;
        await handleSubscriptionUpdated(subscriptionUpdated);
        break;

      case 'invoice.payment_succeeded':
        const invoice = event.data.object as Stripe.Invoice;
        await handlePaymentSucceeded(invoice);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error: any) {
    console.error('Webhook handler error:', error);
    res.status(500).json({ error: error.message });
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.userId;
  const subscriptionTier = session.metadata?.subscriptionTier;

  if (userId && subscriptionTier) {
    console.log('Updating user subscription after checkout:', userId, subscriptionTier);
    
    await supabase
      .from('profiles')
      .update({
        subscription_type: subscriptionTier,
        subscription_status: 'active',
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);
  }
}
console.log("PRICE ID:", process.env.NEXT_PUBLIC_PRICE_CUSTOMER_BASIC);
async function handleSubscriptionCreated(subscription: Stripe.Subscription) {
  const userId = subscription.metadata?.userId;
  const subscriptionTier = subscription.metadata?.subscriptionTier;

  if (userId && subscriptionTier) {
    console.log('Subscription created for user:', userId);
    
    await supabase
      .from('profiles')
      .update({
        subscription_type: subscriptionTier,
        subscription_status: 'active',
        stripe_subscription_id: subscription.id,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);
  }
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const userId = subscription.metadata?.userId;
  const subscriptionTier = subscription.metadata?.subscriptionTier;

  if (userId) {
    console.log('Subscription updated for user:', userId);
    
    const updates: any = {
      subscription_status: subscription.status ?? 'unknown',
      stripe_subscription_id: subscription.id,
      updated_at: new Date().toISOString(),
    };

    if (subscriptionTier) {
      updates.subscription_type = subscriptionTier;
    }

    await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId);
  }
}

async function handlePaymentSucceeded(invoice: Stripe.Invoice) {
  const subscriptionId = (invoice as any).subscription as string | undefined;
  
  if (!subscriptionId) {
    console.warn('Invoice has no subscription id, skipping:', invoice.id);
    return;
  }
  
  // Get subscription details
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const userId = subscription.metadata?.userId;

  if (userId) {
    console.log('Payment succeeded for user:', userId);
    
    // Update last payment date or other relevant fields
    await supabase
      .from('profiles')
      .update({
        subscription_status: 'active',
        last_payment_date: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);
  }
}