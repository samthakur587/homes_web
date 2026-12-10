"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { bookPickup, type BookResult } from "@/app/actions/book";
import { products, site } from "@/content/site";
import { bookingSchema, type BookingInput } from "@/lib/booking/schema";
import { Button } from "@/components/ui/Button";
import { cx } from "@/lib/utils";

export function Booking() {
  const [result, setResult] = useState<BookResult | null>(null);
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BookingInput>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      products: [],
      pincode: "",
      company: "",
    },
  });
  const selected = watch("products");

  async function onSubmit(values: BookingInput) {
    const response = await bookPickup(values);
    setResult(response);
    if (response.ok) {
      try {
        window.sessionStorage.setItem("cch_booking_submitted", "1");
      } catch {
        // Ignore storage failures in private browsing
      }
    }
  }

  return (
    <section id="book" aria-labelledby="book-title">
      <div className="mx-auto grid max-w-[var(--max)] grid-cols-4 gap-12 px-[var(--gutter)] py-[var(--section-y)] md:grid-cols-8 lg:grid-cols-12">
        <div className="col-span-4 lg:col-span-5">
          <p className="label text-mid">
            <span className="text-cocoa">07</span>
            <span className="mx-3">—</span>
            The appointment
          </p>
          <h2 id="book-title" className="display mt-6 text-section">
            Book your pickup.
          </h2>
          <p className="mt-6 max-w-[32ch]">We will write back to set a time.</p>
          <p className="label mt-6 text-mid">{site.hoursLong}</p>
          <a href={site.whatsapp} className="label mt-8 inline-block text-cocoa" data-cursor="book">
            Or WhatsApp us directly
          </a>
        </div>

        <div className="col-span-4 lg:col-span-6 lg:col-start-7">
          {result?.ok ? (
            <div role="status" className="border border-[var(--line)] bg-bone-deep/50 p-8">
              <p className="display text-title">
                {result.outOfArea ? "We may not serve your area yet." : "Pickup requested."}
              </p>
              <p className="mt-4 max-w-[36ch]">
                {result.outOfArea
                  ? "Send a note on WhatsApp and we will tell you plainly."
                  : "We will write back to set a time."}
              </p>
              <a href={site.whatsapp} className="label mt-8 inline-block border-b border-[var(--line)] pb-1">
                Continue on WhatsApp
              </a>
            </div>
          ) : (
            <form className="grid gap-7" onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="absolute -left-[9999px] h-0 overflow-hidden" aria-hidden="true">
                <label htmlFor="company">Company</label>
                <input id="company" tabIndex={-1} autoComplete="off" {...register("company")} />
              </div>
              <Field label="Name" error={errors.name?.message} htmlFor="name">
                <input id="name" autoComplete="name" className="field" {...register("name")} />
              </Field>
              <Field label="Phone Number" error={errors.phone?.message} htmlFor="phone">
                <input
                  id="phone"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="98XXXXXXXX"
                  className="field"
                  {...register("phone")}
                />
              </Field>
              <Field label="Email Address" error={errors.email?.message} htmlFor="email">
                <input id="email" type="email" autoComplete="email" className="field" {...register("email")} />
              </Field>
              <fieldset>
                <legend className="label text-mid">Product(s) Interested In</legend>
                <div className="mt-3 border-t border-[var(--line-soft)]">
                  {products.map((product) => {
                    const checked = selected.includes(product.id);
                    return (
                      <label
                        key={product.id}
                        className={cx(
                          "flex cursor-pointer items-center justify-between border-b border-[var(--line-soft)] px-1 py-4",
                          checked && "bg-ink text-bone",
                        )}
                      >
                        <span>{product.label}</span>
                        <input
                          type="checkbox"
                          className="h-4 w-4 accent-[var(--cocoa)]"
                          checked={checked}
                          onChange={() => {
                            const next = checked
                              ? selected.filter((id) => id !== product.id)
                              : [...selected, product.id];
                            setValue("products", next, { shouldValidate: true });
                          }}
                        />
                      </label>
                    );
                  })}
                </div>
                {errors.products ? (
                  <p className="label mt-2 text-cocoa">{errors.products.message}</p>
                ) : null}
              </fieldset>
              <Field label="Pincode" error={errors.pincode?.message} htmlFor="pincode">
                <input
                  id="pincode"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={6}
                  placeholder="Enter your 6-digit Bengaluru pincode"
                  className="field"
                  {...register("pincode")}
                />
              </Field>
              {result?.error ? (
                <p role="alert" className="label text-cocoa">
                  {result.error}
                </p>
              ) : null}
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Sending" : "Book my pickup"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="label text-mid">
        {label}
      </label>
      <div className={cx("mt-2 border-b", error ? "border-cocoa" : "border-[var(--line-soft)]")}>{children}</div>
      {error ? <p className="label mt-2 text-cocoa">{error}</p> : null}
    </div>
  );
}
