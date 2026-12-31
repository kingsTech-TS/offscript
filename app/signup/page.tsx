import type { Metadata } from "next";
import { AuthPage } from "@/components/store/auth-page";

export const metadata: Metadata = { title: "Create account" };

export default function SignupPage({ searchParams }: PageProps<"/signup">) {
  return (
    <AuthPage mode="signup" title="Join OFFSCRIPT" intro="Create an account to check out." searchParams={searchParams} />
  );
}
