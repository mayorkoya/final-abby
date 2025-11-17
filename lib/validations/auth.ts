import { z } from 'zod';

enum user_type {
    "customer",
    "cleaner"
}

// Base user schema
export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  full_name: z.string().min(1),
  user_type: z.enum(['customer', 'cleaner']),
  phone: z.string().optional(),
  created_at: z.string().datetime(),
});

// Login schema
export const LoginFormSchema = z.object({
  email: z.string()
    .email("Please enter a valid email address")
    .min(1, "Email is required"),
  password: z.string()
    .min(6, "Password must be at least 6 characters")
    .min(1, "Password is required"),
});

// Signup schema
export const SignupFormSchema = z.object({
  email: z.string()
    .email("Please enter a valid email address")
    .min(1, "Email is required"),
  password: z.string()
    .min(6, "Password must be at least 6 characters")
    .min(1, "Password is required"),
  full_name: z.string()
    .min(1, "Full name is required")
    .min(2, "Full name must be at least 2 characters"),
  user_type: z
  .enum(['customer', 'cleaner'])
  .refine((val) => !!val, { message: "Please select a user type" }),
  phone: z.string().optional(),
}).refine((data) => {
  // Optional phone validation - if provided, validate format
  if (data.phone && data.phone.trim() !== '') {
    return /^[\+]?[1-9][\d]{0,15}$/.test(data.phone.replace(/\s/g, ''));
  }
  return true;
}, {
  message: "Please enter a valid phone number",
  path: ["phone"],
});

export type LoginFormData = z.infer<typeof LoginFormSchema>;
export type SignupFormData = z.infer<typeof SignupFormSchema>;
export type User = z.infer<typeof UserSchema>;