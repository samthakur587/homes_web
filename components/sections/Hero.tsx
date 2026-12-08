import { Button } from "@/components/ui/Button";
import { LineReveal } from "@/components/ui/LineReveal";
import { StepRail } from "@/components/ui/StepRail";
import { HeroFrame } from "@/components/sections/HeroFrame";
import { heroImage, site } from "@/content/site";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="hero-hold relative border-b border-[var(--line-soft)]"
      data-hero
    >
      <div className="hero-screen relative bg-bone">
        <figure className="absolute inset-0" data-cursor="view">
          <HeroFrame
            src={heroImage.src}
            alt="Soft luminous cream silk fabric draped in natural folds"
            width={heroImage.width}
            height={heroImage.height}
            blur={heroImage.blur}
          />
        </figure>
        <div className="relative z-10 flex h-full items-end justify-end px-[var(--gutter)] pb-20 pt-6 md:items-start md:pb-6 md:pt-10 lg:pt-12">
          <div className="max-w-[min(34rem,100%)] border border-[var(--line)] bg-bone/95 px-6 py-5 text-right md:border-0 md:bg-transparent md:px-0 md:py-0">
            <h1 id="hero-title" className="display text-display text-ink">
              <LineReveal
                lines={[
                  "Tailoring made",
                  <span key="convenient" className="serif">
                    convenient.
                  </span>,
                ]}
              />
            </h1>
            <p className="label mt-4 text-ink-soft">{site.hours}</p>
            <div className="mt-4 flex justify-end">
              <StepRail />
            </div>
            <div className="mt-6 flex justify-end">
              <Button href="/#book">Book a pickup</Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
