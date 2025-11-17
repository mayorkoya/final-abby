"use client";

import { getCoordinatesFromAddress } from "@/lib/google/geaocode";
import Image from "next/image";
import { useEffect, useState } from "react";

export default function AddressMap({ address }: { address: string }) {
  const [mapUrl, setMapUrl] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null
  );

  useEffect(() => {
    const fetchMap = async () => {
      try {
        const { lat, lng } = await getCoordinatesFromAddress(address);
        setCoords({ lat, lng });

        const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
        const staticMapUrl = `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=15&size=600x300&markers=color:red%7C${lat},${lng}&key=${apiKey}`;
        setMapUrl(staticMapUrl);
      } catch (err) {
        console.error(err);
      }
    };

    if (address) fetchMap();
  }, [address]);

  // ✅ Make sure coords and mapUrl are loaded before rendering
  if (!mapUrl || !coords) return <p>Loading map...</p>;

  // Create Google Maps link only when coords exist
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;

  return (
    <a href={mapsLink} target="_blank" rel="noopener noreferrer">
      <p className="mb-2 text-bold">Navigate to Job</p>
      <Image
        src={mapUrl}
        alt={`Map of ${address}`}
        width={600}
        height={300}
        loading="eager"
        className=" shadow-md transition-transform"
      />
    </a>
  );
}
