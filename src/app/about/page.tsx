"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  Compass,
  Database,
  Layers,
  Scale,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { PublicFooter } from "@/components/landing/PublicFooter";
import { Button } from "@/components/ui/button";

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "Evidence Before Opinion",
    desc: "Every market claim, competitor overlap, and score is anchored to real retrieved papers, repositories, and web pages instead of ungrounded guesswork.",
  },
  {
    icon: Scale,
    title: "Deterministic Scoring",
    desc: "We never invent fallback scores when upstream evidence is sparse. Novelty, Market Pain, Saturation, Feasibility, Opportunity, and Risk follow transparent formulas.",
  },
  {
    icon: Zap,
    title: "Fault-Tolerant AI Infrastructure",
    desc: "Our centralized 3-tier LLM router automatically fails over across Groq, Google Gemini, and OpenRouter NVIDIA Nemotron with shared Redis cooldowns.",
  },
];

const ARCHITECTURE = [
  {
    icon: Bot,
    name: "Multi-Agent Orchestration",
    stack: "LangGraph · Celery · Redis",
    desc: "Specialized Planner, Research, Competition, Technical, and Synthesis agents run asynchronously to build structured dossiers.",
  },
  {
    icon: Layers,
    name: "Hybrid RAG Retrieval",
    stack: "Qdrant Cloud · BM25 · Reranking",
    desc: "Dense vector similarity fused with lexical BM25 matching surfaces relevant passages with verifiable source citations.",
  },
  {
    icon: Database,
    name: "Multi-Source Data Ingestion",
    stack: "GitHub · Semantic Scholar · Crossref · IEEE",
    desc: "Real-time APIs and lightweight web extraction collect open-source precedent, academic research, and market signals.",
  },
  {
    icon: Compass,
    name: "Full-Stack Cloud Architecture",
    stack: "Next.js 16 · FastAPI · PostgreSQL (Neon)",
    desc: "Modern App Router interface with Recharts visualizations, PDF/JSON exports, and async SQLAlchemy persistence.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#FCFAF7] dark:bg-[#141311] text-[#211D19] dark:text-[#F4F0E9]">
      <LandingNavbar />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden py-16 sm:py-24 border-b border-[#E7E0D7]/70 dark:border-[#34302B]/70">
          <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[40rem] h-[20rem] rounded-full bg-[#EA580C]/10 blur-3xl" />
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] text-xs font-semibold text-[#EA580C]">
              <Sparkles className="w-3.5 h-3.5" />
              About DIME
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
              Built to turn raw product ideas into evidence-backed decisions.
            </h1>
            <p className="text-base sm:text-lg text-[#625B54] dark:text-[#C1B8AD] leading-relaxed max-w-2xl mx-auto">
              DIME (Data-Driven Idea Exploration &amp; Market Analysis Platform) helps founders, product teams, and researchers evaluate concepts objectively before committing months of engineering time.
            </p>
          </motion.div>
        </section>

        {/* Mission & Principles */}
        <section className="py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                Our Core Principles
              </h2>
              <p className="text-sm sm:text-base text-[#625B54] dark:text-[#9A9085] mt-2">
                Traditional brainstorming relies on intuition. DIME pairs autonomous research agents with transparent, citation-grounded scoring.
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
                    className="p-6 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] shadow-xs space-y-3"
                  >
                    <div className="w-11 h-11 rounded-xl bg-[#FFF7ED] dark:bg-[#2D1A10] text-[#EA580C] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display font-bold text-lg">{item.title}</h3>
                    <p className="text-sm text-[#625B54] dark:text-[#9A9085] leading-relaxed">
                      {item.desc}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Architecture */}
        <section className="py-16 sm:py-20 bg-[#FAF7F2]/80 dark:bg-[#191714]/80 border-t border-[#E7E0D7]/70 dark:border-[#34302B]/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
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
                    className="p-6 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] shadow-xs flex items-start gap-4"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#FCFAF7] dark:bg-[#26231F] border border-[#E7E0D7] dark:border-[#34302B] text-[#EA580C] flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="font-display font-bold text-base">{arch.name}</h3>
                      <div className="text-xs font-semibold text-[#EA580C]">
                        {arch.stack}
                      </div>
                      <p className="text-sm text-[#625B54] dark:text-[#9A9085] leading-relaxed">
                        {arch.desc}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-3">
              <Link href="/register">
                <Button className="h-11 px-6 rounded-xl bg-[#EA580C] hover:bg-[#DC4F0A] text-white font-semibold cursor-pointer">
                  Try DIME Free
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button
                  variant="outline"
                  className="h-11 px-6 rounded-xl border-[#E7E0D7] dark:border-[#34302B] bg-white dark:bg-[#201E1B] font-semibold cursor-pointer"
                >
                  Contact Our Team
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
