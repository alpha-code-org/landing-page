import { dotPatterns } from "@/utils/dot-patterns";
import { BookingButton } from "./booking-button";
import { HeroWorkflow } from "./hero-workflow";
import { ThemedLogo } from "./themed-logo";

const Hero = () => {
  return (
    <section className="relative isolate flex min-h-svh w-full items-center overflow-hidden py-24 antialiased">
      <div
        className="pointer-events-none absolute inset-0 -z-20 opacity-30 dark:hidden"
        style={{ backgroundImage: dotPatterns.light.default }}
      />
      <div
        className="pointer-events-none absolute inset-0 -z-20 hidden opacity-30 dark:block"
        style={{ backgroundImage: dotPatterns.dark.default }}
      />
      <HeroWorkflow className="absolute -z-10 hidden opacity-20 xl:block" />

      <div className="mx-auto w-full max-w-400 px-4 md:px-[5%]">
        {/* The glow keeps the title readable over the graph in both themes */}
        <div className="dark:before:from-dark-bg relative w-fit before:absolute before:-inset-x-60 before:-inset-y-40 before:-z-5 before:bg-radial before:from-stone-100 before:from-40% before:to-transparent before:to-70%">
          <p className="flex items-center gap-2 text-4xl font-bold text-neutral-900 sm:text-6xl md:text-7xl dark:text-white">
            {/* Decorative: the text next to it already names the brand */}
            <ThemedLogo alt="" width={80} height={77} className="mr-2 w-10 sm:w-16" />
            <span className="text-brand-alpha dark:text-brand-alpha-dark">Alpha</span>{" "}
            <span className="text-brand-code">Code</span>
          </p>
          <h1 className="mt-4 mb-4 max-w-2xl text-lg font-semibold text-neutral-600 sm:text-2xl md:text-3xl dark:text-neutral-200">
            AI automation for small business.
          </h1>
          <BookingButton className="bg-brand-code hover:text-brand-code border-slate-800 font-bold text-white transition-colors hover:bg-white">
            Book a free review
          </BookingButton>
        </div>
      </div>
    </section>
  );
};

export default Hero;
