import PublicLayout from "../components/layout/PublicLayout";
import Hero from "../components/lading/Hero";
import FeatureSection from "../components/lading/FeatureSection";


export default function LandingPage() {
  return (
    <PublicLayout>
      <Hero />
      <FeatureSection />
    </PublicLayout>
  );
}