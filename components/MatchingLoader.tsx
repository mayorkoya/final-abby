"use client";

import React from "react";
import { Loader2 } from "lucide-react"; // Lucide loader icon

interface SpinnerProps {
  size?: number; // Icon size in pixels
  color?: string; // Tailwind color class for icon
}

const Spinner: React.FC<SpinnerProps> = ({
  size = 40,
  color = "text-teal-500",
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <Loader2
        className={`animate-spin ${color}`}
        style={{ width: size, height: size }}
      />
    </div>
  );
};

export default Spinner;
