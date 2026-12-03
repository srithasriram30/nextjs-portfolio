import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to your account",
};

export default function LoginPage() {
  return (
    <AuthShell
      title="Log in"
      description="Pick up where you left off on your portfolio."
    >
      <LoginForm />
    </AuthShell>
  );
}
