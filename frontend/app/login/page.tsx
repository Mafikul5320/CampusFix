import type { Metadata } from "next";
import { AuthGuestSuspense } from "@/components/auth/AuthGuestGate";
import AuthLayout from "@/components/auth/AuthLayout";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Login – CampusFix",
  description: "Sign in to your CampusFix account to report and track campus issues.",
};

export default function LoginPage() {
  return (
    <AuthGuestSuspense>
      <AuthLayout animationPath="/login_animation.json" variant="login">
        <LoginForm />
      </AuthLayout>
    </AuthGuestSuspense>
  );
}
