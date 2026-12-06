import { Suspense } from "react";
import type { Metadata } from "next";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import VerifyCertificateContent from "@/components/certificates/VerifyCertificateContent";

export const metadata: Metadata = {
  title: "Verify Credential – CampusFix",
  description:
    "Publicly verify official CampusFix volunteer service hours and authentic contributor certificates.",
};

async function VerifyCredentialGate({
  params,
}: {
  params: Promise<{ certificateCode: string }>;
}) {
  const { certificateCode } = await params;
  return <VerifyCertificateContent certificateCode={certificateCode} />;
}

function VerifySkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 pt-36 px-4 max-w-6xl mx-auto space-y-6 animate-pulse">
      <div className="h-44 rounded-[2rem] bg-slate-200" />
      <div className="h-96 rounded-[2rem] bg-white border border-slate-200" />
    </div>
  );
}

export default function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ certificateCode: string }>;
}) {
  return (
    <>
      <Suspense fallback={<div className="h-20 fixed top-0 inset-x-0 z-50" />}>
        <Navbar />
      </Suspense>
      <main className="bg-slate-50 min-h-screen">
        <Suspense fallback={<VerifySkeleton />}>
          <VerifyCredentialGate params={params} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
