import { Hero } from "@/components/home/Hero";
import { ServicePicker } from "@/components/home/ServicePicker";
import { Packages } from "@/components/home/Packages";
import { EndToEnd } from "@/components/home/EndToEnd";
import { Brands } from "@/components/home/Brands";
import { Team } from "@/components/home/Team";
import { Work } from "@/components/home/Work";
import { Globe } from "@/components/home/Globe";
import { Questions } from "@/components/home/Questions";
import { Culture } from "@/components/home/Culture";
import { Closing } from "@/components/home/Closing";

import { getBrands } from "@/lib/brands";
import { getReels } from "@/lib/reels";

export default async function HomePage() {
  const [brands, reels] = await Promise.all([getBrands(), getReels()]);
  return (
    <div className="relative">
      <Hero />
      <ServicePicker />
      <Packages />
      <EndToEnd />
      <Brands clients={brands} />
      <Team />
      <Work reels={reels} />
      <Globe />
      <Questions />
      <Culture />
      <Closing />
    </div>
  );
}
