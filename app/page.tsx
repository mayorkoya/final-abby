"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import Abby from "@/app/images/abby's.png";
import mainCleaner from "@/app/images/mainCleaner.jpg";

export default function SpotlessHomepage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0 },
  };

  const services = [
    {
      title: "Standard Cleaning",
      description: "Our thorough cleaning for a consistently sparkling home.",
      icon: "🧹",
    },
    {
      title: "Deep Cleaning",
      description: "An intensive clean for every corner of your living space.",
      icon: "✨",
    },
    {
      title: "Move-in/Out Cleaning",
      description: "Ensuring a seamless transition for your move.",
      icon: "🏠",
    },
  ];

  const steps = [
    {
      number: "1",
      title: "Book Online",
      description:
        "Select your services and choose a date and time that works for you.",
    },
    {
      number: "2",
      title: "We Clean",
      description: "Our professional cleaners arrive on time and get to work.",
    },
    {
      number: "3",
      title: "You Relax",
      description:
        "Enjoy your sparkling clean home and the free time you've gained.",
    },
  ];

  const testimonials = [
    {
      quote:
        "Spotless is a lifesaver! Their attention to detail is unmatched. My home has never looked better.",
      author: "Sarah J.",
      rating: 5,
    },
    {
      quote:
        "Reliable, professional, and thorough. Highly recommend their deep cleaning service. Worth every penny!",
      author: "Michael B.",
      rating: 5,
    },
    {
      quote:
        "The move-out cleaning was fantastic. Made the whole process so much less stressful. Thank you, Spotless!",
      author: "Emily R.",
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200 dark:border-slate-700">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex items-center gap-4">
                <Image
                  src={Abby}
                  width={80}
                  height={80}
                  alt="Sparkle"
                  className="rounded-xl h-11 w-auto"
                />
                <h1 className="text-3xl font-bold bg-linear-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
                  Sparkle
                </h1>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-8">
              <Link
                href="#services"
                className="text-slate-600 dark:text-slate-300 hover:text-teal-600 transition-colors"
              >
                Services
              </Link>
              <Link
                href="#how-it-works"
                className="text-slate-600 dark:text-slate-300 hover:text-teal-600 transition-colors"
              >
                How It Works
              </Link>
              <Link
                href="#testimonials"
                className="text-slate-600 dark:text-slate-300 hover:text-teal-600 transition-colors"
              >
                Testimonials
              </Link>
              <Link
                href={"/login"}
                className="px-6 py-2 rounded-full bg-linear-to-r from-teal-500 to-emerald-500 text-white font-semibold shadow-md hover:shadow-lg transition-all hover:scale-105"
              >
                Get Estimate
              </Link>
            </nav>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden text-slate-600 dark:text-slate-300"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {isMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <motion.div
              className="md:hidden mt-4 py-4 border-t border-slate-200 dark:border-slate-700"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
            >
              <div className="flex flex-col gap-4">
                <Link
                  href="#services"
                  className="text-slate-600 dark:text-slate-300 hover:text-teal-600 transition-colors"
                >
                  Services
                </Link>
                <Link
                  href="#how-it-works"
                  className="text-slate-600 dark:text-slate-300 hover:text-teal-600 transition-colors"
                >
                  How It Works
                </Link>
                <Link
                  href="#testimonials"
                  className="text-slate-600 dark:text-slate-300 hover:text-teal-600 transition-colors"
                >
                  Testimonials
                </Link>
                <Link
                  href={"/login"}
                  className="flex justify-center items-center px-6 py-2 rounded-full bg-linear-to-r from-teal-500 to-emerald-500 text-white font-semibold shadow-md hover:shadow-lg transition-all hover:scale-105"
                >
                  Login
                </Link>
              </div>
            </motion.div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="h-150 lg:h-200 flex justify-center items-center py-20 lg:py-32  bg-[url(@/app/images/home1.jpg)] bg-cover bg-no-repeat dark:from-slate-800 dark:to-slate-900">
        <div className="container mx-auto px-6">
          <div className="flex justify-center items-center">
            <motion.div
              className="text-center"
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-4xl lg:text-6xl font-bold text-slate-800 dark:text-white mb-6 leading-tight">
                Your Spotless Home,{" "}
                <span className="bg-linear-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
                  Guaranteed.
                </span>
              </h1>

              <motion.p
                className="text-2xl text-slate-600 dark:text-slate-300 mb-8"
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                Professional trusted cleaning services so you can focus on what
                matters.
              </motion.p>

              <motion.div
                className="flex-row lg:grid grid-cols-2  gap-4 items-center lg:items-start"
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                <div className=" flex flex-col gap-2">
                  <Link
                    href="/login?type=customer"
                    className="flex justify-center px-8 py-4 rounded-full bg-linear-to-r from-teal-500 to-emerald-500 text-white font-semibold text-lg shadow-xl hover:shadow-2xl transition-all hover:scale-105"
                  >
                    Find a Cleaner
                  </Link>
                  <p className="text-sm text-center text-slate-500 dark:text-slate-400">
                    No obligation • Free consultation • Quick response
                  </p>
                </div>
                <div className=" flex flex-col gap-2">
                  <Link
                    href="/login?type=cleaner"
                    className="px-8 py-4 rounded-full bg-linear-to-r from-teal-500 to-emerald-500 text-white font-semibold text-lg shadow-xl hover:shadow-2xl transition-all hover:scale-105"
                  >
                    Offer Services →
                  </Link>
                  <p className="text-sm text-center text-slate-500 dark:text-slate-400">
                    Easy Signup • Customizable • Quick response
                  </p>
                </div>
              </motion.div>
            </motion.div>

            {/* Hero Image */}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-white dark:bg-slate-800">
        <div className="container mx-auto px-6">
          <motion.div
            className="text-center mb-16"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-800 dark:text-white mb-4">
              Our Services
            </h2>
            <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              Professional cleaning solutions tailored to your needs
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {services.map((service, index) => (
              <motion.div
                key={service.title}
                className="bg-slate-50 dark:bg-slate-700 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all border border-slate-200 dark:border-slate-600"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="text-4xl mb-4">{service.icon}</div>
                <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-3">
                  {service.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-300">
                  {service.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section
        id="how-it-works"
        className="py-20 bg-slate-50 dark:bg-slate-900 "
      >
        <div className="container mx-auto px-6">
          <motion.div
            className="text-center mb-16"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-800 dark:text-white mb-4">
              How It Works
            </h2>
            <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              Simple, transparent process from booking to clean home
            </p>
          </motion.div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="h-100  md:w-[80%] w-full bg-[url(@/app/images/mainCleaner.jpg)] rounded-lg">
              {/* */}
            </div>
            <div className="grid md:grid-cols-3 gap-10 max-w-6xl mx-auto justify-center items-center">
              {steps.map((step, index) => (
                <motion.div
                  key={step.number}
                  className="text-center"
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <div className="w-16 h-16 bg-linear-to-r from-teal-500 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-2xl mb-6 mx-auto">
                    {step.number}
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-3">
                    {step.title}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-300">
                    {step.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-20 bg-white dark:bg-slate-800">
        <div className="container mx-auto px-6">
          <motion.div
            className="text-center mb-16"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-800 dark:text-white mb-4">
              What Our Clients Say
            </h2>
            <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              Don't just take our word for it - hear from our satisfied
              customers
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.author}
                className="bg-slate-50 dark:bg-slate-700 rounded-2xl p-6 shadow-lg border border-slate-200 dark:border-slate-600"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <span key={i} className="text-yellow-400">
                      ⭐
                    </span>
                  ))}
                </div>
                <p className="text-slate-600 dark:text-slate-300 italic mb-4">
                  "{testimonial.quote}"
                </p>
                <p className="font-semibold text-slate-800 dark:text-white">
                  {testimonial.author}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-linear-to-r from-teal-500 to-emerald-500">
        <div className="container mx-auto px-6">
          <motion.div
            className="text-center text-white max-w-4xl mx-auto"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <h2 className="text-3xl lg:text-4xl font-bold mb-6">
              Ready for a Cleaner Home?
            </h2>
            <p className="text-xl text-teal-100 mb-8">
              Get a free, no-obligation estimate in minutes. Experience the
              Spotless difference for yourself.
            </p>
            <button className="px-8 py-4 rounded-full bg-white text-teal-600 font-semibold text-lg shadow-xl hover:shadow-2xl transition-all hover:scale-105">
              Book Your Cleaning Today
            </button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-800 text-slate-300 py-12">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className=" flex items-center justify-center">
                  <Image
                    src={Abby}
                    height={80}
                    width={80}
                    alt="logo"
                    className="h-11 w-auto"
                  />
                </div>
                <h3 className="text-xl font-bold text-white">Sparkles</h3>
              </div>
              <p className="text-slate-400">Your satisfaction, guaranteed.</p>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-semibold text-white mb-4">Quick Links</h4>
              <ul className="space-y-2">
                <li>
                  <Link
                    href="#services"
                    className="hover:text-white transition-colors"
                  >
                    Services
                  </Link>
                </li>
                <li>
                  <Link
                    href="#how-it-works"
                    className="hover:text-white transition-colors"
                  >
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="#contact"
                    className="hover:text-white transition-colors"
                  >
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="font-semibold text-white mb-4">Legal</h4>
              <ul className="space-y-2">
                <li>
                  <Link href="#" className="hover:text-white transition-colors">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white transition-colors">
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>

            {/* Connect */}
            <div>
              <h4 className="font-semibold text-white mb-4">Connect</h4>
              <div className="flex space-x-4">
                <Link href="#" className="hover:text-white transition-colors">
                  Facebook
                </Link>
                <Link href="#" className="hover:text-white transition-colors">
                  Instagram
                </Link>
                <Link href="#" className="hover:text-white transition-colors">
                  Twitter
                </Link>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-700 mt-8 pt-8 text-center text-slate-400">
            <p>© 2025 Abby's Sparkle. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
