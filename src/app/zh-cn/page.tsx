import React from "react";
import type { Metadata } from "next";
import { HomeShell } from "@/components/HomeShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "首页 / Zeta",
  description: "从突发新闻到街坊八卦，看看加尔顿此刻在议论什么。",
};

export default function ZhHomePage() {
  return <HomeShell locale="zh" />;
}
