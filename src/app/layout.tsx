import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Home / Zeta",
  description:
    "From breaking news to neighborhood gossip, see what Galrton is talking about right now.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="oled">
      <body className="font-sans antialiased selection:bg-[#00D1B2]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
