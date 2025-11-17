"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import AbstractBubbles from "@/components/ui/AbstractBubbles";
import Abby from "@/app/images/abby's.png";
import cleaningImage from "@/app/images/kitchen.png";
import maleCleaner from "@/app/images/vacuum.png";

export default function Home() {
  return (
    <div className="min-h-screen overflow-hidden bg-linear-to-br from-teal-50 via-blue-50 to-emerald-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      {/* Desktop */}
      <div className="hidden lg:flex h-screen relative">
        {/* Header with Login */}
        <div className="absolute top-0 left-0 right-0 flex justify-between items-center px-16 py-6 z-20">
          <div className="flex items-center gap-4">
            <Image
              src={Abby}
              width={80}
              height={80}
              alt="Sparkle"
              className="rounded-xl"
            />
            <h1 className="text-3xl font-bold bg-linear-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
              Sparkle
            </h1>
          </div>
          <Link
            href="/login"
            className="px-6 py-2 rounded-full border-2 border-teal-400 text-teal-700 dark:text-teal-300 font-semibold bg-white/70 dark:bg-slate-800/50 hover:bg-teal-50 dark:hover:bg-slate-700 transition-all shadow-sm hover:shadow-md"
          >
            Login
          </Link>
        </div>

        {/* Left Section */}
        <div className="flex-1 flex flex-col justify-center px-16">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="max-w-2xl mt-24"
          >
            <h2 className="text-6xl font-extrabold text-slate-800 dark:text-slate-100 leading-tight mb-6">
              A{" "}
              <span className="text-transparent bg-clip-text bg-linear-to-r from-teal-600 to-emerald-600">
                cleaner
              </span>
              , smarter way to keep your home spotless ✨
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              Trusted local cleaners. Real-time bookings. Transparent pricing.
              Experience next-level home cleaning convenience with Sparkle.
            </p>
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex gap-4 mt-10"
          >
            <Link
              href="/login?type=customer"
              className="px-8 py-4 bg-linear-to-r from-teal-500 to-emerald-500 text-white text-lg font-semibold rounded-xl shadow-lg hover:shadow-2xl hover:scale-[1.02] transition-all"
            >
              Find a Cleaner →
            </Link>
            <Link
              href="/login?type=cleaner"
              className="px-8 py-4 bg-white dark:bg-slate-800 border border-teal-200 dark:border-teal-600 text-teal-700 dark:text-teal-300 text-lg font-semibold rounded-xl hover:bg-teal-50 dark:hover:bg-slate-700 transition-all shadow-md"
            >
              Offer Services
            </Link>
          </motion.div>

          {/* Stats */}
          <div className="flex gap-10 mt-14">
            {[
              { number: "500+", label: "Happy Customers" },
              { number: "200+", label: "Professional Cleaners" },
              { number: "98%", label: "Satisfaction Rate" },
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.2 }}
                className="text-center"
              >
                <div className="text-3xl font-bold text-teal-600 dark:text-teal-400">
                  {stat.number}
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right Section */}
        <div className="flex-1 relative flex items-center justify-center bg-linear-to-br from-teal-500/10 to-emerald-600/10">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="w-[200px] h-[200px]"
          >
            <AbstractBubbles />
          </motion.div>

          {/* Floating Testimonials */}
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="absolute top-34 right-28 bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-2xl w-72 rotate-3"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center">
                ⭐
              </div>
              <div>
                <div className="font-semibold text-slate-800 dark:text-slate-200">
                  Sarah M.
                </div>
                <div className="text-sm text-slate-500 dark:text-slate-400">
                  Customer
                </div>
              </div>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              “Sparkle transformed my home cleaning experience! Fast, friendly,
              and flawless.”
            </p>
          </motion.div>

          <motion.div
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="absolute bottom-24 left-28 bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-2xl w-72 -rotate-3"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center">
                🧹
              </div>
              <div>
                <div className="font-semibold text-slate-800 dark:text-slate-200">
                  Mike R.
                </div>
                <div className="text-sm text-slate-500 dark:text-slate-400">
                  Cleaner
                </div>
              </div>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              “An amazing platform to connect with reliable clients and grow my
              business.”
            </p>
          </motion.div>
        </div>
      </div>

      {/* Mobile */}
      <div className="lg:hidden flex flex-col items-center text-center px-6 py-10">
        <Image src={Abby} width={80} height={80} alt="Sparkle" />
        <h1 className="text-3xl font-bold bg-linear-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent mt-4 mb-2">
          Sparkle
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-sm max-w-md">
          Book trusted cleaners in minutes — professional, verified, and ready
          to make your home shine.
        </p>
        <div className="mt-6 w-full flex justify-center">
          <Image
            src={maleCleaner}
            alt="Cleaner mopping kitchen floor"
            className="rounded-2xl shadow-md w-full max-w-sm object-cover"
            priority
          />
        </div>

        <div className="w-full mt-6 space-y-3">
          <Link
            href="/login?type=customer"
            className="block w-full py-3 rounded-xl bg-linear-to-r from-teal-500 to-emerald-500 text-white font-semibold hover:from-teal-600 hover:to-emerald-600 shadow-md active:scale-95 transition-all"
          >
            I Need a Cleaner
          </Link>
          <Link
            href="/login?type=cleaner"
            className="block w-full py-3 rounded-xl border border-teal-300 dark:border-teal-600 text-teal-700 dark:text-teal-300 bg-white dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-slate-700 shadow-sm active:scale-95 transition-all"
          >
            I Offer Services
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-6">
          {[
            { icon: "⚡", text: "Instant Booking" },
            { icon: "🔒", text: "Verified Pros" },
            { icon: "💰", text: "Best Prices" },
            { icon: "⭐", text: "5-Star Reviews" },
          ].map((f, i) => (
            <div
              key={i}
              className="flex items-center justify-center gap-2 p-3 rounded-xl bg-white/60 dark:bg-slate-800/50 backdrop-blur-sm"
            >
              <span>{f.icon}</span>
              <span className="text-xs text-slate-600 dark:text-slate-300">
                {f.text}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-8">
          <Link
            href="/login"
            className="inline-block text-teal-600 dark:text-teal-400 text-sm font-medium hover:underline"
          >
            Already have an account? Log In
          </Link>
        </div>
      </div>
    </div>
  );
}
