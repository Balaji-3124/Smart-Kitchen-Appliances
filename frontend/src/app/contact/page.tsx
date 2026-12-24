import ContactForm from "@/components/forms/ContactForm";
import { PageShell } from "@/components/ui/PageShell";

export default function ContactPage() {
  return (
    <PageShell title="Contact Us" intro="Send an inquiry to the Smart Kitchen Appliances team.">
      <div className="max-w-3xl"><ContactForm /></div>
    </PageShell>
  );
}
