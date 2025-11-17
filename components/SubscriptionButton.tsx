"use client";

type SubscribeButtonProps = {
  customerId: string;
  tier:
    | "customer basic"
    | "customer premium"
    | "customer pro"
    | "cleaner basic"
    | "cleaner premium";
};

export default function SubscribeButton({
  customerId,
  tier,
}: SubscribeButtonProps) {
  const handleSubscribe = async () => {
    const res = await fetch(
      "https://abbysparkle.loca.lt/api/stripe/create-checkout-session",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerId, tier }),
      }
    );
    if (!res.ok) {
      const text = await res.text();
      console.error("Fetch failed:", text);
      return;
    }

    const data = await res.json();
    window.location.href = data.url;
  };
  console.log(tier);
  return (
    <button
      onClick={handleSubscribe}
      className="px-6 py-3 bg-black text-white rounded-xl"
    >
      Subscribe
    </button>
  );
}
