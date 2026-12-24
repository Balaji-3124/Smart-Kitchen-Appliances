import { ForgotPasswordForm } from "@/components/auth/PasswordForms";
import { PageShell } from "@/components/ui/PageShell";

export default function ForgotPasswordPage() {
  return (
    <PageShell title="Forgot your password?" intro="Enter your email to receive a reset link when an active account exists.">
      <div className="max-w-md rounded-2xl border border-border bg-surface p-6"><ForgotPasswordForm /></div>
    </PageShell>
  );
}
