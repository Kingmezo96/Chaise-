"use client";

import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  CircleDollarSign,
  Copy,
  FileCheck2,
  FileSignature,
  Filter,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useChaise } from "@/context/chaise-context";
import { Contract, ContractStatus, Milestone } from "@/lib/data";
import { formatDate, formatMoney } from "@/lib/format";
import { StatusPill } from "@/components/status-pill";

const filters: Array<"All" | ContractStatus> = ["All", "Draft", "Pending signature", "Active", "Completed"];

function newMilestone(index: number): Milestone {
  return { id: `new-${Date.now()}-${index}`, title: "", dueDate: "2026-08-30", amount: 0, status: "Upcoming" };
}

export default function ContractsPage() {
  const { contracts, addContract, updateContractStatus } = useChaise();
  const [activeFilter, setActiveFilter] = useState<(typeof filters)[number]>("All");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Contract | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [createdNotice, setCreatedNotice] = useState("");

  function clearCreateParam() {
    if (window.location.search) window.history.replaceState(null, "", "/contracts");
  }

  function closeComposer() {
    clearCreateParam();
    setComposerOpen(false);
  }

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const params = new URLSearchParams(window.location.search);
      if (params.get("create") === "true") setComposerOpen(true);
      const selectedId = params.get("selected");
      if (selectedId) setSelected(contracts.find((contract) => contract.id === selectedId) ?? null);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [contracts]);

  const visibleContracts = useMemo(() => contracts.filter((contract) => {
    const matchesFilter = activeFilter === "All" || contract.status === activeFilter;
    const searchable = `${contract.title} ${contract.client} ${contract.id}`.toLowerCase();
    return matchesFilter && searchable.includes(query.toLowerCase());
  }), [activeFilter, contracts, query]);

  const totalValue = contracts.reduce((total, contract) => total + contract.value, 0);
  const awaitingSignature = contracts.filter((contract) => contract.status === "Pending signature").length;

  function markSent(contract: Contract) {
    updateContractStatus(contract.id, "Pending signature");
    setSelected({ ...contract, status: "Pending signature" });
  }

  return (
    <div className="contracts-page">
      <section className="page-header">
        <div><span className="page-kicker">Chaise Contracts</span><h1>Contracts</h1><p>Create agreements, track signatures, and manage milestone payments.</p></div>
        <button className="button button-primary" type="button" onClick={() => setComposerOpen(true)}><Plus size={17} /> New contract</button>
      </section>

      {createdNotice ? <div className="success-banner"><CheckCircle2 size={18} /><span>{createdNotice}</span><button onClick={() => setCreatedNotice("")} aria-label="Dismiss"><X size={16} /></button></div> : null}

      <section className="compact-metrics">
        <article><span className="metric-icon orange"><FileSignature size={19} /></span><div><span>Total contracts</span><strong>{contracts.length}</strong></div><small>Across {new Set(contracts.map((contract) => contract.client)).size} clients</small></article>
        <article><span className="metric-icon green"><CircleDollarSign size={19} /></span><div><span>Total contract value</span><strong>{formatMoney(totalValue)}</strong></div><small>NGN across all agreements</small></article>
        <article><span className="metric-icon blue"><FileCheck2 size={19} /></span><div><span>Awaiting signature</span><strong>{awaitingSignature}</strong></div><small>{awaitingSignature ? "Client action required" : "Everything is signed"}</small></article>
      </section>

      <section className="panel contract-library">
        <div className="library-head">
          <div className="filter-tabs" role="tablist" aria-label="Contract status">
            {filters.map((filter) => <button className={activeFilter === filter ? "is-active" : ""} type="button" role="tab" aria-selected={activeFilter === filter} key={filter} onClick={() => setActiveFilter(filter)}>{filter}<span>{filter === "All" ? contracts.length : contracts.filter((contract) => contract.status === filter).length}</span></button>)}
          </div>
          <div className="library-tools">
            <label className="inline-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search contracts" /></label>
            <button className="icon-text-button" type="button"><Filter size={16} /> Filter</button>
          </div>
        </div>

        <div className="library-table" role="table" aria-label="Contracts">
          <div className="library-row library-row-head" role="row"><span>Contract</span><span>Client</span><span>Status</span><span>Value</span><span>Updated</span><span /></div>
          {visibleContracts.map((contract) => (
            <button className="library-row" type="button" role="row" key={contract.id} onClick={() => setSelected(contract)}>
              <span className="contract-title-cell"><i><FileSignature size={18} /></i><span><strong>{contract.title}</strong><small>{contract.id} · {contract.milestones.length} milestones</small></span></span>
              <span className="client-cell"><i>{contract.client.slice(0, 2).toUpperCase()}</i><span>{contract.client}</span></span>
              <span><StatusPill status={contract.status} /></span>
              <strong>{formatMoney(contract.value)}</strong>
              <span>{formatDate(contract.updatedAt, { day: "numeric", month: "short" })}</span>
              <span><MoreHorizontal size={18} /></span>
            </button>
          ))}
          {!visibleContracts.length ? <div className="empty-state"><FileSignature size={28} /><strong>No contracts found</strong><p>Try another status or search term.</p></div> : null}
        </div>
      </section>

      {selected ? <ContractDetail contract={selected} onClose={() => setSelected(null)} onSend={() => markSent(selected)} /> : null}
      {composerOpen ? <ContractComposer onClose={closeComposer} onCreated={(id, title) => { closeComposer(); setCreatedNotice(`${title} was saved as ${id}.`); }} addContract={addContract} /> : null}
    </div>
  );
}

function ContractDetail({ contract, onClose, onSend }: { contract: Contract; onClose: () => void; onSend: () => void }) {
  const totalMilestones = contract.milestones.reduce((sum, milestone) => sum + milestone.amount, 0);
  const [copied, setCopied] = useState(false);

  async function copyId() {
    await navigator.clipboard.writeText(contract.id);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="drawer-backdrop" role="presentation" onMouseDown={onClose}>
      <aside className="detail-drawer" role="dialog" aria-modal="true" aria-labelledby="detail-title" onMouseDown={(event) => event.stopPropagation()}>
        <header className="drawer-head"><button type="button" onClick={onClose} aria-label="Close"><X size={20} /></button><div><span>Contract details</span><h2 id="detail-title">{contract.title}</h2></div><button type="button" aria-label="More actions"><MoreHorizontal size={20} /></button></header>
        <div className="drawer-body">
          <section className="detail-summary">
            <div className="detail-status-line"><StatusPill status={contract.status} /><button type="button" onClick={copyId}>{contract.id} {copied ? <Check size={13} /> : <Copy size={13} />}</button></div>
            <h3>{formatMoney(contract.value)}</h3><p>{contract.description}</p>
            <dl><div><dt>Client</dt><dd><UserRound size={15} /> {contract.client}</dd></div><div><dt>Timeline</dt><dd><CalendarDays size={15} /> {formatDate(contract.startDate)} – {formatDate(contract.endDate)}</dd></div></dl>
          </section>
          <section className="timeline-section"><div className="section-title-row"><div><span>Payment schedule</span><h3>Milestones</h3></div><strong>{formatMoney(totalMilestones)}</strong></div>
            <ol className="milestone-timeline">
              {contract.milestones.map((milestone, index) => <li key={milestone.id}><span className={`timeline-marker ${milestone.status === "Paid" ? "is-paid" : ""}`}>{milestone.status === "Paid" ? <Check size={14} /> : index + 1}</span><div><span>{milestone.status}</span><strong>{milestone.title}</strong><small>Due {formatDate(milestone.dueDate)}</small></div><b>{formatMoney(milestone.amount)}</b></li>)}
            </ol>
          </section>
          <section className="protection-note"><ShieldCheck size={20} /><div><strong>Protected by Chaise</strong><p>Milestone terms and contract activity are recorded in one place for both parties.</p></div></section>
        </div>
        <footer className="drawer-actions"><button className="button button-secondary" type="button" onClick={onClose}>Close</button>{contract.status === "Draft" ? <button className="button button-primary" type="button" onClick={onSend}><Send size={16} /> Send to client</button> : <Link className="button button-primary" href="/hub">Book a hub <ArrowRight size={16} /></Link>}</footer>
      </aside>
    </div>
  );
}

function ContractComposer({ onClose, onCreated, addContract }: { onClose: () => void; onCreated: (id: string, title: string) => void; addContract: ReturnType<typeof useChaise>["addContract"] }) {
  const [step, setStep] = useState(1);
  const [title, setTitle] = useState("");
  const [client, setClient] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("2026-07-20");
  const [endDate, setEndDate] = useState("2026-08-30");
  const [milestones, setMilestones] = useState<Milestone[]>([newMilestone(1)]);
  const [error, setError] = useState("");
  const total = milestones.reduce((sum, milestone) => sum + milestone.amount, 0);

  function updateMilestone(id: string, key: "title" | "dueDate" | "amount", value: string | number) {
    setMilestones((current) => current.map((milestone) => milestone.id === id ? { ...milestone, [key]: value } : milestone));
  }

  function nextStep() {
    if (!title.trim() || !client.trim() || !description.trim()) { setError("Add the contract title, client, and scope before continuing."); return; }
    setError(""); setStep(2);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!milestones.length || milestones.some((milestone) => !milestone.title.trim() || !milestone.amount)) { setError("Every milestone needs a title and payment amount."); return; }
    const id = addContract({ title, client, description, startDate, endDate, value: total, status: "Draft", milestones });
    onCreated(id, title);
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <form className="contract-composer" role="dialog" aria-modal="true" aria-labelledby="composer-title" onSubmit={submit}>
        <header className="composer-head"><div><span>New contract</span><h2 id="composer-title">{step === 1 ? "Set the agreement" : "Build the payment schedule"}</h2></div><button type="button" onClick={onClose} aria-label="Close"><X size={20} /></button></header>
        <div className="composer-progress"><span className="is-active"><i>{step > 1 ? <Check size={13} /> : 1}</i> Agreement</span><b /><span className={step === 2 ? "is-active" : ""}><i>2</i> Milestones</span><b /><span><i>3</i> Review & send</span></div>
        <div className="composer-body">
          {step === 1 ? <>
            <div className="form-section-heading"><span className="section-icon"><FileSignature size={19} /></span><div><h3>Agreement details</h3><p>Start with the work, the client, and the expected timeline.</p></div></div>
            <div className="field-grid"><label className="field full"><span>Contract title</span><input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Product design for NovaPay" autoFocus /></label><label className="field full"><span>Client or company</span><input value={client} onChange={(event) => setClient(event.target.value)} placeholder="Who are you working with?" /></label><label className="field full"><span>Scope of work</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} maxLength={500} placeholder="Describe the deliverables and what success looks like." /><small>{description.length}/500</small></label><label className="field"><span>Start date</span><input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} /></label><label className="field"><span>End date</span><input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} /></label></div>
          </> : <>
            <div className="form-section-heading"><span className="section-icon"><CircleDollarSign size={19} /></span><div><h3>Milestones and payment</h3><p>Tie each payment to a clear outcome and due date.</p></div></div>
            <div className="composer-milestones">{milestones.map((milestone, index) => <div className="composer-milestone" key={milestone.id}><div className="milestone-number"><span>Milestone {index + 1}</span>{milestones.length > 1 ? <button type="button" onClick={() => setMilestones((current) => current.filter((item) => item.id !== milestone.id))}><Trash2 size={15} /> Remove</button> : null}</div><label className="field full"><span>Outcome</span><input value={milestone.title} onChange={(event) => updateMilestone(milestone.id, "title", event.target.value)} placeholder="e.g. Approved high-fidelity prototype" /></label><div className="field-grid"><label className="field"><span>Due date</span><input type="date" value={milestone.dueDate} onChange={(event) => updateMilestone(milestone.id, "dueDate", event.target.value)} /></label><label className="field"><span>Payment amount</span><div className="money-input"><i>NGN</i><input type="number" min={0} value={milestone.amount || ""} onChange={(event) => updateMilestone(milestone.id, "amount", Number(event.target.value))} placeholder="0" /></div></label></div></div>)}</div>
            <button className="add-milestone-button" type="button" onClick={() => setMilestones((current) => [...current, newMilestone(current.length + 1)])}><Plus size={16} /> Add another milestone</button>
            <div className="composer-total"><span>Total contract value</span><strong>{formatMoney(total)}</strong></div>
          </>}
          {error ? <p className="form-error" role="alert">{error}</p> : null}
        </div>
        <footer className="composer-actions"><button className="button button-ghost" type="button" onClick={step === 1 ? onClose : () => setStep(1)}><ArrowLeft size={16} /> {step === 1 ? "Cancel" : "Back"}</button>{step === 1 ? <button className="button button-primary" type="button" onClick={nextStep}>Continue <ArrowRight size={16} /></button> : <button className="button button-primary" type="submit"><FileCheck2 size={16} /> Save draft</button>}</footer>
      </form>
    </div>
  );
}
