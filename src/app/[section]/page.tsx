import Link from "next/link";
import { ArrowLeft, MessageSquareText, Settings, WalletCards } from "lucide-react";
import { notFound } from "next/navigation";

const sections = {
  messages: {
    title: "Messages",
    description: "Client conversations will live alongside the contracts and milestones they refer to.",
    icon: MessageSquareText,
  },
  wallet: {
    title: "Wallet",
    description: "Contract payments, hub fees, and withdrawals will be managed from one clear ledger.",
    icon: WalletCards,
  },
  settings: {
    title: "Settings",
    description: "Your profile, notifications, security, and workspace preferences will be managed here.",
    icon: Settings,
  },
};

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const content = sections[section as keyof typeof sections];
  if (!content) notFound();
  const Icon = content.icon;

  return (
    <div className="placeholder-page">
      <section className="placeholder-card">
        <span className="section-icon"><Icon size={21} /></span>
        <span className="page-kicker">Connected workspace</span>
        <h1>{content.title}</h1>
        <p>{content.description} The shared navigation is ready; this module can be connected to the live service next.</p>
        <Link className="button button-secondary" href="/"><ArrowLeft size={16} /> Back to dashboard</Link>
      </section>
    </div>
  );
}
