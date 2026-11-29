import type { Metadata } from "next";
import { AuthGuestSuspense } from "@/components/auth/AuthGuestGate";
import AuthLayout from "@/components/auth/AuthLayout";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create Account – CampusFix",
  description: "Create a CampusFix account to help keep your university clean and safe.",
};

export default function RegisterPage() {
  return (
    <AuthGuestSuspense>
      <AuthLayout animationPath="/reg_animation.json" variant="register">
        <RegisterForm />
      </AuthLayout>
    </AuthGuestSuspense>
  );
}
