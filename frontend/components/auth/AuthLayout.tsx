import Navbar from "@/components/layout/Navbar";
import LottiePlayer from "@/components/auth/LottiePlayer";

interface AuthLayoutProps {
  children: React.ReactNode;
  animationPath: string;
  variant: "login" | "register";
}

export default function AuthLayout({
  children,
  animationPath,
  variant,
}: AuthLayoutProps) {
  const showcaseGradient =
    variant === "login"
      ? "bg-gradient-to-br from-indigo-50 via-sky-50/70 to-cyan-50"
      : "bg-gradient-to-br from-violet-50 via-indigo-50/70 to-sky-50";

  return (
    <div className="relative isolate min-h-screen bg-slate-50 text-slate-900 overflow-x-hidden flex flex-col">
      {/* Website fixed frosted blur Navbar */}
      <Navbar variant="light" />

      {/* Subtle decorative glows matching Home Page light sections */}
      <div className="absolute -top-10 -left-32 w-[26rem] h-[26rem] rounded-full bg-indigo-200/45 blur-[110px] -z-10 pointer-events-none" />
      <div className="absolute top-12 right-1/4 w-[20rem] h-[20rem] rounded-full bg-cyan-200/35 blur-[100px] -z-10 pointer-events-none" />
      <div className="absolute bottom-0 -right-32 w-[28rem] h-[28rem] rounded-full bg-sky-200/45 blur-[110px] -z-10 pointer-events-none" />

      {/* Main content spaced cleanly below fixed navbar */}
      <main className="flex-1 w-11/12 sm:w-10/12 max-w-6xl mx-auto pt-28 pb-12 md:pt-32 md:pb-16 flex items-center justify-center">
        <div className="w-full bg-white rounded-[2rem] border border-slate-200/80 shadow-[0_40px_90px_-35px_rgba(49,46,129,0.28)] grid lg:grid-cols-12 animate-in fade-in slide-in-from-bottom-3 duration-500">
          {/* Left pastel illustration panel */}
          <section
            className={`hidden lg:flex lg:col-span-6 items-center justify-center p-10 xl:p-12 lg:rounded-l-[2rem] ${showcaseGradient}`}
          >
            <LottiePlayer animationPath={animationPath} />
          </section>

          {/* Right white form panel */}
          <section className="lg:col-span-6 bg-white rounded-[2rem] lg:rounded-l-none lg:rounded-r-[2rem] p-7 sm:p-10 md:p-12 lg:p-14 flex flex-col justify-center">
            {children}
          </section>
        </div>
      </main>
    </div>
  );
}
