import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import CtaBanner from "@/components/home/CtaBanner";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import FeaturesContent from "@/components/marketing/FeaturesContent";
import PageHero from "@/components/marketing/PageHero";

export const metadata: Metadata = {
  title: "Features – CampusFix",
  description:
    "Explore CampusFix features: multi-photo reporting, workload-aware admin dispatch, dedicated Staff Workbench, live chat, and reporter verification.",
};

export default function FeaturesPage() {
  return (
    <>
      <Navbar />
      <main>
        <PageHero
          badgeIcon={Sparkles}
          badgeText="Platform Capabilities"
          titlePrefix="Engineered for rapid campus"
          titleHighlight="issue resolution."
          description="From Before-Repair intake photos and smart dispatch to Staff Workbench templates and 5-star verification, every module keeps campus operations moving."
        >
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/dashboard"
              className="btn-primary px-8 py-3.5 text-white text-sm font-bold rounded-full"
            >
              Launch Dashboard
            </Link>
            <Link
              href="/about"
              className="glass px-8 py-3.5 text-white text-sm font-bold rounded-full hover:bg-white/20 transition"
            >
              See How Roles Work
            </Link>
          </div>
        </PageHero>

        <FeaturesContent />
        <CtaBanner variant="gradient" />
      </main>
      <Footer />
    </>
  );
}
