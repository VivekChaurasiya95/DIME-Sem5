"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  HelpCircle,
  Search,
  Sparkles,
} from "lucide-react";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { PublicFooter } from "@/components/landing/PublicFooter";
import { Button } from "@/components/ui/button";

type FaqCategory =
  | "All"
  | "Scoring & Accuracy"
  | "Platform & Workflows"
  | "Architecture & Data"
  | "Account & Privacy";

interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, "All">;
  question: string;
  answer: string;
}

const CATEGORIES: FaqCategory[] = [
  "All",
  "Scoring & Accuracy",
  "Platform & Workflows",
  "Architecture & Data",
  "Account & Privacy",
];

const CATEGORY_BADGE_STYLES: Record<Exclude<FaqCategory, "All">, string> = {
  "Scoring & Accuracy":
    "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-800/50",
  "Platform & Workflows":
    "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200/70 dark:border-blue-800/50",
  "Architecture & Data":
    "bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 border-violet-200/70 dark:border-violet-800/50",
  "Account & Privacy":
    "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200/70 dark:border-amber-800/50",
};

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "hallucinations",
    category: "Scoring & Accuracy",
    question: "How does DIME prevent AI hallucinations?",
    answer:
      "Every analysis runs a Hybrid RAG pipeline combining Qdrant dense vector search, BM25 lexical matching, and reranking across live APIs (GitHub, Semantic Scholar, Crossref, IEEE Xplore) and web sources. Findings and scores link directly to retrieved citations.",
  },
  {
    id: "opportunity-score",
    category: "Scoring & Accuracy",
    question: "How is the Opportunity score calculated?",
    answer:
      "Opportunity is computed deterministically on the backend using 60% Novelty and 40% Market Pain. When upstream evidence is sparse for a component, DIME flags insufficient evidence rather than fabricating a number.",
  },
  {
    id: "scoring-metrics",
    category: "Scoring & Accuracy",
    question: "Which validation metrics does DIME generate?",
    answer:
      "Each completed analysis evaluates six dimensions: Novelty, Market Pain, Market Saturation, Technical Feasibility, Opportunity, and Risk Indicator. Every metric exposes its status and supporting evidence references.",
  },
  {
    id: "compare-ideas",
    category: "Platform & Workflows",
    question: "Can I compare multiple product ideas side-by-side?",
    answer:
      "Yes. Use the Opportunity Matrix to plot evaluated ideas across Feasibility vs. Market Demand, or run a Comparison Analysis to weigh candidates side-by-side with Pareto prioritization.",
  },
  {
    id: "export-formats",
    category: "Platform & Workflows",
    question: "What export formats are supported?",
    answer:
      "From any completed analysis workspace, you can export a formatted PDF report for stakeholders or download the full structured JSON payload for downstream tooling.",
  },
  {
    id: "workspace-management",
    category: "Platform & Workflows",
    question: "Can I rename, duplicate, or delete idea workspaces?",
    answer:
      "Yes. From the My Ideas page, you can search, sort, rename, duplicate, or permanently delete any workspace. Idea counts and dashboard summaries update automatically from the database.",
  },
  {
    id: "rate-limits",
    category: "Architecture & Data",
    question: "What happens if an LLM provider hits a rate limit?",
    answer:
      "A centralized 3-tier LLM failover router automatically switches between Groq, Google Gemini, and OpenRouter NVIDIA Nemotron with shared Redis cooldowns and circuit breakers so analyses stay resilient.",
  },
  {
    id: "data-sources",
    category: "Architecture & Data",
    question: "Which external data sources does DIME query?",
    answer:
      "DIME ingests real-time signals from GitHub, Semantic Scholar, Crossref, IEEE Xplore, and targeted web pages, normalizing and deduplicating records before embedding them into Qdrant.",
  },
  {
    id: "data-privacy",
    category: "Account & Privacy",
    question: "Are my submitted ideas kept private?",
    answer:
      "Yes. Every workspace, note, and analysis record is strictly scoped to your authenticated account in PostgreSQL. We do not sell your personal data or product concepts.",
  },
  {
    id: "account-deletion",
    category: "Account & Privacy",
    question: "What happens when I delete a workspace?",
    answer:
      "Deleting a workspace permanently removes the idea along with its associated notes, tasks, and analysis records from your account.",
  },
];

export default function FaqPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<FaqCategory>("All");
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const matchesCategory =
        activeCategory === "All" || item.category === activeCategory;
      const matchesQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [searchQuery, activeCategory]);

  return (
    <div className="min-h-screen bg-[#FCFAF7] dark:bg-[#141311] text-[#211D19] dark:text-[#F4F0E9]">
      <LandingNavbar />

      <main>
        {/* Clean Neutral Header */}
        <section className="relative overflow-hidden border-b border-[#E7E0D7]/80 dark:border-[#34302B]/80 bg-[#FCFAF7] dark:bg-[#141311]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.3] dark:opacity-[0.15]"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(135,127,118,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(135,127,118,0.14) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
              maskImage:
                "radial-gradient(ellipse 70% 65% at 50% 35%, black 30%, transparent 100%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 70% 65% at 50% 35%, black 30%, transparent 100%)",
            }}
          />

          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 text-center space-y-5">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] shadow-2xs text-xs font-semibold text-[#4A433C] dark:text-[#D5CEC5]"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#EA580C]" />
              Help Center
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 }}
              className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-tight"
            >
              Frequently Asked Questions
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="text-base sm:text-lg text-[#625B54] dark:text-[#C1B8AD] max-w-2xl mx-auto leading-relaxed"
            >
              Answers to common questions about scoring methodology, research sources, exports, and workspace privacy.
            </motion.p>

            {/* Search */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15 }}
              className="pt-2 max-w-xl mx-auto"
            >
              <div className="flex items-center gap-2.5 px-4 h-12 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] shadow-2xs focus-within:border-[#EA580C] focus-within:ring-2 focus-within:ring-[#EA580C]/15 transition-all">
                <Search className="w-4 h-4 text-[#877F76] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search questions..."
                  className="w-full bg-transparent text-sm text-[#211D19] dark:text-[#F4F0E9] placeholder:text-[#877F76] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="text-xs font-medium text-[#877F76] hover:text-[#211D19] dark:hover:text-[#F4F0E9] cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Categories & Accordion */}
        <section className="py-12 sm:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#211D19] dark:bg-[#F4F0E9] text-[#FCFAF7] dark:text-[#141311] border-[#211D19] dark:border-[#F4F0E9]"
                        : "bg-white dark:bg-[#201E1B] text-[#625B54] dark:text-[#C1B8AD] border-[#E7E0D7] dark:border-[#34302B] hover:border-[#D6CFC5] dark:hover:border-[#4A433C]"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* Accordion List */}
            {filteredFaqs.length > 0 ? (
              <div className="space-y-3">
                {filteredFaqs.map((item) => {
                  const isOpen = openId === item.id;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl bg-white dark:bg-[#201E1B] border transition-colors overflow-hidden ${
                        isOpen
                          ? "border-[#D6CFC5] dark:border-[#4A433C] shadow-xs"
                          : "border-[#E7E0D7] dark:border-[#34302B] hover:border-[#D6CFC5] dark:hover:border-[#4A433C]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenId(isOpen ? null : item.id)}
                        className="w-full px-5 sm:px-6 py-4 sm:py-5 text-left flex items-start justify-between gap-4 cursor-pointer"
                      >
                        <div className="space-y-2">
                          <span
                            className={`inline-flex text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full border ${CATEGORY_BADGE_STYLES[item.category]}`}
                          >
                            {item.category}
                          </span>
                          <h3 className="font-display font-semibold text-sm sm:text-base text-[#211D19] dark:text-[#F4F0E9]">
                            {item.question}
                          </h3>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-[#877F76] shrink-0 mt-1 transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-[#EA580C]" : ""
                          }`}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22 }}
                            className="overflow-hidden"
                          >
                            <div className="px-5 sm:px-6 pb-5 pt-3 text-sm text-[#625B54] dark:text-[#C1B8AD] leading-relaxed border-t border-[#EFEAE2]/80 dark:border-[#2E2A25]/80">
                              {item.answer}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-14 px-6 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] space-y-3">
                <p className="font-display font-semibold text-base text-[#211D19] dark:text-[#F4F0E9]">
                  No matching questions found
                </p>
                <p className="text-sm text-[#625B54] dark:text-[#9A9085]">
                  Try another search term or switch back to all categories.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveCategory("All");
                  }}
                  className="mt-1 rounded-xl border-[#E7E0D7] dark:border-[#34302B]"
                >
                  Reset Filters
                </Button>
              </div>
            )}

            {/* Still Have Questions Callout */}
            <div className="pt-4">
              <div className="p-7 sm:p-9 rounded-3xl bg-[#1E1B18] dark:bg-[#201E1B] border border-[#34302B] text-[#F4F0E9] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="space-y-1.5 max-w-lg">
                  <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
                    Still have a question?
                  </h2>
                  <p className="text-sm text-[#C1B8AD] leading-relaxed">
                    Reach out to our team directly or start validating an idea in your free workspace.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <Link href="/contact">
                    <Button className="h-10 px-5 rounded-xl bg-[#EA580C] hover:bg-[#DC4F0A] text-white font-semibold text-sm cursor-pointer">
                      Contact Us
                      <ArrowRight className="w-4 h-4 ml-1.5" />
                    </Button>
                  </Link>
                  <Link href="/register">
                    <Button
                      variant="outline"
                      className="h-10 px-5 rounded-xl border-[#47413B] bg-transparent text-[#F4F0E9] hover:bg-[#2C2824] font-semibold text-sm cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                      Try DIME
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
