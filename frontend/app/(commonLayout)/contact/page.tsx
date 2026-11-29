import type { Metadata } from "next";
import { Mail } from "lucide-react";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import ContactContent from "@/components/marketing/ContactContent";
import PageHero from "@/components/marketing/PageHero";

export const metadata: Metadata = {
  title: "Contact – CampusFix",
  description:
    "Reach the CampusFix facilities desk, IT support team, or system administrators at Northern University Bangladesh.",
};

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main>
        <PageHero
          badgeIcon={Mail}
          badgeText="Campus Support & Operations"
          titlePrefix="Need help or urgent dispatch?"
          titleHighlight="Reach us."
          description="Connect with our facilities dispatchers, IT & Wi-Fi support hub, or operations admins for account approvals and campus escalations."
        />

        <ContactContent />
      </main>
      <Footer />
    </>
  );
}
