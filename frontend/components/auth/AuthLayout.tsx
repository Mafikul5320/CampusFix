import Image from "next/image";
import { Award, CheckCircle2, MessageSquare } from "lucide-react";
import LottiePlayer from "@/components/auth/LottiePlayer";
import Navbar from "@/components/layout/Navbar";

interface AuthLayoutProps {
  children: React.ReactNode;
  animationPath: string;
  variant: "login" | "register";
}

const HIGHLIGHTS = [
  { icon: CheckCircle2, text: "Track repairs with #NUB ticket codes" },
  { icon: MessageSquare, text: "Direct chat with maintenance staff" },
  { icon: Award, text: "Earn verified volunteer certificates" },
] as const;

export default function AuthLayout({
  children,
  animationPath,
  variant,
}: AuthLayoutProps) {
  const isLogin = variant === "login";
  const backdropImage = isLogin ? "/campus-hero.jpg" : "/hero_img.jpg";

  return (
    <div className="relative isolate min-h-screen text-slate-900 overflow-x-hidden flex flex-col">
      {/* Softly Blurred Campus Photo Backdrop */}
      <div className="fixed inset-0 -z-30 pointer-events-none overflow-hidden">
        <Image
          src={backdropImage}
          alt="CampusFix university campus backdrop"
          fill
          priority
          unoptimized
          className="object-cover object-center blur-[7px] scale-105"
        />
      </div>

      {/* Luminous Porcelain-Sapphire & Champagne Ambient Scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-20"
        style={{
          background:
            "radial-gradient(60% 50% at 15% 18%, rgba(219, 234, 254, 0.45), transparent 65%), radial-gradient(50% 45% at 85% 82%, rgba(254, 243, 199, 0.35), transparent 65%), linear-gradient(145deg, rgba(23, 37, 84, 0.42) 0%, rgba(30, 58, 138, 0.28) 50%, rgba(23, 37, 84, 0.48) 100%)",
        }}
      />

      {/* Website fixed frosted blur Navbar */}
      <Navbar variant="light" />

      {/* Main Centered Luminous Glassmorphism Auth Container */}
      <main className="flex-1 w-11/12 sm:w-10/12 max-w-6xl mx-auto pt-28 pb-12 md:pt-32 md:pb-16 flex items-center justify-center">
        <div className="w-full rounded-[2rem] bg-white/95 backdrop-blur-2xl border border-slate-200/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_28px_72px_-24px_rgba(30,58,138,0.28)] grid lg:grid-cols-12 overflow-hidden animate-in fade-in slide-in-from-bottom-3 duration-500">
          {/* Left Porcelain-Sapphire Showcase Panel */}
          <section className="hidden lg:flex lg:col-span-6 flex-col justify-between p-10 xl:p-12 border-r border-slate-200/75 bg-gradient-to-br from-[#F7F9FC] via-[#EFF6FF]/90 to-[#FDF8EC]/80">
            <div className="my-auto py-4">
              <LottiePlayer animationPath={animationPath} />
            </div>

            <div className="space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                Why CampusFix
              </p>
              <div className="flex flex-wrap gap-2">
                {HIGHLIGHTS.map(({ icon: Icon, text }) => (
                  <span
                    key={text}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 border border-slate-200/90 text-[11px] font-bold text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                  >
                    <Icon size={12} strokeWidth={1.75} className="text-[#1E3A8A] shrink-0" />
                    <span>{text}</span>
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Right Form Panel */}
          <section className="lg:col-span-6 bg-white p-7 sm:p-10 md:p-12 lg:p-14 flex flex-col justify-center">
            {children}
          </section>
        </div>
      </main>
    </div>
  );
}
