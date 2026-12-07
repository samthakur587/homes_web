import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { LineReveal } from "@/components/ui/LineReveal";
import { StepRail } from "@/components/ui/StepRail";
import { heroImage, site } from "@/content/site";

export function Hero() {
  return (
    <section className="border-b border-ink" aria-labelledby="hero-title">
      <div className="mx-auto max-w-[var(--max)] px-[var(--gutter)] pt-8 pb-[var(--section-y)]">
        <p className="label text-mid">
          <span className="text-cocoa">01</span>
          <span aria-hidden className="mx-3">
            —
          </span>
          Doorstep tailoring
        </p>
        <h1 id="hero-title" className="display mt-6 text-display">
          <LineReveal
            lines={[
              "Tailoring made",
              <span key="convenient" className="serif">
                convenient.
              </span>,
            ]}
          />
        </h1>
        <div className="mt-10 grid grid-cols-4 items-end gap-8 md:grid-cols-8 lg:grid-cols-12">
          <div className="col-span-4 md:col-span-4 lg:col-span-4">
            <StepRail />
            <div className="mt-8">
              <Button href="/#book">Book a pickup</Button>
            </div>
            <p className="label mt-6 text-mid">{site.hours}</p>
          </div>
          <figure className="col-span-4 md:col-span-8 lg:col-span-8" data-cursor="view">
            <div className="frame-media grain border border-ink">
              <Image
                src={heroImage.src}
                alt="An olive blouse laid beside its cutting diagram"
                width={heroImage.width}
                height={heroImage.height}
                priority
                placeholder="blur"
                blurDataURL={heroImage.blur}
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="h-auto w-full"
              />
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
