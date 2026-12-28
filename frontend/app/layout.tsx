import type { Metadata } from "next";
import {
  Cinzel,
  Great_Vibes,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from "next/font/google";
import FloatingAiWidget from "@/components/ai/FloatingAiWidget";
import QueryProvider from "@/providers/QueryProvider";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["600", "700", "800"],
});

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cert-serif",
  weight: ["600", "700"],
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  variable: "--font-cert-script",
  weight: ["400"],
});

export const metadata: Metadata = {
  title: "CampusFix – A Better Campus For Everyone",
  description:
    "Report campus problems, track progress, and help us keep our university clean, safe and well-maintained.",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${plusJakarta.variable} ${playfair.variable} ${cinzel.variable} ${greatVibes.variable} font-jakarta antialiased text-slate-900 bg-[#F7F9FC] overflow-x-hidden selection:bg-[#1E3A8A] selection:text-white`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-50 overflow-hidden"
        >
          <div className="absolute -top-32 -left-24 h-[34rem] w-[34rem] rounded-full bg-[#DBEAFE]/35 blur-3xl" />
          <div className="absolute -top-24 -right-24 h-[30rem] w-[30rem] rounded-full bg-[#FEF3C7]/25 blur-3xl" />
        </div>
        <QueryProvider>
          {children}
          <FloatingAiWidget />
        </QueryProvider>
      </body>
    </html>
  );
}
