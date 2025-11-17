"use client";

export default function ManageBillingButton(customerId) {
  const handleClick = async () => {
    const res = await fetch(
      "https://abbysparkle.loca.lt/api/stripe/create-billing-portal",
      {
        method: "POST",
        body: JSON.stringify({ customerId }),
      }
    );

    const data = await res.json();
    window.location.href = data.url;
  };

  return (
    <button
      className="px-6 py-3 bg-gray-800 text-white rounded-xl"
      onClick={handleClick}
    >
      Manage Billing
    </button>
  );
}
