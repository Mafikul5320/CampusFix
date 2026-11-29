import type { Metadata } from "next";
import { Leaf } from "lucide-react";
import CtaBanner from "@/components/home/CtaBanner";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import CampusImpactContent from "@/components/marketing/CampusImpactContent";
import PageHero from "@/components/marketing/PageHero";

export const metadata: Metadata = {
  title: "Better Campus – CampusFix Impact",
  description:
    "Live campus resolution rate, building performance, and smarter university maintenance metrics powered by CampusFix.",
};

export default function CampusImpactPage() {
  return (
    <>
      <Navbar />
      <main>
        <PageHero
          badgeIcon={Leaf}
          badgeText="Better Campus Initiative"
          titlePrefix="Building a cleaner, smarter"
          titleHighlight="university."
          description="Real-time resolution rates, building performance, and average response metrics straight from CampusFix's live maintenance database."
        />

        <CampusImpactContent />
        <CtaBanner variant="gradient" />
      </main>
      <Footer />
    </>
  );
}
