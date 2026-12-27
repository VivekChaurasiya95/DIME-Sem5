"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Bot, Layers, Scale } from "lucide-react";
import { DimeLogo } from "@/components/brand/DimeLogo";

const HIGHLIGHTS = [
  {
    icon: Bot,
    title: "Multi-Agent Synthesis",
    desc: "Planner, Research, Competition, Technical, and Synthesis agents working in sequence.",
  },
  {
    icon: Layers,
    title: "Hybrid RAG & Citations",
    desc: "Qdrant dense vector search + BM25 reranking across real APIs and papers.",
  },
  {
    icon: Scale,
    title: "Deterministic Scoring",
    desc: "6 calibrated metrics including Opportunity (60% Novelty + 40% Market Pain).",
  },
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh lg:h-dvh lg:overflow-hidden bg-[#FCFAF7] dark:bg-[#141311] text-[#211D19] dark:text-[#F4F0E9]">
      {/* Left Branding Panel (Desktop) */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] xl:w-[44%] h-dvh bg-[#191714] relative overflow-hidden text-white p-8 xl:p-12 border-r border-[#2E2A25]">
        {/* Ambient warm radial glow */}
        <motion.div
          animate={{ opacity: [0.45, 0.7, 0.45], scale: [1, 1.06, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -top-32 -left-24 w-[28rem] h-[28rem] rounded-full bg-[#EA580C]/25 blur-3xl"
        />
        <motion.div
          animate={{ opacity: [0.25, 0.45, 0.25], scale: [1, 1.08, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="pointer-events-none absolute -bottom-32 right-0 w-[24rem] h-[24rem] rounded-full bg-[#F97316]/15 blur-3xl"
        />

        {/* Top Brand Link */}
        <div className="relative z-10 shrink-0">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <DimeLogo size="md" />
            <span className="font-display text-xl font-black tracking-tight text-white leading-none">
              DIME
            </span>
          </Link>
        </div>

        {/* Center Hero Copy & Feature Cards */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="relative z-10 max-w-md space-y-5 my-auto"
        >
          <div className="space-y-3">
            <h1 className="font-display text-3xl xl:text-[2.45rem] font-bold tracking-tight leading-[1.12] text-[#FAF7F2]">
              Validate your next product idea with{" "}
              <span className="text-[#FB923C]">evidence</span>.
            </h1>
            <p className="text-[#C1B8AD] text-sm leading-relaxed">
              Turn raw concepts into citation-grounded market, competitor, and technical feasibility reports in minutes.
            </p>
          </div>

          <div className="space-y-2.5">
            {HIGHLIGHTS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, delay: 0.12 + idx * 0.07 }}
                  className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.04] border border-white/[0.08] backdrop-blur-xs"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#EA580C]/15 border border-[#EA580C]/30 text-[#FB923C] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold text-[#FAF7F2]">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-[#9A9085] mt-0.5 leading-snug">
                      {item.desc}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Bottom Footer */}
        <div className="relative z-10 flex items-center justify-between text-xs text-[#877F76] shrink-0">
          <p>© {new Date().getFullYear()} DIME</p>
          <Link href="/" className="hover:text-[#FAF7F2] transition-colors">
            Explore Platform →
          </Link>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex flex-col justify-between px-5 py-4 sm:px-8 sm:py-5 lg:px-10 lg:py-6 lg:h-dvh relative">
        {/* Top bar with Back link */}
        <div className="flex items-center justify-between shrink-0">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#625B54] dark:text-[#9A9085] hover:text-[#EA580C] dark:hover:text-[#F97316] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to home</span>
          </Link>
        </div>

        {/* Centered Elevated Form Card */}
        <div className="w-full max-w-[400px] mx-auto my-auto py-3">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] rounded-2xl p-5 sm:p-7 shadow-xl shadow-black/[0.03]"
          >
            {children}
          </motion.div>
        </div>

        <div className="text-center text-[11px] text-[#877F76] dark:text-[#9A9085] shrink-0">
          Secure authentication · Powered by DIME
        </div>
      </div>
    </div>
  );
}
