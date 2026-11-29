import { Suspense } from "react";
import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import CtaBanner from "@/components/home/CtaBanner";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import PageHero from "@/components/marketing/PageHero";
import TrackProgressContent from "@/components/marketing/TrackProgressContent";

export const metadata: Metadata = {
  title: "Track Progress – CampusFix",
  description:
    "Look up any #NUB campus ticket code to track live repair progress, assigned maintenance staff, and full audit history.",
};

function TrackerSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 -mt-20 pb-20 space-y-6 animate-pulse">
      <div className="h-36 rounded-[2rem] bg-white border border-slate-200 shadow-lg" />
      <div className="h-64 rounded-[2rem] bg-white border border-slate-200" />
    </div>
  );
}

export default function TrackPage() {
  return (
    <>
      <Navbar />
      <main>
        <PageHero
          badgeIcon={MapPin}
          badgeText="Real-Time Issue Tracker"
          titlePrefix="Track progress with"
          titleHighlight="real-time updates."
          description="Search any #NUB ticket code or pick a recent report to follow live status milestones, assigned staff, and audit timestamps."
        />

        <Suspense fallback={<TrackerSkeleton />}>
          <TrackProgressContent />
        </Suspense>

        <CtaBanner variant="gradient" />
      </main>
      <Footer />
    </>
  );
}
