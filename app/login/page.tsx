"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  LoginFormSchema,
  SignupFormSchema,
  type LoginFormData,
  type SignupFormData,
} from "@/lib/validations/auth";
import { supabase } from "@/lib/supabase/client";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import Abby from "@/app/images/abby's.png";
import { Eye, EyeOff } from "lucide-react";

function LoginPageFunction() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userType = searchParams.get("type") as "customer" | "cleaner" | null;

  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (userType) setIsLogin(false);
  }, [userType]);

  // --- Login Form ---
  const {
    register: registerLogin,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors },
    reset: resetLogin,
  } = useForm<LoginFormData>({
    resolver: zodResolver(LoginFormSchema),
  });

  // --- Signup Form ---
  const {
    register: registerSignup,
    handleSubmit: handleSignupSubmit,
    formState: { errors: signupErrors },
    reset: resetSignup,
    setValue,
  } = useForm<SignupFormData>({
    resolver: zodResolver(SignupFormSchema),
    defaultValues: { user_type: userType || "customer" },
  });

  useEffect(() => {
    if (userType) setValue("user_type", userType);
  }, [userType, setValue]);

  // --- Auth Handlers ---
  const handleLogin = async (data: LoginFormData) => {
    setLoading(true);
    setServerError(null);
    setSuccessMessage(null);

    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email.trim().toLowerCase(),
      password: data.password,
    });

    if (error) setServerError(error.message);
    else {
      setSuccessMessage("Welcome back! Redirecting...");
      setTimeout(() => router.replace("/dashboard"), 800);
    }

    setLoading(false);
  };

  const handleSignup = async (data: SignupFormData) => {
    setLoading(true);
    setServerError(null);
    setSuccessMessage(null);

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: data.email.trim().toLowerCase(),
      password: data.password,
    });

    if (authError) {
      setServerError(authError.message);
      setLoading(false);
      return;
    }

    if (authData.user) {
      const { error: profileError } = await supabase.from("profiles").insert([
        {
          id: authData.user.id,
          email: data.email.trim().toLowerCase(),
          full_name: data.full_name,
          user_type: data.user_type,
          phone: data.phone || null,
        },
      ]);

      if (profileError) {
        setServerError("Profile creation failed. Please try again.");
      } else {
        setSuccessMessage("Account created! Please verify your email.");
        if (process.env.NODE_ENV === "development") {
          const { data: loginData } = await supabase.auth.signInWithPassword({
            email: data.email.trim().toLowerCase(),
            password: data.password,
          });
          if (loginData.user) router.replace("/dashboard");
        }
      }
    }

    setLoading(false);
  };

  const toggleAuthMode = () => {
    setIsLogin(!isLogin);
    setServerError(null);
    setSuccessMessage(null);
    resetLogin();
    resetSignup();
  };

  // --- Motion Variants ---
  const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen bg-[url(@/app/images/kitchen.png)] bg-center bg-no-repeat lg:bg-cover dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src={Abby}
            alt="Sparkle"
            height={50}
            width={50}
            className="h-10 w-auto"
          />
          <h1 className="text-2xl font-bold bg-linear-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
            Sparkle
          </h1>
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4">
        <motion.div
          className="w-full max-w-md bg-white/70 dark:bg-slate-800/60 backdrop-blur-lg rounded-3xl shadow-xl p-8 border border-white/20"
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          transition={{ duration: 0.4 }}
        >
          <h2 className="text-2xl font-bold text-center mb-2 text-slate-800 dark:text-white">
            {isLogin ? "Welcome Back" : "Create an Account"}
          </h2>
          <p className="text-center text-slate-500 dark:text-slate-300 mb-6 text-sm">
            {isLogin
              ? "Sign in to access your dashboard"
              : "Join Sparkle and start your journey today"}
          </p>

          {/* Alerts */}
          <AnimatePresence>
            {serverError && (
              <motion.div
                className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                {serverError}
              </motion.div>
            )}
            {successMessage && (
              <motion.div
                className="mb-4 p-3 bg-green-100 text-green-700 rounded-lg text-sm"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                {successMessage}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Auth Forms */}
          <AnimatePresence mode="wait">
            {isLogin ? (
              <motion.form
                key="login"
                onSubmit={handleLoginSubmit(handleLogin)}
                className="space-y-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <input
                  type="email"
                  {...registerLogin("email")}
                  placeholder="Email Address"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-teal-500 outline-none text-sm"
                  autoComplete="on"
                />
                {loginErrors.email && (
                  <p className="text-red-500 text-xs">
                    {loginErrors.email.message}
                  </p>
                )}
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    {...registerLogin("password")}
                    placeholder="Password"
                    className="w-full px-4 py-3 pr-10 rounded-xl border border-slate-200 dark:border-slate-600 
      bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:ring-2 
      focus:ring-teal-500 outline-none text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-3 flex items-center text-slate-500 dark:text-slate-300 hover:text-teal-600 text-sm"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {loginErrors.password && (
                  <p className="text-red-500 text-xs">
                    {loginErrors.password.message}
                  </p>
                )}

                {loginErrors.password && (
                  <p className="text-red-500 text-xs">
                    {loginErrors.password.message}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 rounded-xl bg-linear-to-r from-teal-500 to-emerald-500 text-white font-semibold shadow-md hover:scale-[1.02] active:scale-95 transition-all"
                >
                  {loading ? "Signing In..." : "Sign In"}
                </button>
              </motion.form>
            ) : (
              <motion.form
                key="signup"
                onSubmit={handleSignupSubmit(handleSignup)}
                className="space-y-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <input
                  type="text"
                  {...registerSignup("full_name")}
                  placeholder="Full Name"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-teal-500 outline-none text-sm"
                />
                {signupErrors.full_name && (
                  <p className="text-red-500 text-xs">
                    {signupErrors.full_name.message}
                  </p>
                )}

                <select
                  {...registerSignup("user_type")}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-teal-500 outline-none text-sm"
                >
                  <option value="customer">I need cleaning services</option>
                  <option value="cleaner">I offer cleaning services</option>
                </select>

                <input
                  type="tel"
                  {...registerSignup("phone")}
                  placeholder="Phone Number (optional)"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-teal-500 outline-none text-sm"
                />

                <input
                  type="email"
                  {...registerSignup("email")}
                  placeholder="Email Address"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-teal-500 outline-none text-sm"
                  autoComplete="on"
                />

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    {...registerSignup("password")}
                    placeholder="Password"
                    className="w-full px-4 py-3 pr-10 rounded-xl border border-slate-200 dark:border-slate-600 
      bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:ring-2 
      focus:ring-teal-500 outline-none text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-3 flex items-center text-slate-500 dark:text-slate-300 hover:text-teal-600 text-sm"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 rounded-xl bg-linear-to-r from-teal-500 to-emerald-500 text-white font-semibold shadow-md hover:scale-[1.02] active:scale-95 transition-all"
                >
                  {loading ? "Creating Account..." : "Create Account"}
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Toggle */}
          <div className="text-center mt-6">
            <button
              onClick={toggleAuthMode}
              className="text-teal-600 dark:text-teal-400 text-sm font-medium hover:underline"
            >
              {isLogin
                ? "Don't have an account? Sign Up"
                : "Already have an account? Log In"}
            </button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoginPageFunction />
    </Suspense>
  );
}
