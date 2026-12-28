import type { Metadata } from "next";
import { Building2 } from "lucide-react";
import CtaBanner from "@/components/home/CtaBanner";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import AboutContent from "@/components/marketing/AboutContent";
import PageHero from "@/components/marketing/PageHero";

export const metadata: Metadata = {
  title: "About – CampusFix",
  description:
    "Learn how CampusFix brings transparent ticket tracking, priority accountability, and verified campus maintenance to Northern University Bangladesh.",
};

const HERO_STATS = [
  { label: "Ticket Tracking", value: "24/7 Live" },
  { label: "Role Workspaces", value: "3 Portals" },
  { label: "Issue Traceability", value: "100% Audited" },
  { label: "Repair Proof", value: "Photo + Verify" },
];

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main>
        <PageHero
          badgeIcon={Building2}
          badgeText="About CampusFix"
          titlePrefix="Zero lost complaints. Every campus fix"
          titleHighlight="accountable."
          description="CampusFix connects students, teachers, maintenance technicians, and campus administrators in one fast, auditable operations workflow."
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto">
            {HERO_STATS.map((stat) => (
              <div
                key={stat.label}
                className="glass rounded-2xl px-4 py-3 text-center"
              >
                <p className="text-sm sm:text-base font-extrabold text-white">
                  {stat.value}
                </p>
                <p className="text-[11px] text-slate-300 font-medium mt-0.5">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </PageHero>

        <AboutContent />
        <CtaBanner variant="gradient" />
      </main>
      <Footer />
    </>
  );
}
