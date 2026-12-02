import heroImg from "../../assets/library-hero.webp";
import Navbar from "./Navbar";

export default function PageBanner({ title, text }) {
  return (
    <section className="relative isolate bg-slate-800 text-white">
      {/* the image sits in its own clipped box so the mobile menu isn't cut off */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <img src={heroImg} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-r from-slate-900/85 via-slate-900/60 to-slate-900/30" />
      </div>

      <Navbar />

      <div className="mx-auto max-w-7xl px-6 pb-14 pt-12 sm:pb-16 sm:pt-16">
        <h1 className="text-4xl font-extrabold tracking-tight [text-shadow:0_2px_4px_rgba(0,0,0,0.6),0_8px_24px_rgba(0,0,0,0.5)] sm:text-5xl">
          {title}
        </h1>
        {text && (
          <p className="mt-3 max-w-2xl text-lg text-white/90 [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]">
            {text}
          </p>
        )}
      </div>
    </section>
  );
}