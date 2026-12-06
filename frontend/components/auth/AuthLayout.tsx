import Image from "next/image";
import { CheckCircle2 } from "lucide-react";
import LottiePlayer from "@/components/auth/LottiePlayer";
import Navbar from "@/components/layout/Navbar";

interface AuthLayoutProps {
  children: React.ReactNode;
  animationPath: string;
  variant: "login" | "register";
}

const HIGHLIGHTS = [
  "Instant #NUB Ticket Tracking",
  "Direct Staff Live Chat",
  "Verified Service Certificates",
] as const;

export default function AuthLayout({
  children,
  animationPath,
  variant,
}: AuthLayoutProps) {
  const isLogin = variant === "login";
  const backdropImage = isLogin ? "/campus-hero.jpg" : "/hero_img.jpg";

  const showcaseGradient = isLogin
    ? "bg-gradient-to-br from-indigo-50/95 via-sky-50/90 to-cyan-50/95"
    : "bg-gradient-to-br from-violet-50/95 via-indigo-50/90 to-sky-50/95";

  return (
    <div className="relative isolate min-h-screen text-slate-900 overflow-x-hidden flex flex-col">
      {/* Blurred Campus Photo Backdrop */}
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

      {/* Luminous Indigo / Sky Glass Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-20"
        style={{
          background:
            "radial-gradient(60% 50% at 15% 18%, rgba(99, 102, 241, 0.28), transparent 65%), radial-gradient(50% 45% at 85% 82%, rgba(6, 182, 212, 0.26), transparent 65%), linear-gradient(145deg, rgba(15, 23, 42, 0.36) 0%, rgba(30, 58, 138, 0.26) 50%, rgba(15, 23, 42, 0.44) 100%)",
        }}
      />

      {/* Website fixed frosted blur Navbar */}
      <Navbar variant="light" />

      {/* Main Centered Glassmorphism Auth Container */}
      <main className="flex-1 w-11/12 sm:w-10/12 max-w-6xl mx-auto pt-28 pb-12 md:pt-32 md:pb-16 flex items-center justify-center">
        <div className="w-full rounded-[2rem] bg-white/90 backdrop-blur-2xl border border-white/80 shadow-[0_40px_100px_-25px_rgba(15,23,42,0.5)] grid lg:grid-cols-12 overflow-hidden animate-in fade-in slide-in-from-bottom-3 duration-500">
          {/* Left Showcase Panel */}
          <section
            className={`hidden lg:flex lg:col-span-6 flex-col justify-between p-10 xl:p-12 border-r border-slate-200/60 ${showcaseGradient}`}
          >
            <div className="my-auto py-4">
              <LottiePlayer animationPath={animationPath} />
            </div>

            <div className="space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Why CampusFix
              </p>
              <div className="flex flex-wrap gap-2">
                {HIGHLIGHTS.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 border border-slate-200/80 text-[11px] font-bold text-slate-700 shadow-2xs"
                  >
                    <CheckCircle2 size={12} className="text-emerald-500 shrink-0" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Right Form Panel */}
          <section className="lg:col-span-6 bg-white/95 p-7 sm:p-10 md:p-12 lg:p-14 flex flex-col justify-center">
            {children}
          </section>
        </div>
      </main>
    </div>
  );
}
