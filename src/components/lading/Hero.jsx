import { BookOpen, ArrowRight, Info } from "lucide-react";
import heroImg from "../../assets/library-hero.webp";
import Navbar from "../layout/Navbar";
import Button from "../common/Button";
import WaveDivider from "./WaveDivider";
import GetStartedCard from "./GetStartedCard";

export default function Hero() {
  return (
    <section className="relative isolate flex min-h-[450px] flex-col overflow-hidden lg:min-h-[640px]">
      <img
        src={heroImg}
        alt="Modern library building at dusk"
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#10231f]/90 via-[#10231f]/60 to-[#10231f]/30" />

      <Navbar />

      <div className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-8 px-6 pb-32 pt-10 text-white sm:pb-36 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16 lg:pb-40">
        <div className="max-w-3xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-amber-100/90">
            SilidAklat
          </p>
          <h1 className="text-4xl font-bold leading-[1.08] tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)] sm:text-5xl lg:text-6xl">
            Find your next good read.
          </h1>

          <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/90 sm:text-xl">
            Browse the collection, request a book, and keep track of due dates in one place.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Button to="/books" size="lg">
              <BookOpen className="h-5 w-5" /> Browse Books <ArrowRight className="h-5 w-5" />
            </Button>
            <Button to="/about" variant="outline" size="lg">
              <Info className="h-5 w-5" /> How it works
            </Button>
          </div>
        </div>

        <GetStartedCard />
      </div>

      <WaveDivider />
    </section>
  );
}