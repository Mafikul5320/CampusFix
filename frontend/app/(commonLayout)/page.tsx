import Navbar from "@/components/layout/Navbar";
import HeroSection from "@/components/home/HeroSection";
import FeaturesStrip from "@/components/home/FeaturesStrip";
import RecentReportsPreview from "@/components/home/RecentReportsPreview";
import HowItWorksSection from "@/components/home/HowItWorksSection";
import CtaBanner from "@/components/home/CtaBanner";
import Footer from "@/components/layout/Footer";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <FeaturesStrip />
        <RecentReportsPreview />
        <HowItWorksSection />
        <CtaBanner />
      </main>
      <Footer />
    </>
  );
}
