import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = {
  title: "Register",
  description: "Create an account",
};

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create your account"
      description="Set up an account, then fill in your portfolio one section at a time."
    >
      <RegisterForm />
    </AuthShell>
  );
}
