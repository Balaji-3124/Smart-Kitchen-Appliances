import { ResetPasswordForm } from "@/components/auth/PasswordForms";
import { PageShell } from "@/components/ui/PageShell";

export default async function ResetPasswordPage({ params }: { params: Promise<{ uidb64: string; token: string }> }) {
  const { uidb64, token } = await params;
  return (
    <PageShell title="Reset password">
      <div className="max-w-md rounded-2xl border border-border bg-surface p-6"><ResetPasswordForm uidb64={uidb64} token={token} /></div>
    </PageShell>
  );
}
