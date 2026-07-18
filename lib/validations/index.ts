import { z } from "zod";
import { ANNOUNCEMENT_PRIORITIES, EVENT_CATEGORIES, EVENT_STATUSES } from "@/lib/constants";

/** Credentials only — used by the login form (portal comes from the URL). */
export const loginCredentialsSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const loginSchema = loginCredentialsSchema.extend({
  portal: z.enum(["student", "admin"]),
});

/** Account fields only — used by the register form (role comes from the URL). */
export const registerCredentialsSchema = z
  .object({
    full_name: z.string().min(2, "Name must be at least 2 characters").max(100),
    email: z.string().email("Enter a valid college email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirm_password: z.string(),
    department: z.string().optional(),
    year: z.string().optional(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

export const registerSchema = z
  .object({
    full_name: z.string().min(2, "Name must be at least 2 characters").max(100),
    email: z.string().email("Enter a valid college email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirm_password: z.string(),
    department: z.string().optional(),
    year: z.string().optional(),
    role: z.enum(["student", "admin"]),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email"),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirm_password: z.string(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

export const profileSchema = z.object({
  full_name: z.string().min(2).max(100),
  phone: z.string().max(20).optional().nullable(),
  department: z.string().max(100).optional().nullable(),
  year: z.string().max(20).optional().nullable(),
});

export const eventSchema = z
  .object({
    title: z.string().min(3, "Title is required").max(150),
    description: z.string().min(20, "Description must be at least 20 characters"),
    category: z.enum(EVENT_CATEGORIES),
    venue: z.string().min(2).max(200),
    organizer: z.string().min(2).max(150),
    starts_at: z.string().min(1, "Start date is required"),
    ends_at: z.string().min(1, "End date is required"),
    registration_deadline: z.string().min(1, "Deadline is required"),
    capacity: z.number().int().min(1).max(10000),
    status: z.enum(EVENT_STATUSES),
    banner_url: z.string().url().optional().nullable().or(z.literal("")),
    is_free: z.boolean(),
    price_amount: z.number().min(0).max(1_000_000),
  })
  .refine((data) => new Date(data.ends_at) > new Date(data.starts_at), {
    message: "End time must be after start time",
    path: ["ends_at"],
  })
  .refine(
    (data) => new Date(data.registration_deadline) <= new Date(data.starts_at),
    {
      message: "Deadline must be on or before the event start",
      path: ["registration_deadline"],
    }
  )
  .refine((data) => data.is_free || data.price_amount > 0, {
    message: "Enter a required amount for paid events",
    path: ["price_amount"],
  });

export const announcementSchema = z.object({
  title: z.string().min(3).max(150),
  content: z.string().min(10),
  priority: z.enum(ANNOUNCEMENT_PRIORITIES),
  is_published: z.boolean(),
});

export type LoginCredentialsInput = z.infer<typeof loginCredentialsSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterCredentialsInput = z.infer<typeof registerCredentialsSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type EventInput = z.infer<typeof eventSchema>;
export type AnnouncementInput = z.infer<typeof announcementSchema>;
