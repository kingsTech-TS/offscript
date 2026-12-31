import { About } from "@/components/store/about";
import { BeanieMarquee } from "@/components/store/beanie-marquee";
import { Contact } from "@/components/store/contact";
import { Featured } from "@/components/store/featured";
import { Hero } from "@/components/store/hero";
import { ShopGrid } from "@/components/store/shop-grid";
import { SiteHeader } from "@/components/store/site-header";

export default function Home() {
  return (
    <div className="p-3 lg:p-5">
      <main>
        <div className="frame @container relative overflow-hidden">
          <SiteHeader />
          <Hero />
          <Featured />
        </div>
        <BeanieMarquee />
        <ShopGrid />
        <About />
      </main>
      <Contact />
    </div>
  );
}
