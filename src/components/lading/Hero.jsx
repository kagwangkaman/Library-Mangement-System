import { BookOpen, ArrowRight, Info } from "lucide-react";
import heroImg from "../../assets/library-hero.jpg";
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
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-900/60 via-slate-900/20 to-transparent" />

      <Navbar />

      <div className="mx-auto grid w-full max-w-7xl flex-1 items-start gap-10 px-6 pb-48 pt-16 text-white lg:grid-cols-[1fr_26rem]">
        <div>
          <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight drop-shadow-[0_8px_12px_rgba(10,10,10,0.8)] sm:text-6xl lg:text-7xl">
            Your Library,
            <br />
            At Your Fingertips
          </h1>

          <p className="mt-6 max-w-xl text-xl leading-relaxed text-white/95 drop-shadow-[0_10px_12px_rgba(10,10,10,0.6)]">
            Discover, borrow, and explore a world of knowledge with our Library Management System.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Button to="/books" size="lg">
              <BookOpen className="h-5 w-5" /> Browse Books <ArrowRight className="h-5 w-5" />
            </Button>
            <Button to="/about" variant="outline" size="lg">
              <Info className="h-5 w-5" /> Learn More
            </Button>
          </div>
        </div>

        <GetStartedCard />
      </div>

      <WaveDivider />
    </section>
  );
}