import React, { useState } from "react";
import {
  useStripe,
  useElements,
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
} from "@stripe/react-stripe-js";

interface StripeCardFormProps {
  clientSecret: string;
  onPaymentSuccess: (paymentIntentId: string) => void;
  onPaymentError: (error: string) => void;
  amount: number;
  currency?: string;
}

const StripeCardForm: React.FC<StripeCardFormProps> = ({
  clientSecret,
  onPaymentSuccess,
  onPaymentError,
  amount,
  currency = "usd",
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [cardComplete, setCardComplete] = useState({
    cardNumber: false,
    cardExpiry: false,
    cardCvc: false,
  });

  const cardElementOptions = {
    style: {
      base: {
        fontSize: "16px",
        color: "#424770",
        "::placeholder": {
          color: "#aab7c4",
        },
        padding: "10px 12px",
      },
    },
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      onPaymentError("Stripe not loaded");
      return;
    }
    console.log("Client Secret in handleSubmit:", clientSecret);
    setProcessing(true);

    const cardNumber = elements.getElement(CardNumberElement);
    if (!cardNumber) {
      onPaymentError("Card element not found");
      setProcessing(false);
      return;
    }

    try {
      const { error, paymentIntent } = await stripe.confirmCardPayment(
        clientSecret,
        {
          payment_method: {
            card: cardNumber,
            billing_details: {
              name: "Customer Name",
            },
          },
        }
      );

      if (error) {
        onPaymentError(error.message || "Payment failed");
      } else if (paymentIntent) {
        onPaymentSuccess(paymentIntent.id);
      }
    } catch (error: any) {
      onPaymentError(error.message || "An unexpected error occurred");
    } finally {
      setProcessing(false);
    }
  };

  const isFormComplete =
    cardComplete.cardNumber && cardComplete.cardExpiry && cardComplete.cardCvc;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Card Number
          </label>
          <div className="p-3 border border-gray-300 rounded-lg focus-within:ring-2 focus-within:ring-teal-500 focus-within:border-teal-500">
            <CardNumberElement
              options={cardElementOptions}
              onChange={(e) =>
                setCardComplete((prev) => ({ ...prev, cardNumber: e.complete }))
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Expiry Date
            </label>
            <div className="p-3 border border-gray-300 rounded-lg focus-within:ring-2 focus-within:ring-teal-500 focus-within:border-teal-500">
              <CardExpiryElement
                options={cardElementOptions}
                onChange={(e) =>
                  setCardComplete((prev) => ({
                    ...prev,
                    cardExpiry: e.complete,
                  }))
                }
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              CVC
            </label>
            <div className="p-3 border border-gray-300 rounded-lg focus-within:ring-2 focus-within:ring-teal-500 focus-within:border-teal-500">
              <CardCvcElement
                options={cardElementOptions}
                onChange={(e) =>
                  setCardComplete((prev) => ({ ...prev, cardCvc: e.complete }))
                }
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 p-4 rounded-lg">
        <div className="flex justify-between items-center mb-2">
          <span className="text-gray-600">Total:</span>
          <span className="text-lg font-semibold">
            ${(amount / 100).toFixed(2)} {currency.toUpperCase()}
          </span>
        </div>
      </div>

      <button
        type="submit"
        disabled={!stripe || !isFormComplete || processing}
        className="w-full bg-teal-500 text-white py-3 px-4 rounded-lg font-semibold hover:bg-teal-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
      >
        {processing ? "Processing..." : `Pay $${(amount / 100).toFixed(2)}`}
      </button>

      <p className="text-xs text-gray-500 text-center">
        Your payment details are secured with Stripe and never stored on our
        servers.
      </p>
    </form>
  );
};

export default StripeCardForm;
