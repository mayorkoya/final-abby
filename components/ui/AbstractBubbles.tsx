"use client";

import { motion } from "framer-motion";

export default function AbstractBubbles() {
  return (
    <motion.div
      className="relative aspect-square w-48 md:w-72 rounded-full overflow-hidden flex items-center justify-center"
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 1.2, ease: "easeOut" }}
    >
      {/* Iridescent Gradient Background */}
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_30%,#fef3c7_0%,#bfdbfe_30%,#a5b4fc_60%,#f5d0fe_90%)] opacity-80 blur-sm" />

      {/* Soft floating highlight shimmer */}
      <motion.div
        className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_40%_30%,rgba(255,255,255,0.7)_0%,transparent_70%)]"
        animate={{
          x: ["-10%", "10%", "-10%"],
          y: ["-5%", "5%", "-5%"],
        }}
        transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
      />

      {/* Overlapping soap bubbles */}
      <motion.svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 200 200"
        preserveAspectRatio="xMidYMid meet"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <filter id="softBlur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="10" result="b" />
            <feBlend in="SourceGraphic" in2="b" />
          </filter>

          <radialGradient id="bubbleGrad1" cx="30%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.9" />
            <stop offset="80%" stopColor="#c084fc" stopOpacity="0.2" />
          </radialGradient>

          <radialGradient id="bubbleGrad2" cx="70%" cy="60%" r="75%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.9" />
            <stop offset="80%" stopColor="#fca5a5" stopOpacity="0.2" />
          </radialGradient>
        </defs>

        <g filter="url(#softBlur)">
          <motion.circle
            cx="90"
            cy="100"
            r="70"
            fill="url(#bubbleGrad1)"
            style={{ mixBlendMode: "screen" }}
            animate={{ r: [70, 72, 70] }}
            transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
          />
          <motion.circle
            cx="115"
            cy="90"
            r="55"
            fill="url(#bubbleGrad2)"
            style={{ mixBlendMode: "screen" }}
            animate={{ r: [55, 58, 55] }}
            transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
          />
        </g>
      </motion.svg>

      {/* Subtle reflection overlay */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-b from-white/30 to-transparent opacity-30 pointer-events-none" />

      {/* Outer ring boundary */}
      <div className="absolute inset-0 rounded-full ring-1 ring-white/30 shadow-[0_0_25px_rgba(255,255,255,0.25)]" />
    </motion.div>
  );
}
