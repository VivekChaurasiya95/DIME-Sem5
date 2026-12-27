"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Compass,
  Database,
  FileSearch,
  GitBranch,
  Layers,
  Scale,
  ShieldCheck,
  Sparkles,
  XCircle,
  Zap,
} from "lucide-react";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { PublicFooter } from "@/components/landing/PublicFooter";
import { Button } from "@/components/ui/button";

const STATS = [
  {
    value: "5 Agents",
    label: "Specialized LangGraph workflow",
    dot: "bg-[#EA580C]",
    valueColor: "text-[#211D19] dark:text-[#F4F0E9]",
  },
  {
    value: "6 Metrics",
    label: "Deterministic calibrated scoring",
    dot: "bg-emerald-500",
    valueColor: "text-[#211D19] dark:text-[#F4F0E9]",
  },
  {
    value: "4+ APIs",
    label: "Live academic & code sources",
    dot: "bg-indigo-500",
    valueColor: "text-[#211D19] dark:text-[#F4F0E9]",
  },
  {
    value: "3-Tier LLM",
    label: "Automatic failover routing",
    dot: "bg-amber-500",
    valueColor: "text-[#211D19] dark:text-[#F4F0E9]",
  },
];

const PILLARS = [
  {
    icon: ShieldCheck,
    tag: "Verifiable",
    title: "Evidence Before Opinion",
    desc: "Every market claim, competitor overlap, and score is anchored to real retrieved papers, repositories, and web pages instead of ungrounded guesswork.",
    iconBg: "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200/80 dark:border-emerald-800/60 text-emerald-600 dark:text-emerald-400",
    tagStyle: "text-emerald-700 dark:text-emerald-300 bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-200/70 dark:border-emerald-800/50",
    topBar: "from-emerald-500 to-teal-400",
  },
  {
    icon: Scale,
    tag: "Transparent",
    title: "Deterministic Scoring",
    desc: "We never invent fallback scores when upstream evidence is sparse. Novelty, Market Pain, Saturation, Feasibility, Opportunity, and Risk follow strict formulas.",
    iconBg: "bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200/80 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-400",
    tagStyle: "text-indigo-700 dark:text-indigo-300 bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-200/70 dark:border-indigo-800/50",
    topBar: "from-indigo-500 to-blue-400",
  },
  {
    icon: Zap,
    tag: "Resilient",
    title: "Fault-Tolerant AI Routing",
    desc: "Our centralized 3-tier LLM router automatically fails over across Groq, Google Gemini, and OpenRouter NVIDIA Nemotron with shared Redis cooldowns.",
    iconBg: "bg-amber-50 dark:bg-amber-950/50 border-amber-200/80 dark:border-amber-800/60 text-amber-600 dark:text-amber-400",
    tagStyle: "text-amber-700 dark:text-amber-300 bg-amber-50/80 dark:bg-amber-950/40 border-amber-200/70 dark:border-amber-800/50",
    topBar: "from-amber-500 to-orange-400",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Ingest",
    desc: "Query GitHub, Semantic Scholar, Crossref, IEEE, and live web pages.",
    badge: "bg-blue-600 text-white",
    ring: "border-blue-200/80 dark:border-blue-800/60",
  },
  {
    step: "02",
    title: "Index & Retrieve",
    desc: "Chunk, embed in Qdrant, and fuse dense vectors with BM25 matching.",
    badge: "bg-teal-600 text-white",
    ring: "border-teal-200/80 dark:border-teal-800/60",
  },
  {
    step: "03",
    title: "Agent Synthesis",
    desc: "Five specialized agents evaluate demand, competition, and feasibility.",
    badge: "bg-violet-600 text-white",
    ring: "border-violet-200/80 dark:border-violet-800/60",
  },
  {
    step: "04",
    title: "Calibrated Report",
    desc: "Export citation-grounded scores, charts, and PDF/JSON dossiers.",
    badge: "bg-[#EA580C] text-white",
    ring: "border-orange-200/80 dark:border-orange-800/60",
  },
];

const ARCHITECTURE = [
  {
    icon: Bot,
    name: "Multi-Agent Orchestration",
    tags: ["LangGraph", "Celery", "Redis"],
    desc: "Specialized Planner, Research, Competition, Technical, and Synthesis agents run asynchronously to build structured dossiers.",
    iconBg: "bg-violet-50 dark:bg-violet-950/50 border-violet-200/80 dark:border-violet-800/60 text-violet-600 dark:text-violet-400",
    pillBg: "bg-violet-50/70 dark:bg-violet-950/30 text-violet-700 dark:text-violet-300 border-violet-200/60 dark:border-violet-800/40",
  },
  {
    icon: Layers,
    name: "Hybrid RAG Retrieval",
    tags: ["Qdrant Cloud", "BM25", "Reranking"],
    desc: "Dense vector similarity fused with lexical BM25 matching surfaces relevant passages with verifiable source citations.",
    iconBg: "bg-teal-50 dark:bg-teal-950/50 border-teal-200/80 dark:border-teal-800/60 text-teal-600 dark:text-teal-400",
    pillBg: "bg-teal-50/70 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300 border-teal-200/60 dark:border-teal-800/40",
  },
  {
    icon: Database,
    name: "Multi-Source Data Ingestion",
    tags: ["GitHub", "Semantic Scholar", "Crossref", "IEEE"],
    desc: "Real-time APIs and lightweight web extraction collect open-source precedent, academic research, and market signals.",
    iconBg: "bg-blue-50 dark:bg-blue-950/50 border-blue-200/80 dark:border-blue-800/60 text-blue-600 dark:text-blue-400",
    pillBg: "bg-blue-50/70 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border-blue-200/60 dark:border-blue-800/40",
  },
  {
    icon: Compass,
    name: "Full-Stack Cloud Architecture",
    tags: ["Next.js 16", "FastAPI", "PostgreSQL"],
    desc: "Modern App Router interface with Recharts visualizations, PDF/JSON exports, and async SQLAlchemy persistence.",
    iconBg: "bg-orange-50 dark:bg-orange-950/50 border-orange-200/80 dark:border-orange-800/60 text-[#EA580C] dark:text-orange-400",
    pillBg: "bg-orange-50/70 dark:bg-orange-950/30 text-[#C2410C] dark:text-orange-300 border-orange-200/60 dark:border-orange-800/40",
  },
];

const WITHOUT_DIME = [
  "Hours spent juggling browser tabs, papers, and repos",
  "Subjective opinions with no reproducible scoring rubric",
  "Unverified AI summaries without source citations",
  "Missing competitive overlap until after MVP build",
];

const WITH_DIME = [
  "Automated multi-source research in one structured run",
  "6 deterministic metrics computed from real evidence",
  "Inline citations linking directly to retrieved sources",
  "Side-by-side Pareto matrices and exportable dossiers",
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#FCFAF7] dark:bg-[#141311] text-[#211D19] dark:text-[#F4F0E9]">
      <LandingNavbar />

      <main>
        {/* Clean Neutral Hero with Subtle Architectural Grid */}
        <section className="relative overflow-hidden border-b border-[#E7E0D7]/80 dark:border-[#34302B]/80 bg-[#FCFAF7] dark:bg-[#141311]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-[0.18]"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(135,127,118,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(135,127,118,0.14) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
              maskImage: "radial-gradient(ellipse 70% 65% at 50% 35%, black 30%, transparent 100%)",
              WebkitMaskImage: "radial-gradient(ellipse 70% 65% at 50% 35%, black 30%, transparent 100%)",
            }}
          />

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="max-w-3xl mx-auto text-center space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] shadow-2xs text-xs font-semibold text-[#4A433C] dark:text-[#D5CEC5]">
                <Sparkles className="w-3.5 h-3.5 text-[#EA580C]" />
                About DIME
              </div>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-bold tracking-tight leading-[1.12]">
                Built to turn raw product ideas into{" "}
                <span className="text-[#EA580C]">evidence-backed</span> decisions.
              </h1>

              <p className="text-base sm:text-lg text-[#625B54] dark:text-[#C1B8AD] leading-relaxed max-w-2xl mx-auto">
                DIME (Data-Driven Idea Exploration &amp; Market Analysis Platform) helps founders, product teams, and researchers evaluate concepts objectively before committing months of engineering time.
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <Link href="/register">
                  <Button className="h-11 px-6 rounded-xl bg-[#EA580C] hover:bg-[#DC4F0A] text-white font-semibold shadow-sm cursor-pointer">
                    Start Validating Free
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link href="/#scoring">
                  <Button
                    variant="outline"
                    className="h-11 px-6 rounded-xl border-[#E7E0D7] dark:border-[#34302B] bg-white dark:bg-[#201E1B] hover:bg-[#FAF7F2] dark:hover:bg-[#26231F] font-semibold cursor-pointer"
                  >
                    Explore Methodology
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* Proof Metrics Strip */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12 }}
              className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
            >
              {STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] shadow-2xs flex flex-col gap-1"
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${stat.dot} shrink-0`} />
                    <span className={`font-display text-xl sm:text-2xl font-bold tracking-tight ${stat.valueColor}`}>
                      {stat.value}
                    </span>
                  </div>
                  <span className="text-xs sm:text-sm text-[#625B54] dark:text-[#9A9085]">
                    {stat.label}
                  </span>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Why DIME Exists: Before vs After Comparison */}
        <section className="py-16 sm:py-20 bg-[#FAF7F2]/70 dark:bg-[#191714]/70 border-b border-[#E7E0D7]/70 dark:border-[#34302B]/70">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                <FileSearch className="w-3.5 h-3.5" />
                Why We Built This
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mt-2">
                Replacing guesswork with structured research
              </h2>
              <p className="text-sm sm:text-base text-[#625B54] dark:text-[#9A9085] mt-2 leading-relaxed">
                Most software ideas fail not because of weak engineering, but because market overlap, user pain, and technical feasibility were never properly tested early.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Without DIME */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35 }}
                className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] shadow-2xs space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-[#4A433C] dark:text-[#D5CEC5]">
                    <XCircle className="w-4 h-4 text-rose-500" />
                    Traditional Validation
                  </span>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200/70 dark:border-rose-800/50">
                    Slow &amp; Biased
                  </span>
                </div>
                <ul className="space-y-3">
                  {WITHOUT_DIME.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#625B54] dark:text-[#9A9085]"
                    >
                      <XCircle className="w-4 h-4 text-rose-400/80 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>

              {/* With DIME */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: 0.08 }}
                className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#201E1B] border border-emerald-200/90 dark:border-emerald-800/60 shadow-2xs space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-[#211D19] dark:text-[#F4F0E9]">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    Validation With DIME
                  </span>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/50">
                    Evidence-First
                  </span>
                </div>
                <ul className="space-y-3">
                  {WITH_DIME.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#4A433C] dark:text-[#D5CEC5]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Core Principles */}
        <section className="py-16 sm:py-20 bg-[#FCFAF7] dark:bg-[#141311]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                Core Principles
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mt-2">
                Three commitments behind every report
              </h2>
              <p className="text-sm sm:text-base text-[#625B54] dark:text-[#9A9085] mt-2">
                DIME pairs autonomous research agents with transparent, citation-grounded scoring so you always know why a number was produced.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {PILLARS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.4, delay: idx * 0.08 }}
                    whileHover={{ y: -3 }}
                    className="group relative overflow-hidden p-6 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] shadow-2xs hover:shadow-md transition-shadow space-y-4"
                  >
                    <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${item.topBar}`} />
                    <div className="flex items-center justify-between pt-1">
                      <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${item.iconBg}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${item.tagStyle}`}>
                        {item.tag}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="font-display font-bold text-lg">{item.title}</h3>
                      <p className="text-sm text-[#625B54] dark:text-[#9A9085] leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pipeline Strip */}
        <section className="py-14 sm:py-16 bg-[#FAF7F2]/70 dark:bg-[#191714]/70 border-y border-[#E7E0D7]/70 dark:border-[#34302B]/70">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                  <GitBranch className="w-3.5 h-3.5" />
                  Execution Pipeline
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mt-2">
                  From prompt to dossier in four stages
                </h2>
              </div>
              <Link
                href="/#pipeline"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#EA580C] hover:underline shrink-0"
              >
                See full walkthrough
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {WORKFLOW_STEPS.map((s, idx) => (
                <motion.div
                  key={s.step}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.07 }}
                  className={`p-5 rounded-2xl bg-white dark:bg-[#201E1B] border ${s.ring} shadow-2xs space-y-3`}
                >
                  <span className={`inline-flex items-center justify-center w-8 h-8 rounded-lg text-xs font-bold ${s.badge}`}>
                    {s.step}
                  </span>
                  <div className="space-y-1">
                    <h3 className="font-display font-bold text-base">{s.title}</h3>
                    <p className="text-xs sm:text-sm text-[#625B54] dark:text-[#9A9085] leading-relaxed">
                      {s.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Architecture */}
        <section className="py-16 sm:py-20 bg-[#FCFAF7] dark:bg-[#141311]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                <Layers className="w-3.5 h-3.5" />
                System Architecture
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mt-2">
                Under the Hood
              </h2>
              <p className="text-sm sm:text-base text-[#625B54] dark:text-[#9A9085] mt-2">
                Engineered as a full-stack AI intelligence platform with strict separation between data retrieval, scoring, and presentation.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {ARCHITECTURE.map((arch, idx) => {
                const Icon = arch.icon;
                return (
                  <motion.div
                    key={arch.name}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.35, delay: idx * 0.06 }}
                    whileHover={{ y: -2 }}
                    className="p-6 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] shadow-2xs hover:shadow-md transition-shadow flex flex-col gap-4"
                  >
                    <div className="flex items-start gap-4">
                      <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${arch.iconBg}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-display font-bold text-base sm:text-lg">{arch.name}</h3>
                        <p className="text-sm text-[#625B54] dark:text-[#9A9085] leading-relaxed">
                          {arch.desc}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#EFEAE2] dark:border-[#2C2824]">
                      {arch.tags.map((tag) => (
                        <span
                          key={tag}
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md border ${arch.pillBg}`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Sleek Neutral Charcoal Callout Card (no orange background wash) */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4 }}
              className="mt-6 p-7 sm:p-10 rounded-3xl bg-[#1E1B18] dark:bg-[#201E1B] border border-[#34302B] text-[#F4F0E9] flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="space-y-2 max-w-xl">
                <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                  Ready to evaluate your next idea?
                </h3>
                <p className="text-sm sm:text-base text-[#C1B8AD] leading-relaxed">
                  Create a free workspace and run an evidence-backed multi-agent validation report in minutes.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link href="/register">
                  <Button className="h-11 px-6 rounded-xl bg-[#EA580C] hover:bg-[#DC4F0A] text-white font-semibold cursor-pointer">
                    Try DIME Free
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button
                    variant="outline"
                    className="h-11 px-6 rounded-xl border-[#47413B] bg-transparent text-[#F4F0E9] hover:bg-[#2C2824] font-semibold cursor-pointer"
                  >
                    Contact Us
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
