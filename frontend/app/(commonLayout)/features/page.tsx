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
    "Explore CampusFix features: AI photo intake, #NUB ticket tracking, Staff Workbench, live chat, reporter verification, and volunteer QR certificates.",
};

export default function FeaturesPage() {
  return (
    <>
      <Navbar />
      <main>
        <PageHero
          badgeIcon={Sparkles}
          badgeText="Platform Capabilities"
          titlePrefix="Built for fast, accountable"
          titleHighlight="campus repairs."
          description="From AI photo intake and workload-aware dispatch to after-repair verification and volunteer certificates, every step stays transparent."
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
