"use client";

import React from "react";
import { useI18n } from "@/lib/i18n/provider";
import {
  Radio,
  Newspaper,
  TrainFront,
  Zap,
  ShieldAlert,
  Flame,
  Landmark,
  Megaphone,
  Building2,
  TrendingDown,
  Sparkles,
  Ticket,
  Siren,
  Dumbbell,
} from "lucide-react";
import type { VerifiedType } from "@/lib/types";
import { getInitials } from "@/lib/format";

export function ZetaLogo({
  className = "w-7 h-7",
  accent = false,
}: {
  className?: string;
  accent?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Zeta"
    >
      <path
        d="M6 7H30L27.2 12.2H18.4L30 7L14.5 23.8H30L27.4 29H6L21.5 12.2H8.6L6 7Z"
        fill="currentColor"
      />
      <path
        d="M23.8 7H30L14.5 23.8H8.3L23.8 7Z"
        fill={accent ? "var(--z-accent)" : "currentColor"}
      />
      <rect x="6" y="7" width="14.5" height="4.8" rx="1.2" fill="currentColor" />
      <rect x="15.5" y="24.2" width="14.5" height="4.8" rx="1.2" fill="currentColor" />
      <circle cx="28.5" cy="18" r="2.3" fill="var(--z-accent)" />
    </svg>
  );
}

export function VerifiedBadge({
  type,
  size = "sm",
}: {
  type: VerifiedType;
  size?: "sm" | "md";
}) {
  const { t } = useI18n();
  if (type === "none") return null;
  const dim = size === "md" ? "w-[19px] h-[19px]" : "w-[16px] h-[16px]";

  if (type === "gold") {
    return (
      <span
        className="inline-flex items-center justify-center shrink-0"
        title={t("Official Organization")}
        aria-label={t("Official verified account")}
      >
        <svg viewBox="0 0 22 22" className={dim} fill="none">
          <rect x="2" y="2" width="18" height="18" rx="5" fill="var(--z-gold)" />
          <path
            d="M7.2 11.4L9.8 14L15 8.5"
            stroke="#0A0A0A"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center justify-center shrink-0"
      title={t("Zeta Verified")}
      aria-label={t("Verified account")}
    >
      <svg viewBox="0 0 22 22" className={dim} fill="none">
        <path
          d="M11 1.5L13.5 3.4L16.7 3.2L17.9 6.2L20.5 8.1L19.8 11.2L20.5 14.3L17.9 16.2L16.7 19.2L13.5 19L11 20.9L8.5 19L5.3 19.2L4.1 16.2L1.5 14.3L2.2 11.2L1.5 8.1L4.1 6.2L5.3 3.2L8.5 3.4L11 1.5Z"
          fill="var(--z-accent)"
        />
        <path
          d="M7.4 11.3L9.9 13.8L14.8 8.6"
          stroke="var(--z-accent-text)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function UserAvatar({
  handle,
  displayName,
  avatarUrl,
  accent = "#00D1B2",
  size = "md",
  className = "",
  square = false,
}: {
  handle: string;
  displayName: string;
  avatarUrl: string | null;
  accent?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
  square?: boolean;
}) {
  const sizeClass = {
    xs: "w-5 h-5 text-[9px]",
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-12 h-12 text-base",
    xl: "w-28 h-28 sm:w-32 sm:h-32 text-3xl",
  }[size];

  const iconSize = {
    xs: "w-3 h-3",
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
    xl: "w-12 h-12",
  }[size];

  const radius = square ? "rounded-lg" : "rounded-full";

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={displayName}
        className={`${sizeClass} ${radius} object-cover shrink-0 bg-[var(--z-surface)] ${className}`}
        draggable={false}
      />
    );
  }

  const renderOrgGlyph = () => {
    switch (handle) {
      case "galrton_pulse":
        return <Newspaper className={iconSize} strokeWidth={2.2} />;
      case "voidcola":
        return <Zap className={iconSize} strokeWidth={2.3} />;
      case "metro_transit":
        return <TrainFront className={iconSize} strokeWidth={2.2} />;
      case "echo_zero":
        return <Radio className={iconSize} strokeWidth={2.2} />;
      case "galrton_pd":
        return <ShieldAlert className={iconSize} strokeWidth={2.2} />;
      case "cluck_shack":
        return <Flame className={iconSize} strokeWidth={2.2} />;
      case "mayor_bell":
        return <Landmark className={iconSize} strokeWidth={2.2} />;
      case "the_grater":
        return <Megaphone className={iconSize} strokeWidth={2.2} />;
      case "gal_parking":
        return <Ticket className={iconSize} strokeWidth={2.2} />;
      case "larry_voss":
        return <Building2 className={iconSize} strokeWidth={2.2} />;
      case "brad_hustles":
        return <TrendingDown className={iconSize} strokeWidth={2.2} />;
      case "luna_day":
        return <Sparkles className={iconSize} strokeWidth={2.2} />;
      case "karen_hoa":
        return <Siren className={iconSize} strokeWidth={2.2} />;
      case "chad_fitness":
        return <Dumbbell className={iconSize} strokeWidth={2.2} />;
      default:
        return (
          <span className="font-bold tracking-tight">
            {getInitials(displayName)}
          </span>
        );
    }
  };

  return (
    <div
      className={`${sizeClass} ${radius} shrink-0 flex items-center justify-center font-bold text-white select-none relative overflow-hidden ${className}`}
      style={{
        background: `linear-gradient(135deg, ${accent} 0%, color-mix(in srgb, ${accent} 55%, #000000) 100%)`,
      }}
      aria-label={displayName}
    >
      <div className="absolute inset-0 bg-gradient-to-tr from-black/25 via-transparent to-white/15 pointer-events-none" />
      <span className="relative z-10 flex items-center justify-center">
        {renderOrgGlyph()}
      </span>
    </div>
  );
}
