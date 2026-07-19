"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  CircleHelp,
  FileSignature,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  Search,
  Settings,
  WalletCards,
  X,
} from "lucide-react";
import { useState } from "react";
import { useChaise } from "@/context/chaise-context";

const primaryNav = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Contracts", href: "/contracts", icon: FileSignature },
  { label: "Hub", href: "/hub", icon: Building2 },
  { label: "Messages", href: "/messages", icon: MessageSquareText },
  { label: "Wallet", href: "/wallet", icon: WalletCards },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { contracts, bookings } = useChaise();
  const [mobileOpen, setMobileOpen] = useState(false);
  const activeContracts = contracts.filter((contract) => contract.status === "Active").length;

  function isActive(href: string) {
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
  }

  return (
    <div className="app-frame">
      <header className="topbar">
        <button className="mobile-menu" type="button" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
          <Menu size={21} />
        </button>
        <Link href="/" className="brand" aria-label="Chaise dashboard">chaise<span>.</span></Link>
        <nav className="top-navigation" aria-label="Primary navigation">
          {primaryNav.slice(0, 3).map((item) => (
            <Link className={isActive(item.href) ? "is-active" : ""} href={item.href} key={item.href}>{item.label}</Link>
          ))}
        </nav>
        <label className="global-search">
          <Search size={17} />
          <input aria-label="Search Chaise" placeholder="Search contracts, clients, hubs…" />
          <kbd>⌘ K</kbd>
        </label>
        <div className="top-actions">
          <button type="button" aria-label="Help"><CircleHelp size={19} /></button>
          <button type="button" aria-label="Notifications" className="notification-button"><Bell size={19} /><span /></button>
          <button className="profile-button" type="button" aria-label="Open profile menu"><span>CO</span><ChevronDown size={15} /></button>
        </div>
      </header>

      <div className="shell-body">
        <div className={`mobile-overlay ${mobileOpen ? "is-open" : ""}`} onClick={() => setMobileOpen(false)} />
        <aside className={`sidebar ${mobileOpen ? "is-open" : ""}`}>
          <div className="sidebar-mobile-head">
            <Link href="/" className="brand">chaise<span>.</span></Link>
            <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={20} /></button>
          </div>

          <div className="workspace-label">Workspace</div>
          <nav className="side-navigation" aria-label="Workspace navigation">
            {primaryNav.map((item) => {
              const Icon = item.icon;
              return (
                <Link className={isActive(item.href) ? "is-active" : ""} href={item.href} key={item.href} onClick={() => setMobileOpen(false)}>
                  <Icon size={18} />
                  <span>{item.label}</span>
                  {item.href === "/contracts" && activeContracts ? <small>{activeContracts}</small> : null}
                </Link>
              );
            })}
          </nav>

          <section className="workspace-card">
            <span className="workspace-card-icon"><BriefcaseBusiness size={18} /></span>
            <div><strong>Freelancer workspace</strong><span>All systems connected</span></div>
            <dl>
              <div><dt>Active contracts</dt><dd>{activeContracts}</dd></div>
              <div><dt>Hub passes</dt><dd>{bookings.length}</dd></div>
            </dl>
          </section>

          <div className="sidebar-footer">
            <Link href="/settings"><Settings size={18} /> Settings</Link>
            <div className="sidebar-profile">
              <span className="avatar">CO</span>
              <div><strong>Chibuzo Ogbonnaya</strong><span>Brand & product designer</span></div>
              <ChevronDown size={15} />
            </div>
          </div>
        </aside>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
