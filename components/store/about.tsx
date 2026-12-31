import Image from "next/image";

export function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="frame mt-4 grid scroll-mt-4 overflow-hidden bg-forest text-primary-foreground lg:mt-5 lg:grid-cols-2"
    >
      <div className="self-center px-5 py-12 lg:py-24 lg:pl-[8.2%]">
        <h2 id="about-title" className="type-wide text-4xl leading-none text-balance lg:text-6xl">
          Nobody handed us a script
        </h2>
        <div className="mt-6 max-w-[52ch] space-y-4 text-lg leading-relaxed text-mint/85">
          <p>
            OFFSCRIPT makes beanies with something to say: big patches, clashing stripes, metal studs, a name tag where the
            logo should be.
          </p>
          <p>Wear it over your eyes. Wear it inside out. There are no styling notes, because that was never the point.</p>
        </div>
      </div>
      <div className="relative h-[26rem] self-end lg:h-[38rem]">
        <Image
          src="/about-model.webp"
          alt="Model wearing a pink camo beanie, hand on chin"
          fill
          sizes="(min-width: 1024px) 700px, 100vw"
          className="object-contain object-right-bottom"
        />
      </div>
    </section>
  );
}
