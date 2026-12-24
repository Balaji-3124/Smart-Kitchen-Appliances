import Link from "next/link";
import { LoginForm } from "@/components/auth/AuthForms";
import { PageShell } from "@/components/ui/PageShell";

export default function LoginPage() {
  return (
    <PageShell title="Sign in" intro="Access your account to submit reviews and manage your profile.">
      <div className="max-w-md rounded-2xl border border-border bg-surface p-6">
        <LoginForm />
        <p className="mt-5 text-sm text-text-secondary">New here? <Link href="/register" className="font-semibold text-brand">Create an account</Link></p>
      </div>
    </PageShell>
  );
}
