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
      <body className={`${plusJakarta.variable} ${playfair.variable} ${cinzel.variable} ${greatVibes.variable} font-jakarta antialiased text-slate-900 bg-slate-50 overflow-x-hidden selection:bg-indigo-500 selection:text-white`}>
        <QueryProvider>
          {children}
          <FloatingAiWidget />
        </QueryProvider>
      </body>
    </html>
  );
}
