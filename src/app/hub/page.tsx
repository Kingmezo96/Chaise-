"use client";

import {
  ArrowRight,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Copy,
  Download,
  FileSignature,
  MapPin,
  QrCode,
  ShieldCheck,
  Sparkles,
  Star,
  Wifi,
  X,
  Zap,
} from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { useChaise } from "@/context/chaise-context";
import { HubBooking, hubGroups } from "@/lib/data";
import { formatDate, formatMoney, shortHubName } from "@/lib/format";

export default function HubPage() {
  const { contracts, addBooking } = useChaise();
  const eligibleContracts = contracts.filter((contract) => contract.status === "Active");
  const [contractId, setContractId] = useState(eligibleContracts[0]?.id ?? "");
  const [hubName, setHubName] = useState(hubGroups[0].options[0]);
  const [date, setDate] = useState("2026-07-24");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:00");
  const [feeAccepted, setFeeAccepted] = useState(false);
  const [error, setError] = useState("");
  const [pass, setPass] = useState<HubBooking | null>(null);
  const [copied, setCopied] = useState(false);

  const contract = useMemo(() => contracts.find((item) => item.id === contractId), [contractId, contracts]);
  const firstMilestone = contract?.milestones[0];
  const serviceFee = (contract?.value ?? 0) * 0.05;
  const afterFee = Math.max((firstMilestone?.amount ?? 0) - serviceFee, 0);

  function generatePass(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!contract || !hubName || !date || !startTime || !endTime) { setError("Choose an active contract, hub, date, and working hours."); return; }
    if (endTime <= startTime) { setError("Your end time must be later than the start time."); return; }
    if (!feeAccepted) { setError("Accept the 5% Chaise Hub service fee to generate your pass."); return; }
    const booking: HubBooking = {
      id: `BKG-${Date.now().toString().slice(-4)}`,
      contractId: contract.id,
      contractTitle: contract.title,
      hubName,
      date,
      startTime,
      endTime,
      serviceFee,
      passCode: `CH-${Date.now().toString(36).slice(-7).toUpperCase()}`,
    };
    addBooking(booking); setPass(booking); setError(""); setCopied(false);
  }

  async function copyCode() {
    if (!pass) return;
    await navigator.clipboard.writeText(pass.passCode); setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  function downloadQr() {
    const canvas = document.getElementById("hub-pass-qr") as HTMLCanvasElement | null;
    if (!canvas || !pass) return;
    const link = document.createElement("a"); link.download = `${pass.passCode}.png`; link.href = canvas.toDataURL("image/png"); link.click();
  }

  return (
    <div className="hub-page">
      <section className="hub-hero">
        <div><span className="page-kicker"><Sparkles size={14} /> Workspaces powered by your contracts</span><h1>Book a place to do<br />your best work.</h1><p>Select an active Chaise contract, choose a trusted workspace, and get a secure check-in pass.</p><div className="hub-benefits"><span><Wifi size={15} /> Fast internet</span><span><Zap size={15} /> Reliable power</span><span><ShieldCheck size={15} /> Verified spaces</span></div></div>
        <div className="hero-map" aria-hidden="true"><div className="map-grid" /><span className="map-pin pin-one"><MapPin size={18} /></span><span className="map-pin pin-two"><MapPin size={18} /></span><span className="map-pin pin-three"><MapPin size={18} /></span><div className="map-card"><span className="section-icon"><Building2 size={20} /></span><div><small>40+ trusted hubs</small><strong>Across Nigeria</strong></div></div></div>
      </section>

      <div className="booking-progress" aria-label="Booking progress"><span className="is-active"><i>1</i> Link contract</span><b /><span className="is-active"><i>2</i> Hub & schedule</span><b /><span><i>3</i> Secure pass</span></div>

      <form className="hub-booking-layout" onSubmit={generatePass}>
        <div className="booking-form-stack">
          <section className="panel booking-section">
            <header className="booking-section-head"><span className="section-icon"><FileSignature size={20} /></span><div><span>Step 1</span><h2>Connect an active contract</h2><p>Your contract supplies the project and milestone details for this visit.</p></div></header>
            <div className="field full"><span>Contract</span><div className="select-control"><FileSignature size={17} /><select value={contractId} onChange={(event) => setContractId(event.target.value)}>{eligibleContracts.map((item) => <option value={item.id} key={item.id}>{item.title} · {item.id}</option>)}</select><ChevronDown size={17} /></div></div>
            {contract ? <div className="linked-contract"><span className="linked-check"><Check size={15} /></span><div><span>Active agreement</span><strong>{contract.client}</strong><small>{formatDate(contract.startDate)} – {formatDate(contract.endDate)}</small></div><b>{formatMoney(contract.value)}</b></div> : <div className="empty-contract"><p>You need an active contract before booking a hub.</p><Link href="/contracts?create=true">Create a contract <ArrowRight size={15} /></Link></div>}
          </section>

          <section className="panel booking-section">
            <header className="booking-section-head"><span className="section-icon"><MapPin size={20} /></span><div><span>Step 2</span><h2>Choose your hub and schedule</h2><p>We will reserve a desk and prepare your check-in pass.</p></div></header>
            <div className="field-grid"><label className="field full"><span>Hub centre</span><div className="select-control"><Building2 size={17} /><select value={hubName} onChange={(event) => setHubName(event.target.value)}>{hubGroups.map((group) => <optgroup label={group.label} key={group.label}>{group.options.map((option) => <option key={option}>{option}</option>)}</optgroup>)}</select><ChevronDown size={17} /></div></label><label className="field full"><span>Work date</span><div className="input-control"><CalendarDays size={17} /><input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></div></label><label className="field"><span>Start time</span><div className="input-control"><Clock3 size={17} /><input type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} /></div></label><label className="field"><span>End time</span><div className="input-control"><Clock3 size={17} /><input type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} /></div></label></div>
          </section>
        </div>

        <aside className="booking-summary-stack">
          <section className="panel booking-summary">
            <header><div><span>Booking summary</span><h2>Your Chaise Hub pass</h2></div><span className="section-icon"><QrCode size={21} /></span></header>
            <div className="summary-location"><MapPin size={17} /><div><span>Hub centre</span><strong>{shortHubName(hubName)}</strong></div></div>
            <dl className="summary-definition"><div><dt>Contract</dt><dd>{contract?.title ?? "Not selected"}</dd></div><div><dt>Work date</dt><dd>{formatDate(date)}</dd></div><div><dt>Working hours</dt><dd>{startTime} – {endTime}</dd></div><div><dt>First milestone</dt><dd>{formatMoney(firstMilestone?.amount ?? 0)}</dd></div></dl>
            <div className="fee-calculation"><div><span>Chaise Hub service fee</span><strong>5%</strong></div><dl><div><dt>Estimated fee</dt><dd>− {formatMoney(serviceFee)}</dd></div><div><dt>First milestone balance</dt><dd>{formatMoney(afterFee)}</dd></div></dl><small><ShieldCheck size={13} /> Deducted only after this booking is confirmed.</small></div>
            <label className="consent-control"><input type="checkbox" checked={feeAccepted} onChange={(event) => setFeeAccepted(event.target.checked)} /><span className="checkbox"><Check size={13} /></span><span>I agree to the <strong>5% service fee</strong> being deducted from the first milestone payment.</span></label>
            {error ? <p className="form-error" role="alert">{error}</p> : null}
            <button className="button button-primary button-full" type="submit">Generate secure pass <QrCode size={17} /></button>
            <p className="privacy-line"><ShieldCheck size={14} /> Project and payment details stay protected.</p>
          </section>
          <section className="arrival-tip"><Star size={18} fill="currentColor" /><div><strong>Before you arrive</strong><p>Bring a valid ID and show your QR pass at reception. Your desk will be held for 30 minutes.</p></div></section>
        </aside>
      </form>

      {pass ? <div className="modal-backdrop" role="presentation"><section className="pass-modal" role="dialog" aria-modal="true" aria-labelledby="pass-title"><button className="modal-close" type="button" onClick={() => setPass(null)} aria-label="Close pass"><X size={20} /></button><div className="success-mark"><CheckCircle2 size={29} /></div><span className="pass-kicker">Booking confirmed</span><h2 id="pass-title">Your hub pass is ready</h2><p>Save this QR code and present it at reception when you arrive.</p><div className="qr-card"><div className="qr-brand">chaise<span>.</span></div><QRCodeCanvas id="hub-pass-qr" value={JSON.stringify(pass)} size={190} bgColor="#ffffff" fgColor="#101828" level="M" marginSize={1} /><div className="pass-code"><span>{pass.passCode}</span><button type="button" onClick={copyCode} aria-label="Copy pass code">{copied ? <Check size={16} /> : <Copy size={16} />}</button></div></div><div className="pass-details"><div><span>Hub centre</span><strong>{shortHubName(pass.hubName)}</strong></div><div><span>Date & time</span><strong>{formatDate(pass.date)} · {pass.startTime} – {pass.endTime}</strong></div><div><span>Contract</span><strong>{pass.contractTitle}</strong></div><div><span>Hub fee</span><strong>{formatMoney(pass.serviceFee)}</strong></div></div><button className="button button-primary button-full" type="button" onClick={downloadQr}><Download size={17} /> Save QR pass</button></section></div> : null}
    </div>
  );
}
