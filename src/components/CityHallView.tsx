"use client";

import React from "react";
import { Landmark, FileWarning, ThumbsUp, ThumbsDown, ExternalLink } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";

type Line = {
  label: string;
  amount: string;
  pct: number;
  note: string;
  tone?: "accent" | "gold" | "danger";
};

const BUDGET: Line[] = [
  {
    label: "Galrton Police Department",
    amount: "$41.2M",
    pct: 78,
    note: "Two BearCats, one lemonade stand, and a submarine that definitely is not at Dock 14.",
  },
  {
    label: "Harbor Authority",
    amount: "$28.0M",
    pct: 55,
    note: "Fog (natural), Docks 14 & 15 (closed), and a periscope maintenance line item.",
    tone: "accent",
  },
  {
    label: "Emergency Services",
    amount: "$19.4M",
    pct: 40,
    note: "St. Jude's ER, Station 7, and one ladder that was swallowed by the Dunmore crater.",
  },
  {
    label: "Economic Development",
    amount: "$12.0M",
    pct: 26,
    note: "The grocery study concluded that groceries are expensive. Findings were conclusive.",
  },
  {
    label: "Infrastructure",
    amount: "$9.1M",
    pct: 18,
    note: "0.4 miles of crosswalk, one pothole heritage plaque, and a commemorative cone.",
  },
  {
    label: "Bell Bridge Fund",
    amount: "$2.4M",
    pct: 8,
    note: "A bridge. Imaginary. The ribbon cutting is real, and the T-shirts are $45.",
    tone: "gold",
  },
  {
    label: "Public Art — 'Fog'",
    amount: "$1.2M",
    pct: 5,
    note: "Commissioned fog. The fog was already here. The invoice was not.",
    tone: "gold",
  },
  {
    label: "Galrton Public Libraries",
    amount: "$0.9M",
    pct: 3,
    note: "Three branches, one of which doubles as a parking garage and a sauna.",
    tone: "danger",
  },
];

const CASES: { tag: string; title: string; detail: string; status: string }[] = [
  {
    tag: "#SubGate",
    title: "The $18M submarine",
    detail: "No purchase order. No crew. No comment. The fog is natural.",
    status: "Strategically submerged",
  },
  {
    tag: "#BellBridge",
    title: "The bridge that isn't",
    detail: "Fund fully disbursed. Bridge not located. Nephew located.",
    status: "Vision pending",
  },
  {
    tag: "#PotholeGate",
    title: "The Dunmore Ave crater",
    detail: "Has consumed five sedans, one FedEx truck, and the ladder sent to measure it.",
    status: "Heritage site",
  },
  {
    tag: "#RaccoonTrial",
    title: "Gerald (raccoon) v. Galrton",
    detail: "Charged with grid negligence after chewing a 1962 copper relay. Has a public defender.",
    status: "Trial ongoing",
  },
  {
    tag: "#MidnightBerry",
    title: "The recall nobody trusts",
    detail: "340 residents report 'tasting colors.' The city calls it a sensory feature.",
    status: "Voluntary recall",
  },
  {
    tag: "#TaxiWars",
    title: "Fare price war",
    detail: "GalrtonGo charges $3.50. Tony charges $18 and includes a cousin story.",
    status: "Market disruption",
  },
  {
    tag: "#SaveOldPier",
    title: "The Old Pier warehouse",
    detail: "To become 'Harbor Luxe Lofts' at $3,800/mo. Locals have filed an appeal and a petition.",
    status: "Appeal filed",
  },
];

const OFFICIALS: { handle: string; name: string; role: string }[] = [
  { handle: "mayor_bell", name: "Mayor Douglas Bell", role: "Mayor (visionary)" },
  { handle: "galrton_pd", name: "Galrton PD", role: "Police (tactical outreach)" },
  { handle: "harbor_watch", name: "Harbor Authority", role: "Fog (natural)" },
  { handle: "galrton_fire", name: "Galrton Fire Dept.", role: "Fires, floods, Gerald" },
  { handle: "gal_parking", name: "Galrton Parking", role: "Revenue (creative)" },
  { handle: "prof_kim", name: "Prof. Grace Kim", role: "Independent auditor (unpaid)" },
];

const TONE_BG: Record<string, string> = {
  accent: "bg-[var(--z-accent)]",
  gold: "bg-[var(--z-gold)]",
  danger: "bg-[var(--z-danger)]",
};

export function CityHallView({ onSelectUser }: { onSelectUser?: (handle: string) => void }) {
  const { t } = useI18n();
  return (
    <div className="pb-14">
      {/* Hero */}
      <div className="relative mx-4 mt-4 rounded-2xl overflow-hidden border border-[var(--z-border)]">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0b2b3d] via-[#0a1a22] to-[#041512]" />
        <div className="relative p-4">
          <div className="flex items-center gap-2 text-[var(--z-accent)]">
            <Landmark className="w-4 h-4" />
            <span className="text-[10px] font-black tracking-[0.16em] uppercase">
              {t("City Hall · Fiscal Year 2026")}
            </span>
          </div>
          <h2 className="mt-2 text-[22px] font-black tracking-tight text-[#effffb]">
            {t("Where your tax dollars went")}
          </h2>
          <p className="mt-1 text-[13px] text-[#a8c6c2] leading-snug">
            {t("Total budget: $184M. Audited: no. Reviewed by: the Mayor's nephew, who is also the treasurer, and also real.")}
          </p>
          <div className="mt-3 flex gap-4 text-[12px] text-[#8fb3ae]">
            <span>
              <span className="block text-[17px] font-bold text-[#eafffb]">$3,910</span>
              {t("per resident")}
            </span>
            <span>
              <span className="block text-[17px] font-bold text-[#eafffb]">{t("0.4 mi")}</span>
              {t("of crosswalk added")}
            </span>
            <span>
              <span className="block text-[17px] font-bold text-[#eafffb]">1</span>
              {t("submarine (denied)")}
            </span>
          </div>
        </div>
      </div>

      {/* Approval */}
      <div className="mx-4 mt-3 rounded-2xl border border-[var(--z-border)] bg-[var(--z-surface)] p-4">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-bold text-[var(--z-text-muted)] uppercase tracking-wider">
            {t("Mayoral approval")}
          </span>
          <span className="text-[13px] font-bold text-[var(--z-text-muted)]">42%</span>
        </div>
        <div className="mt-2 h-2.5 rounded-full bg-[var(--z-hover-strong)] overflow-hidden">
          <div className="h-full rounded-full bg-[var(--z-accent)]" style={{ width: "42%" }} />
        </div>
        <div className="mt-2 flex items-center gap-4 text-[12px] text-[var(--z-text-muted)]">
          <span className="flex items-center gap-1">
            <ThumbsUp className="w-3.5 h-3.5 text-[var(--z-accent)]" /> {t("42% approve")}
          </span>
          <span className="flex items-center gap-1">
            <ThumbsDown className="w-3.5 h-3.5 text-[var(--z-danger)]" /> {t("51% have questions")}
          </span>
          <span>{t("7% own a T-shirt")}</span>
        </div>
      </div>

      {/* Budget lines */}
      <div className="px-4 pt-5">
        <h3 className="text-[16px] font-extrabold tracking-tight">{t("Allocations")}</h3>
        <p className="text-[12px] text-[var(--z-text-muted)] mt-0.5">
          {t("Percentages are relative to the police department, because everything is.")}
        </p>
      </div>
      <div className="mt-2">
        {BUDGET.map((line) => (
          <div
            key={line.label}
            className="px-4 py-3 border-b border-[var(--z-border)] hover:bg-[var(--z-hover)] transition"
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[14px] font-bold">{t(line.label)}</span>
              <span className="text-[14px] font-mono font-bold tabular-nums">{line.amount}</span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-[var(--z-hover-strong)] overflow-hidden">
              <div
                className={`h-full rounded-full ${TONE_BG[line.tone ?? "accent"]}`}
                style={{ width: `${line.pct}%` }}
              />
            </div>
            <p className="mt-1.5 text-[12.5px] text-[var(--z-text-muted)] leading-snug">
              {t(line.note)}
            </p>
          </div>
        ))}
        <div className="px-4 py-3 text-[12px] text-[var(--z-text-muted)]">
          {t("Refunds: $0 — your request has been reviewed and found to be a vision.")}
        </div>
      </div>

      {/* Case files */}
      <div className="px-4 pt-5">
        <h3 className="text-[16px] font-extrabold tracking-tight flex items-center gap-2">
          <FileWarning className="w-4 h-4 text-[var(--z-gold)]" />
          {t("Open case files")}
        </h3>
      </div>
      <div className="mt-2 space-y-2 px-4">
        {CASES.map((c) => (
          <div
            key={c.tag}
            className="rounded-xl border border-[var(--z-border)] bg-[var(--z-surface)] p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-bold text-[var(--z-accent)]">{c.tag}</span>
              <span className="px-2 py-0.5 rounded-full bg-[var(--z-gold)]/12 text-[var(--z-gold)] text-[10px] font-bold whitespace-nowrap">
                {t(c.status)}
              </span>
            </div>
            <div className="mt-1 text-[14px] font-bold">{t(c.title)}</div>
            <p className="mt-0.5 text-[12.5px] text-[var(--z-text-muted)] leading-snug">
              {t(c.detail)}
            </p>
          </div>
        ))}
      </div>

      {/* Officials */}
      <div className="px-4 pt-5">
        <h3 className="text-[16px] font-extrabold tracking-tight">{t("Who runs Galrton")}</h3>
      </div>
      <div className="mt-2 divide-y divide-[var(--z-border)] border-y border-[var(--z-border)]">
        {OFFICIALS.map((o) => (
          <button
            key={o.handle}
            type="button"
            onClick={() => onSelectUser?.(o.handle)}
            className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[var(--z-hover)] transition cursor-pointer"
          >
            <span className="min-w-0">
              <span className="block text-[14px] font-bold truncate">{o.name}</span>
              <span className="block text-[12px] text-[var(--z-text-muted)] truncate">
                {t(o.role)}
              </span>
            </span>
            <span className="flex items-center gap-1 text-[12px] text-[var(--z-text-muted)] shrink-0">
              @{o.handle}
              <ExternalLink className="w-3 h-3" />
            </span>
          </button>
        ))}
      </div>

      <p className="px-4 pt-5 pb-2 text-center text-[12px] text-[var(--z-text-muted)]">
        {t("Budget figures are illustrative, satirical, and — per the City Attorney — a vision.")}
      </p>
    </div>
  );
}
