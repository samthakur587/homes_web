import { z } from "zod";
import type { ProductId } from "@/content/site";

export const productIds = [
  "non-padded",
  "padded",
  "handwork",
  "saree",
] as const satisfies readonly ProductId[];

export function normalizePhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export const bookingSchema = z.object({
  name: z.string().trim().min(2, "Tell us your name.").max(80),
  phone: z
    .string()
    .trim()
    .refine((value) => /^[6-9]\d{9}$/.test(normalizePhone(value)), {
      message: "Enter a 10-digit Indian mobile number.",
    }),
  email: z.string().trim().email("Enter a valid email."),
  products: z.array(z.enum(productIds)).min(1, "Choose at least one piece."),
  pincode: z.string().trim().regex(/^\d{6}$/, "Enter a 6-digit PIN code."),
  company: z.string().optional(),
});

export type BookingInput = z.infer<typeof bookingSchema>;
