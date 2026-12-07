import { Booking } from "@/components/sections/Booking";
import { Gallery } from "@/components/sections/Gallery";
import { Hero } from "@/components/sections/Hero";
import { Marquee } from "@/components/ui/Marquee";
import { Pricing } from "@/components/sections/Pricing";
import { Process } from "@/components/sections/Process";
import { ServiceArea } from "@/components/sections/ServiceArea";
import { Services } from "@/components/sections/Services";
import { Story } from "@/components/sections/Story";
import { getHomeContent } from "@/lib/sanity/queries";

export default async function HomePage() {
  const content = await getHomeContent();

  return (
    <main>
      <Hero />
      <Marquee />
      <Process />
      <ServiceArea />
      <Gallery images={content.work} />
      <Services items={content.services} />
      <Pricing rows={content.prices} />
      <Story line={content.storyLine} credit={content.founder} />
      <Booking />
    </main>
  );
}
