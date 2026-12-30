import { Suspense } from "react";
import type { Metadata } from "next";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import VerifyCertificateContent from "@/components/certificates/VerifyCertificateContent";

export const metadata: Metadata = {
  title: "Verify Certificate – CampusFix",
  description:
    "Publicly verify official CampusFix volunteer service hours and authentic contributor certificates by Credential ID.",
};

export default function VerifyIndexPage() {
  return (
    <>
      <Suspense fallback={<div className="h-20 fixed top-0 inset-x-0 z-50" />}>
        <Navbar />
      </Suspense>
      <main className="bg-slate-50 min-h-screen">
        <VerifyCertificateContent />
      </main>
      <Footer />
    </>
  );
}
