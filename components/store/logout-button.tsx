"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function LogoutButton() {
  const router = useRouter();
  const logOut = async () => {
    const { error } = await authClient.signOut().catch(() => ({ error: true }));
    if (error) {
      toast.error("We couldn't log you out. Try again.");
      return;
    }
    router.replace("/login");
    router.refresh();
  };
  return (
    <Button variant="outline" size="lg" className="rounded-full bg-white" onClick={logOut}>
      <LogOut /> Log out
    </Button>
  );
}
