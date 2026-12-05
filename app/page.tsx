import { Hero } from "@/components/home/Hero";
import { ServicePicker } from "@/components/home/ServicePicker";
import { Packages } from "@/components/home/Packages";
import { EndToEnd } from "@/components/home/EndToEnd";
import { Brands } from "@/components/home/Brands";
import { WhatWeDo } from "@/components/home/WhatWeDo";
import { Team } from "@/components/home/Team";
import { Work } from "@/components/home/Work";
import { Globe } from "@/components/home/Globe";
import { Questions } from "@/components/home/Questions";
import { Culture } from "@/components/home/Culture";
import { LetsWork } from "@/components/home/LetsWork";

import { getBrands } from "@/lib/brands";

export default async function HomePage() {
  const brands = await getBrands();
  return (
    <div className="relative">
      <Hero />
      <ServicePicker />
      <Packages />
      <EndToEnd />
      <Brands clients={brands} />
      <WhatWeDo />
      <Team />
      <Work />
      <Globe />
      <Questions />
      <Culture />
      <LetsWork />
    </div>
  );
}
