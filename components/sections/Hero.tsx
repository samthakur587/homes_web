import { Button } from "@/components/ui/Button";
import { LineReveal } from "@/components/ui/LineReveal";
import { StepRail } from "@/components/ui/StepRail";
import { HeroFrame } from "@/components/sections/HeroFrame";
import { heroImage, site } from "@/content/site";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="hero-hold relative" data-hero>
      <div className="hero-screen sticky top-[var(--header-h)] h-[calc(100svh-var(--header-h))] bg-bone">
        <figure className="absolute inset-0" data-cursor="view">
          <HeroFrame
            src={heroImage.src}
            alt="An olive blouse laid beside its cutting diagram"
            width={heroImage.width}
            height={heroImage.height}
            blur={heroImage.blur}
          />
        </figure>
        <div className="relative z-10 flex justify-end px-[var(--gutter)] pt-8">
          <div className="max-w-[22rem] bg-bone px-5 py-4 text-right">
            <h1 id="hero-title" className="display text-display">
              <LineReveal
                lines={[
                  "Tailoring made",
                  <span key="convenient" className="serif">
                    convenient.
                  </span>,
                ]}
              />
            </h1>
            <p className="label mt-3 text-mid">{site.hours}</p>
            <div className="mt-3 flex justify-end">
              <StepRail />
            </div>
            <div className="mt-5 flex justify-end">
              <Button href="/#book">Book a pickup</Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
