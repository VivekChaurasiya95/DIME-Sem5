"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronDown,
  Compass,
  Cpu,
  Database,
  FileDown,
  GitCompare,
  Github,
  Globe,
  Layers,
  Radar,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Zap,
  GraduationCap,
  Briefcase,
} from "lucide-react";
import { LandingNavbar } from "./LandingNavbar";
import { PublicFooter } from "./PublicFooter";
import { InteractiveShowcase } from "./InteractiveShowcase";
import { DimeLogo } from "@/components/brand/DimeLogo";
import { Button } from "@/components/ui/button";

interface LandingPageClientProps {
  isAuthenticated: boolean;
  userName?: string | null;
}

const PRESET_IDEAS = [
  "SkillBridge AI: Internal Talent Mobility",
  "Autonomous Agri-Rover for Weed Eradication",
  "HIPAA-Compliant Dental Voice Copilot",
];

const TELEMETRY_STATS = [
  { value: "5 Agents", label: "LangGraph Multi-Agent Pipeline" },
  { value: "4+ Sources", label: "GitHub, Semantic Scholar, Crossref, IEEE" },
  { value: "Hybrid RAG", label: "Qdrant Dense + BM25 + Reranking" },
  { value: "3-Tier LLM", label: "Groq → Gemini → Nemotron Failover" },
];

const CAPABILITIES = [
  {
    icon: Bot,
    badge: "Orchestration",
    title: "5-Stage Multi-Agent Synthesis",
    description:
      "Specialized Planner, Research, Competition, Technical, and Synthesis agents collaborate asynchronously via Celery & Redis to build a complete dossier.",
    accent: "text-[#EA580C] dark:text-[#F97316]",
    badgeBg: "bg-[#FFF7ED] dark:bg-[#2D1A10] text-[#EA580C] dark:text-[#F97316]",
    span: "md:col-span-2",
  },
  {
    icon: Layers,
    badge: "Retrieval",
    title: "Hybrid Vector + BM25 RAG",
    description:
      "Every fetched paper, GitHub README, and crawled page is chunked, embedded into Qdrant, and reranked so every claim links back to real evidence.",
    accent: "text-[#3267B1] dark:text-[#8BB8FF]",
    badgeBg: "bg-[#EAF2FF] dark:bg-[#202F45] text-[#3267B1] dark:text-[#8BB8FF]",
    span: "md:col-span-1",
  },
  {
    icon: Zap,
    badge: "Resilience",
    title: "3-Tier LLM Failover Router",
    description:
      "Centralized routing across Groq, Google Gemini, and OpenRouter Nemotron with Redis cooldowns and circuit breakers prevents rate-limit outages.",
    accent: "text-[#16845F] dark:text-[#55C99A]",
    badgeBg: "bg-[#E8F6EF] dark:bg-[#1D342A] text-[#16845F] dark:text-[#55C99A]",
    span: "md:col-span-1",
  },
  {
    icon: Scale,
    badge: "Scoring",
    title: "Calibrated, Evidence-Backed Metrics",
    description:
      "Deterministic scoring for Novelty, Market Pain, Saturation, Feasibility, and Risk — never fabricated when upstream evidence is sparse.",
    accent: "text-[#7C3AED] dark:text-[#C4B5FD]",
    badgeBg: "bg-[#F5F3FF] dark:bg-[#2B2240] text-[#7C3AED] dark:text-[#C4B5FD]",
    span: "md:col-span-2",
  },
  {
    icon: GitCompare,
    badge: "Decisioning",
    title: "Pareto Comparison Matrix",
    description:
      "Compare multiple product concepts side-by-side with customizable scoring weights to surface the strongest MVP candidate.",
    accent: "text-[#A96A0B] dark:text-[#F0BC61]",
    badgeBg: "bg-[#FFF4DC] dark:bg-[#3B2E19] text-[#A96A0B] dark:text-[#F0BC61]",
    span: "md:col-span-1",
  },
  {
    icon: FileDown,
    badge: "Reporting",
    title: "Executive Report & PDF Export",
    description:
      "Export structured validation reports, source citations, and technical roadmaps ready for investor decks or academic reviews.",
    accent: "text-[#EA580C] dark:text-[#F97316]",
    badgeBg: "bg-[#FFF7ED] dark:bg-[#2D1A10] text-[#EA580C] dark:text-[#F97316]",
    span: "md:col-span-2",
  },
];

const PIPELINE_STEPS = [
  {
    step: "01",
    title: "Submit or Draft with AI",
    desc: "Enter a quick concept, use the structured form, or co-develop your problem statement in the AI Idea Builder.",
    icon: Sparkles,
  },
  {
    step: "02",
    title: "Autonomous Multi-Source Ingestion",
    desc: "DIME queries GitHub, Semantic Scholar, Crossref, IEEE Xplore, and web pages via Crawl4AI with SSRF safeguards.",
    icon: Radar,
  },
  {
    step: "03",
    title: "Hybrid RAG & Agent Evaluation",
    desc: "Documents are normalized, deduplicated, embedded into Qdrant, and analyzed across competition, feasibility, and risk.",
    icon: Cpu,
  },
  {
    step: "04",
    title: "Calibrated Verdict & Export",
    desc: "Inspect interactive charts, verify cited evidence snippets, compare ideas, and export your final dossier.",
    icon: CheckCircle2,
  },
];

const DATA_SOURCES = [
  { name: "GitHub API", role: "Open-source precedents & velocity" },
  { name: "Semantic Scholar", role: "Peer-reviewed AI & tech papers" },
  { name: "Crossref", role: "DOI metadata & scholarly citations" },
  { name: "IEEE Xplore", role: "Engineering & hardware research" },
  { name: "Crawl4AI", role: "Live web & competitor extraction" },
  { name: "Qdrant Vector DB", role: "Dense semantic chunk retrieval" },
  { name: "PostgreSQL", role: "Transactional source of truth" },
  { name: "Groq • Gemini • Nemotron", role: "Failover inference router" },
];

const USE_CASES = [
  {
    icon: Target,
    role: "Founders & Indie Hackers",
    subtitle: "Validate before you write code",
    points: [
      "Test demand signals and problem severity in minutes",
      "Discover existing commercial & open-source competitors",
      "Spot white-space differentiation gaps before launch",
    ],
    accent: "text-[#EA580C] dark:text-[#F97316]",
    bg: "bg-[#FFF7ED] dark:bg-[#2D1A10]",
  },
  {
    icon: Briefcase,
    role: "Product Teams & PMs",
    subtitle: "Prioritize your roadmap with evidence",
    points: [
      "Compare multiple initiatives with Pareto matrices",
      "Export citation-backed PDF dossiers for stakeholders",
      "Track research notes and iteration history per workspace",
    ],
    accent: "text-[#3267B1] dark:text-[#8BB8FF]",
    bg: "bg-[#EAF2FF] dark:bg-[#202F45]",
  },
  {
    icon: GraduationCap,
    role: "Researchers & Students",
    subtitle: "Grounded academic & technical analysis",
    points: [
      "Cross-reference Semantic Scholar, Crossref, and IEEE papers",
      "Inspect real source citations and confidence ratings",
      "Evaluate architectural complexity and ecosystem readiness",
    ],
    accent: "text-[#16845F] dark:text-[#55C99A]",
    bg: "bg-[#E8F6EF] dark:bg-[#1D342A]",
  },
];

const SCORING_METRICS = [
  {
    name: "Novelty",
    formula: "Prior-art distance",
    desc: "Measures distinctiveness against indexed papers, repositories, and market alternatives.",
    color: "bg-indigo-500",
  },
  {
    name: "Market Pain",
    formula: "Demand signal density",
    desc: "Captures severity and frequency of real user-reported friction and unresolved needs.",
    color: "bg-rose-500",
  },
  {
    name: "Saturation",
    formula: "Weighted overlap %",
    desc: "Quantifies how crowded the competitive landscape is across direct and indirect rivals.",
    color: "bg-orange-500",
  },
  {
    name: "Feasibility",
    formula: "Complexity + ecosystem",
    desc: "Evaluates technical viability, open-source precedent, and resource alignment.",
    color: "bg-teal-500",
  },
  {
    name: "Opportunity",
    formula: "60% Novelty + 40% Pain",
    desc: "Balanced composite score highlighting the strongest problem-solution opportunities.",
    color: "bg-violet-500",
  },
  {
    name: "Risk Indicator",
    formula: "Overlap + Feas + Novelty",
    desc: "Estimates downside execution and competitive risk using deterministic weighting.",
    color: "bg-amber-500",
  },
];

const FAQ_ITEMS = [
  {
    q: "How does DIME prevent AI hallucinations?",
    a: "Every analysis runs a Hybrid RAG pipeline combining Qdrant dense vector search, BM25 lexical matching, and reranking across real APIs (GitHub, Semantic Scholar, Crossref, IEEE Xplore) and web sources. Scores and findings link back to retrieved citations.",
  },
  {
    q: "How is the Opportunity score calculated?",
    a: "DIME computes Opportunity deterministically on the backend using 60% Novelty and 40% Market Pain. When upstream evidence is unavailable for a component, DIME marks it as insufficient evidence rather than fabricating a number.",
  },
  {
    q: "What happens if an LLM provider hits a rate limit?",
    a: "A centralized 3-tier LLM failover router automatically switches between Groq, Google Gemini, and OpenRouter NVIDIA Nemotron with shared Redis cooldowns so analyses stay resilient.",
  },
  {
    q: "Can I compare multiple product ideas side-by-side?",
    a: "Yes. Use the Opportunity Matrix to plot evaluated ideas across Feasibility vs. Market Demand, or run a Comparison Analysis to weigh candidates side-by-side.",
  },
  {
    q: "What export formats are supported?",
    a: "From any completed analysis workspace, you can download a formatted PDF report or export the full structured JSON payload for further processing.",
  },
];

export function LandingPageClient({ isAuthenticated, userName }: LandingPageClientProps) {
  const router = useRouter();
  const [ideaInput, setIdeaInput] = useState("");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const handleLaunchIdea = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = ideaInput.trim();
    if (isAuthenticated) {
      router.push(trimmed ? `/ideas/new?title=${encodeURIComponent(trimmed)}` : "/ideas/new");
    } else {
      router.push(trimmed ? `/register?idea=${encodeURIComponent(trimmed)}` : "/register");
    }
  };

  return (
    <div className="min-h-screen bg-[#FCFAF7] dark:bg-[#141311] text-[#211D19] dark:text-[#F4F0E9] selection:bg-[#EA580C]/20 selection:text-[#EA580C]">
      <LandingNavbar isAuthenticated={isAuthenticated} userName={userName} />

      {/* ── HERO SECTION ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-14 pb-20 sm:pt-20 sm:pb-28">
        {/* Subtle Architectural Grid + Warm Radial Glow */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.45] dark:opacity-[0.18]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(231, 224, 215, 0.7) 1px, transparent 1px), linear-gradient(to bottom, rgba(231, 224, 215, 0.7) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage: "radial-gradient(ellipse 80% 70% at 50% 25%, black 40%, transparent 100%)",
          }}
        />
        <div className="absolute -top-28 left-1/2 -translate-x-1/2 w-[780px] h-[380px] rounded-full bg-[#EA580C]/10 dark:bg-[#F97316]/15 blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06 }}
            className="font-display text-4xl sm:text-6xl lg:text-[64px] font-bold tracking-tight text-[#211D19] dark:text-[#F4F0E9] leading-[1.06] max-w-4xl mx-auto"
          >
            Validate your software ideas with{" "}
            <span className="bg-gradient-to-r from-[#EA580C] via-[#F97316] to-[#C2410C] bg-clip-text text-transparent">
              real market evidence.
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12 }}
            className="mt-6 text-base sm:text-lg lg:text-xl text-[#625B54] dark:text-[#C1B8AD] max-w-2xl mx-auto leading-relaxed"
          >
            DIME orchestrates specialized AI agents across GitHub, Semantic Scholar, Crossref, IEEE,
            and live web signals to score novelty, market pain, competition, and technical feasibility.
          </motion.p>

          {/* Interactive Idea Launcher */}
          <motion.form
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.18 }}
            onSubmit={handleLaunchIdea}
            className="mt-9 max-w-2xl mx-auto"
          >
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 p-2 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] shadow-[0_12px_32px_rgba(38,30,22,0.08)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)] focus-within:border-[#EA580C] focus-within:ring-2 focus-within:ring-[#EA580C]/20 transition-all">
              <div className="flex items-center gap-2.5 flex-1 px-3">
                <Search className="w-4 h-4 text-[#877F76] shrink-0" />
                <input
                  type="text"
                  value={ideaInput}
                  onChange={(e) => setIdeaInput(e.target.value)}
                  placeholder="Describe a product idea (e.g. AI clinical trial matcher)..."
                  className="w-full bg-transparent py-2.5 text-sm sm:text-base text-[#211D19] dark:text-[#F4F0E9] placeholder:text-[#877F76] focus:outline-none"
                />
              </div>
              <Button
                type="submit"
                className="h-11 px-6 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] dark:bg-[#F97316] dark:hover:bg-[#EA580C] text-white font-semibold text-sm shadow-md shadow-orange-500/20 group shrink-0 cursor-pointer"
              >
                {isAuthenticated ? "Analyze in Workspace" : "Validate Idea Free"}
                <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-0.5" />
              </Button>
            </div>

            {/* Preset Chips */}
            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs text-[#877F76] dark:text-[#9A9085]">Try:</span>
              {PRESET_IDEAS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setIdeaInput(preset)}
                  className="text-xs font-medium px-3 py-1 rounded-full bg-[#F6F2EC] dark:bg-[#201E1B] hover:bg-[#FFEDD5] dark:hover:bg-[#2D1A10] text-[#625B54] dark:text-[#C1B8AD] hover:text-[#C2410C] dark:hover:text-[#F97316] border border-[#E7E0D7] dark:border-[#34302B] transition-colors cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </motion.form>

          {/* Telemetry Bar */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.24 }}
            className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto"
          >
            {TELEMETRY_STATS.map((stat) => (
              <div
                key={stat.value}
                className="px-4 py-3.5 rounded-2xl bg-white/80 dark:bg-[#201E1B]/80 border border-[#E7E0D7] dark:border-[#34302B] text-left"
              >
                <div className="font-display font-bold text-lg text-[#211D19] dark:text-[#F4F0E9]">
                  {stat.value}
                </div>
                <div className="text-xs text-[#625B54] dark:text-[#9A9085] mt-0.5">
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── INTERACTIVE PRODUCT SHOWCASE ─────────────────────────────────── */}
      <section id="preview" className="py-10 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#EA580C] dark:text-[#F97316]">
              Interactive Preview
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold mt-2 text-[#211D19] dark:text-[#F4F0E9]">
              See what a DIME intelligence dossier looks like
            </h2>
            <p className="text-sm sm:text-base text-[#625B54] dark:text-[#C1B8AD] mt-3">
              Explore live scorecards, competitor matrices, grounded academic citations, and technical risk profiles.
            </p>
          </div>

          <InteractiveShowcase />
        </div>
      </section>

      {/* ── BENTO CAPABILITIES GRID ──────────────────────────────────────── */}
      <section id="capabilities" className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#EA580C] dark:text-[#F97316]">
                Platform Capabilities
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2 text-[#211D19] dark:text-[#F4F0E9]">
                Built for evidence, not guesswork.
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#625B54] dark:text-[#C1B8AD] max-w-md">
              Every insight in DIME is traced to retrieved repositories, papers, and market records stored across PostgreSQL and Qdrant.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {CAPABILITIES.map((cap, idx) => {
              const Icon = cap.icon;
              return (
                <motion.div
                  key={cap.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  className={`${cap.span} group p-6 sm:p-7 rounded-3xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] hover:border-[#EA580C]/40 dark:hover:border-[#F97316]/40 shadow-xs hover:shadow-md transition-all`}
                >
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-11 h-11 rounded-2xl bg-[#FAF7F2] dark:bg-[#26231F] border border-[#E7E0D7] dark:border-[#34302B] flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Icon className={`w-5 h-5 ${cap.accent}`} />
                    </div>
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${cap.badgeBg}`}>
                      {cap.badge}
                    </span>
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#211D19] dark:text-[#F4F0E9] mb-2">
                    {cap.title}
                  </h3>
                  <p className="text-sm text-[#625B54] dark:text-[#C1B8AD] leading-relaxed">
                    {cap.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── PIPELINE WORKFLOW ────────────────────────────────────────────── */}
      <section
        id="pipeline"
        className="py-16 sm:py-24 bg-[#F6F2EC]/70 dark:bg-[#191714] border-y border-[#E7E0D7] dark:border-[#34302B]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#EA580C] dark:text-[#F97316]">
              How DIME Works
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2 text-[#211D19] dark:text-[#F4F0E9]">
              From raw idea to validated blueprint
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PIPELINE_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.08 }}
                  className="relative p-6 rounded-3xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B]"
                >
                  <div className="flex items-center justify-between mb-5">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[#FFF7ED] dark:bg-[#2D1A10] text-[#EA580C] dark:text-[#F97316] border border-[#FFEDD5] dark:border-[#3D2214]">
                      STEP {item.step}
                    </span>
                    <Icon className="w-5 h-5 text-[#877F76] dark:text-[#9A9085]" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#211D19] dark:text-[#F4F0E9] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#625B54] dark:text-[#C1B8AD] leading-relaxed">
                    {item.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── DATA SOURCES & INFRASTRUCTURE ────────────────────────────────── */}
      <section id="sources" className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#EA580C] dark:text-[#F97316]">
              Grounded Intelligence Stack
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-2 text-[#211D19] dark:text-[#F4F0E9]">
              Powered by live scholarly, code &amp; web signals
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {DATA_SOURCES.map((src) => (
              <div
                key={src.name}
                className="p-4 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] flex items-start gap-3"
              >
                <div className="w-8 h-8 rounded-xl bg-[#FAF7F2] dark:bg-[#26231F] flex items-center justify-center shrink-0 mt-0.5">
                  <Database className="w-4 h-4 text-[#EA580C] dark:text-[#F97316]" />
                </div>
                <div>
                  <div className="font-display font-bold text-sm text-[#211D19] dark:text-[#F4F0E9]">
                    {src.name}
                  </div>
                  <div className="text-xs text-[#625B54] dark:text-[#9A9085] mt-0.5">
                    {src.role}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHO IT'S BUILT FOR (USE CASES) ──────────────────────────────── */}
      <section className="py-16 sm:py-20 border-t border-[#E7E0D7]/70 dark:border-[#34302B]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF7ED] dark:bg-[#2D1A10] border border-[#FED7AA] dark:border-[#7C2D12]/50 text-[#EA580C] dark:text-[#F97316] text-xs font-semibold mb-3">
              <Users className="w-3.5 h-3.5" />
              Who It&apos;s Built For
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#211D19] dark:text-[#F4F0E9]">
              Turn weeks of manual research into structured clarity
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#625B54] dark:text-[#C1B8AD] leading-relaxed">
              Whether you are validating a weekend MVP, pitching stakeholders, or scoping a capstone project, DIME delivers evidence-backed intelligence tailored to your workflow.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {USE_CASES.map((uc, idx) => {
              const Icon = uc.icon;
              return (
                <motion.div
                  key={uc.role}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  whileHover={{ y: -4 }}
                  className="p-6 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] shadow-xs hover:border-[#D6CFC5] dark:hover:border-[#4A433C] transition-colors flex flex-col gap-4"
                >
                  <div className={`w-11 h-11 rounded-xl ${uc.bg} ${uc.accent} flex items-center justify-center`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-[#211D19] dark:text-[#F4F0E9]">
                      {uc.role}
                    </h3>
                    <p className="text-xs font-medium text-[#877F76] dark:text-[#9A9085] mt-0.5">
                      {uc.subtitle}
                    </p>
                  </div>
                  <ul className="space-y-2.5 text-sm text-[#625B54] dark:text-[#C1B8AD] pt-2 border-t border-[#EFEAE2] dark:border-[#2E2A25]">
                    {uc.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#16845F] dark:text-[#55C99A] shrink-0 mt-0.5" />
                        <span className="leading-snug">{pt}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── SCORING METHODOLOGY (6 CALIBRATED METRICS) ──────────────────── */}
      <section id="scoring" className="py-16 sm:py-20 bg-[#FAF7F2]/80 dark:bg-[#191714]/80 border-t border-[#E7E0D7]/70 dark:border-[#34302B]/70 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] text-[#211D19] dark:text-[#F4F0E9] text-xs font-semibold mb-3">
                <TrendingUp className="w-3.5 h-3.5 text-[#EA580C]" />
                Deterministic Scoring Engine
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#211D19] dark:text-[#F4F0E9]">
                Six transparent, evidence-backed metrics
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#625B54] dark:text-[#9A9085] max-w-sm">
              No black-box magic numbers. Every score is computed deterministically from retrieved sources and calibrated formulas.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SCORING_METRICS.map((m, idx) => (
              <motion.div
                key={m.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                whileHover={{ y: -3 }}
                className="p-5 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] shadow-2xs hover:shadow-sm space-y-2.5 transition-shadow"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${m.color}`} />
                    <h3 className="font-display font-bold text-base text-[#211D19] dark:text-[#F4F0E9]">
                      {m.name}
                    </h3>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FAF7F2] dark:bg-[#26231F] border border-[#E7E0D7] dark:border-[#34302B] text-[#625B54] dark:text-[#C1B8AD] whitespace-nowrap">
                    {m.formula}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#625B54] dark:text-[#9A9085] leading-relaxed">
                  {m.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FREQUENTLY ASKED QUESTIONS ──────────────────────────────────── */}
      <section id="faq" className="py-16 sm:py-20 border-t border-[#E7E0D7]/70 dark:border-[#34302B]/70">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#211D19] dark:text-[#F4F0E9]">
              Frequently Asked Questions
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#625B54] dark:text-[#C1B8AD]">
              Everything you need to know about how DIME validates ideas and protects data integrity.
            </p>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-display font-semibold text-sm sm:text-base text-[#211D19] dark:text-[#F4F0E9]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#877F76] shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#EA580C]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-xs sm:text-sm text-[#625B54] dark:text-[#C1B8AD] leading-relaxed border-t border-[#EFEAE2]/70 dark:border-[#2E2A25]/70 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── MODERN MULTI-COLUMN FOOTER ──────────────────────────────────── */}
      <PublicFooter />
    </div>
  );
}

