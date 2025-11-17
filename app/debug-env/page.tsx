// app/debug-env/page.tsx
export default function DebugEnv() {
  return (
    <div className="p-8">
      <h1>Environment Variables Debug</h1>
      <pre>
        {JSON.stringify(
          {
            BASIC: process.env.NEXT_PUBLIC_PRICE_CUSTOMER_BASIC,
            PREMIUM: process.env.NEXT_PUBLIC_PRICE_CUSTOMER_PREMIUM,
            PRO: process.env.NEXT_PUBLIC_PRICE_CUSTOMER_PRO,
            BASE: process.env.NEXT_PUBLIC_PRICE_CLEANER_BASE,
            GRADED: process.env.NEXT_PUBLIC_PRICE_CLEANER_GRADED,
          },
          null,
          2
        )}
      </pre>
    </div>
  );
}
