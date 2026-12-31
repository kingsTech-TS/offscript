import type { Metadata } from "next";
import { AuthPage } from "@/components/store/auth-page";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthPage mode="login" title="Welcome back" intro="Log in to check out and see your account." searchParams={searchParams} />
  );
}
