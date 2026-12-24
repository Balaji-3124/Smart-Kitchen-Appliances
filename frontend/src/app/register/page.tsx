import { RegisterForm } from "@/components/auth/AuthForms";
import { PageShell } from "@/components/ui/PageShell";

export default function RegisterPage() {
  return (
    <PageShell title="Create an account" intro="Registration requires email verification through the OTP sent by the backend.">
      <div className="max-w-md rounded-2xl border border-border bg-surface p-6"><RegisterForm /></div>
    </PageShell>
  );
}
