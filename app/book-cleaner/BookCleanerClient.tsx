// app/book-cleaner/BookCleanerClient.tsx
"use client";

import { useSearchParams } from "next/navigation";
import React, { Suspense } from "react";

export default function BookCleanerClient() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <BookCleanerInner />
    </Suspense>
  );
}

function BookCleanerInner() {
  const searchParams = useSearchParams();
  const cleanerId = searchParams.get("cleanerId");

  return <p>Booking for cleaner ID: {cleanerId}</p>;
}
