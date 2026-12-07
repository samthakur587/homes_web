"use server";

import { headers } from "next/headers";
import { Resend } from "resend";
import { createClient } from "@supabase/supabase-js";
import { products, site } from "@/content/site";
import { bookingSchema, normalizePhone } from "@/lib/booking/schema";
import { classifyPincode } from "@/lib/booking/pincode";
import { rateLimit } from "@/lib/booking/rate-limit";

export type BookResult = {
  ok: boolean;
  outOfArea?: boolean;
  error?: string;
  field?: "name" | "phone" | "email" | "products" | "pincode";
};

export async function bookPickup(input: unknown): Promise<BookResult> {
  const parsed = bookingSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = issue?.path[0];
    return {
      ok: false,
      error: issue?.message ?? "Check the form and try again.",
      field:
        field === "name" ||
        field === "phone" ||
        field === "email" ||
        field === "products" ||
        field === "pincode"
          ? field
          : undefined,
    };
  }

  if (parsed.data.company) {
    return { ok: true, outOfArea: false };
  }

  const headerList = await headers();
  const ip = headerList.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const phone = normalizePhone(parsed.data.phone);
  if (!rateLimit(`ip:${ip}`) || !rateLimit(`phone:${phone}`)) {
    return {
      ok: false,
      error: "Too many notes from here. Please use WhatsApp.",
    };
  }

  const outOfArea = classifyPincode(parsed.data.pincode) === "outside";
  const labels = parsed.data.products.map(
    (id) => products.find((item) => item.id === id)?.label ?? id,
  );

  const row = {
    name: parsed.data.name,
    phone,
    email: parsed.data.email,
    products: labels,
    pincode: parsed.data.pincode,
    out_of_area: outOfArea,
    user_agent: headerList.get("user-agent"),
  };

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (supabaseUrl && serviceKey) {
    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false },
    });
    const { error } = await supabase.from("leads").insert(row);
    if (error) {
      console.error("lead insert failed");
    }
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (apiKey) {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM || "Cocoa Comes Home <bookings@cocoacomeshome.in>",
      to: process.env.BOOKING_TO || site.email,
      replyTo: parsed.data.email,
      subject: `Pickup — ${parsed.data.name}${outOfArea ? " (outside area)" : ""}`,
      text: [
        `Name: ${parsed.data.name}`,
        `Phone: +91 ${phone}`,
        `Email: ${parsed.data.email}`,
        `Pieces: ${labels.join(", ")}`,
        `PIN: ${parsed.data.pincode}`,
        outOfArea ? "Area: outside the mapped Bengaluru wards." : "Area: inside the map.",
      ].join("\n"),
    });
    if (error) {
      console.error("booking email failed");
    }
  }

  return { ok: true, outOfArea };
}
