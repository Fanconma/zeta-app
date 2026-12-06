"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, X } from "lucide-react";

/**
 * Galrton's official emergency alert system, which is mostly a list of things
 * residents are not allowed to ask about.
 */
const ALERTS: { level: string; text: string }[] = [
  {
    level: "FOG",
    text: "Visibility at Dock 14 is 40 feet. The fog is natural. Do not photograph the fog. Do not photograph what is in the fog.",
  },
  {
    level: "TRANSIT",
    text: "All G-Line trains delayed 25 minutes due to 'signal poetry.' Metro Transit apologizes and raises fares to cover the apology.",
  },
  {
    level: "WATER",
    text: "Boil-water notice lifted. Water is now safe to drink, look at, and whisper affirmations to for $240.",
  },
  {
    level: "COURTS",
    text: "Gerald the raccoon's trial resumes at 9 AM. Courtroom capacity: 40. Raccoon capacity: 1. Cameras are not permitted to testify.",
  },
  {
    level: "WEATHER",
    text: "Ash and confetti expected citywide overnight. The ash is not from fires. Do not ask about the ash.",
  },
  {
    level: "PARKING",
    text: "$400 fine now applies to vehicles parked legally. The city thanks you for your compliance and your $400.",
  },
  {
    level: "RECALL",
    text: "VoidCola Midnight Berry is under voluntary recall. If you are currently tasting colors, that is not a feature.",
  },
];

export function CityAlertBar() {
  const [index, setIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (dismissed) return;
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % ALERTS.length);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [dismissed]);

  if (dismissed) return null;
  const alert = ALERTS[index];

  return (
    <div className="mx-4 my-3 rounded-xl border border-[var(--z-gold)]/30 bg-[var(--z-gold)]/[0.07] px-3 py-2.5 flex items-start gap-2.5">
      <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-[var(--z-gold)]" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black tracking-[0.14em] text-[var(--z-gold)]">
            GALRTON ALERT · {alert.level}
          </span>
          <span className="flex gap-1" aria-hidden>
            {ALERTS.map((_, i) => (
              <span
                key={i}
                className={`w-1 h-1 rounded-full ${
                  i === index ? "bg-[var(--z-gold)]" : "bg-[var(--z-text-muted)]/40"
                }`}
              />
            ))}
          </span>
        </div>
        <p className="mt-1 text-[13px] leading-snug text-[var(--z-text)]">{alert.text}</p>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss alert"
        className="shrink-0 p-1 rounded-full hover:bg-[var(--z-hover-strong)] cursor-pointer"
      >
        <X className="w-3.5 h-3.5 text-[var(--z-text-muted)]" />
      </button>
    </div>
  );
}
