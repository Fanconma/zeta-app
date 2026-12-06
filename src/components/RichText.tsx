"use client";

import React from "react";

const TOKEN_RE = /(#[A-Za-z0-9_]+|@[A-Za-z0-9_]{2,24}|https?:\/\/[^\s]+)/g;

export function RichText({
  text,
  onSelectTag,
  onSelectUser,
  className = "",
}: {
  text: string;
  onSelectTag: (tag: string) => void;
  onSelectUser: (handle: string) => void;
  className?: string;
}) {
  if (!text) return null;

  const lines = text.split("\n");

  return (
    <div className={`whitespace-pre-wrap break-words ${className}`}>
      {lines.map((line, lineIdx) => {
        const parts = line.split(TOKEN_RE);
        return (
          <React.Fragment key={lineIdx}>
            {parts.map((part, idx) => {
              if (!part) return null;
              if (part.startsWith("#") && part.length > 1) {
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectTag(part);
                    }}
                    className="text-[var(--z-accent)] hover:underline font-normal cursor-pointer inline p-0 m-0 bg-transparent border-0"
                  >
                    {part}
                  </button>
                );
              }
              if (part.startsWith("@") && part.length > 2) {
                const clean = part.slice(1).toLowerCase();
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectUser(clean);
                    }}
                    className="text-[var(--z-accent)] hover:underline font-normal cursor-pointer inline p-0 m-0 bg-transparent border-0"
                  >
                    {part}
                  </button>
                );
              }
              if (part.startsWith("http://") || part.startsWith("https://")) {
                const display = part.replace(/^https?:\/\//, "").slice(0, 38);
                return (
                  <a
                    key={idx}
                    href={part}
                    target="_blank"
                    rel="noreferrer noopener"
                    onClick={(e) => e.stopPropagation()}
                    className="text-[var(--z-accent)] hover:underline"
                  >
                    {display}
                    {part.replace(/^https?:\/\//, "").length > 38 ? "…" : ""}
                  </a>
                );
              }
              return <React.Fragment key={idx}>{part}</React.Fragment>;
            })}
            {lineIdx < lines.length - 1 ? "\n" : null}
          </React.Fragment>
        );
      })}
    </div>
  );
}
