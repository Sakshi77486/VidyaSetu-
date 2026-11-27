
import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().trim().min(2).max(80),

  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),

  mobile: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),

  password: z.string().min(12).max(128),

  role: z.enum(["PARENT", "TUTOR"]),
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(1).max(254),

  password: z.string().min(1).max(128),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
