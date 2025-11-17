// "use client";

// export default function ManageBillingButton({
//   customerId,
// }: {
//   customerId: string;
// }) {
//   const handleClick = async () => {
//     const res = await fetch("/api/create-billing-portal", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ customerId }),
//     });
//     const { url } = await res.json();
//     window.location.href = url;
//   };

//   return (
//     <button
//       onClick={handleClick}
//       className="bg-slate-200 text-slate-800 px-5 py-3 rounded-xl hover:bg-slate-300 transition"
//     >
//       Manage Billing
//     </button>
//   );
// }
"use client";
import React, { useState } from "react";

interface ManageBillingButtonProps {
  customerId: string;
}

const ManageBillingButton: React.FC<ManageBillingButtonProps> = ({
  customerId,
}) => {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/create-billing-portal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ customerId }),
      });

      const data = await res.json();

      if (res.ok) {
        // Redirect user to Stripe Billing Portal
        window.location.href = data.url;
      } else {
        console.error("Error creating billing portal session:", data.error);
        alert(data.error);
      }
    } catch (err) {
      console.error("Unexpected error:", err);
      alert("Something went wrong. Check the console.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
    >
      {loading ? "Loading..." : "Manage Billing"}
    </button>
  );
};

export default ManageBillingButton;
