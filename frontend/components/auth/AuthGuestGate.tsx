import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "@/services/auth.server";

/**
 * Server-only guard rendered inside <Suspense> (required by Next.js Cache Components)
 * so authenticated users are redirected away from /login or /register before rendering forms.
 */
export async function AuthGuestGate({ children }: { children: React.ReactNode }) {
  const session = await getServerSession();
  if (session) {
    redirect("/dashboard");
  }

  return <>{children}</>;
}

export function AuthGuestSuspense({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={children}>{<AuthGuestGate>{children}</AuthGuestGate>}</Suspense>;
}
