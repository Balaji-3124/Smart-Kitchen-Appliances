import KikoChat from "@/components/kiko/KikoChat";
import KikoVisual from "@/components/kiko/KikoVisual";
import { PageShell } from "@/components/ui/PageShell";

export default function KikoPage() {
  return (
    <PageShell title="Ask KIKO" intro="Chat with the backend-powered kitchen appliance assistant.">
      <div className="grid max-w-6xl gap-6 lg:grid-cols-[360px_1fr]">
        <KikoVisual />
        <KikoChat />
      </div>
    </PageShell>
  );
}
