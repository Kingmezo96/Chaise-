"use client";

import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  FileSignature,
  Plus,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useChaise } from "@/context/chaise-context";
import { formatDate, formatMoney, shortHubName } from "@/lib/format";
import { StatusPill } from "@/components/status-pill";

export default function DashboardPage() {
  const { contracts, bookings } = useChaise();
  const activeContracts = contracts.filter((contract) => contract.status === "Active");
  const activeValue = activeContracts.reduce((total, contract) => total + contract.value, 0);
  const paidValue = contracts
    .flatMap((contract) => contract.milestones)
    .filter((milestone) => milestone.status === "Paid")
    .reduce((total, milestone) => total + milestone.amount, 0);
  const nextBooking = bookings[0];

  return (
    <div className="dashboard-page">
      <section className="welcome-row">
        <div>
          <span className="page-kicker">Sunday, 19 July</span>
          <h1>Good afternoon, Chibuzo</h1>
          <p>Your contracts, payments, and workspace bookings are all in one place.</p>
        </div>
        <Link className="button button-primary" href="/contracts?create=true"><Plus size={17} /> New contract</Link>
      </section>

      <section className="metric-grid" aria-label="Workspace overview">
        <article className="metric-card">
          <span className="metric-icon orange"><FileSignature size={20} /></span>
          <div><span>Active contracts</span><strong>{activeContracts.length}</strong></div>
          <small><TrendingUp size={14} /> {contracts.length} total agreements</small>
        </article>
        <article className="metric-card">
          <span className="metric-icon green"><CircleDollarSign size={20} /></span>
          <div><span>Active contract value</span><strong>{formatMoney(activeValue)}</strong></div>
          <small><CheckCircle2 size={14} /> {formatMoney(paidValue)} completed</small>
        </article>
        <article className="metric-card">
          <span className="metric-icon blue"><Building2 size={20} /></span>
          <div><span>Hub visits</span><strong>{bookings.length}</strong></div>
          <small><CalendarDays size={14} /> {nextBooking ? `Next: ${formatDate(nextBooking.date, { day: "numeric", month: "short" })}` : "No visit booked"}</small>
        </article>
        <article className="metric-card">
          <span className="metric-icon purple"><Clock3 size={20} /></span>
          <div><span>Pending actions</span><strong>{contracts.filter((contract) => contract.status === "Pending signature").length + 1}</strong></div>
          <small><Sparkles size={14} /> One milestone to review</small>
        </article>
      </section>

      <section className="product-grid">
        <article className="product-card contract-product">
          <div className="product-copy">
            <span className="product-label"><FileSignature size={15} /> Chaise Contracts</span>
            <h2>Protect the work.<br />Keep momentum.</h2>
            <p>Create clear agreements, structure milestone payments, and keep every signature and delivery in view.</p>
            <Link href="/contracts">Manage contracts <ArrowRight size={16} /></Link>
          </div>
          <div className="contract-visual" aria-hidden="true">
            <div className="mini-document back" />
            <div className="mini-document">
              <div className="mini-doc-head"><span>CTR</span><i /></div>
              <b>NovaPay identity rollout</b>
              <div className="mini-line wide" /><div className="mini-line" />
              <div className="mini-signature">CO</div>
              <small>Ready for signature</small>
            </div>
          </div>
        </article>

        <article className="product-card hub-product">
          <div className="product-copy">
            <span className="product-label"><Building2 size={15} /> Chaise Hub</span>
            <h2>Do your best work,<br />wherever you are.</h2>
            <p>Turn any eligible contract into a verified workspace pass at trusted hubs across Nigeria.</p>
            <Link href="/hub">Book a workspace <ArrowRight size={16} /></Link>
          </div>
          <div className="hub-visual" aria-hidden="true">
            <div className="location-ring"><Building2 size={34} /></div>
            <span className="map-dot dot-one" /><span className="map-dot dot-two" /><span className="map-dot dot-three" />
            <div className="hub-ticket"><small>NEXT VISIT</small><b>{nextBooking ? shortHubName(nextBooking.hubName) : "Choose a hub"}</b><span>{nextBooking ? formatDate(nextBooking.date, { weekday: "short", day: "numeric", month: "short" }) : "Whenever you are ready"}</span></div>
          </div>
        </article>
      </section>

      <section className="dashboard-lower-grid">
        <article className="panel contracts-panel">
          <div className="panel-heading">
            <div><span className="eyebrow">Work in progress</span><h2>Recent contracts</h2></div>
            <Link href="/contracts">View all <ArrowRight size={15} /></Link>
          </div>
          <div className="contract-table" role="table" aria-label="Recent contracts">
            <div className="table-row table-head" role="row"><span>Contract</span><span>Status</span><span>Value</span><span>Next step</span></div>
            {contracts.slice(0, 3).map((contract) => {
              const nextMilestone = contract.milestones.find((milestone) => milestone.status !== "Paid");
              return (
                <Link href={`/contracts?selected=${contract.id}`} className="table-row" role="row" key={contract.id}>
                  <span className="contract-name"><i>{contract.client.slice(0, 2).toUpperCase()}</i><span><strong>{contract.title}</strong><small>{contract.client} · {contract.id}</small></span></span>
                  <span><StatusPill status={contract.status} /></span>
                  <strong>{formatMoney(contract.value)}</strong>
                  <span className="next-step">{nextMilestone ? <><b>{nextMilestone.title}</b><small>{formatDate(nextMilestone.dueDate, { day: "numeric", month: "short" })}</small></> : <b>Complete</b>}</span>
                </Link>
              );
            })}
          </div>
        </article>

        <aside className="panel activity-panel">
          <div className="panel-heading"><div><span className="eyebrow">Live updates</span><h2>Activity</h2></div></div>
          <ol className="activity-list">
            <li><span className="activity-dot green"><CheckCircle2 size={14} /></span><div><strong>Milestone approved</strong><p>NovaPay approved “Visual direction”.</p><small>2 hours ago</small></div></li>
            <li><span className="activity-dot orange"><FileSignature size={14} /></span><div><strong>Contract viewed</strong><p>Kora Foods opened your agreement.</p><small>Yesterday</small></div></li>
            <li><span className="activity-dot blue"><Building2 size={14} /></span><div><strong>Hub pass ready</strong><p>Your Abuja workspace is confirmed.</p><small>18 Jul</small></div></li>
          </ol>
        </aside>
      </section>
    </div>
  );
}
