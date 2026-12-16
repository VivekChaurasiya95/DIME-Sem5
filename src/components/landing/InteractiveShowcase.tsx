"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  Award,
  BookOpen,
  CheckCircle2,
  Cpu,
  ExternalLink,
  GitBranch,
  Layers,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from "lucide-react";

type TabId = "overview" | "competition" | "research" | "technical";

const TABS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "overview", label: "Overview & Scorecard", icon: Activity },
  { id: "competition", label: "Competition Matrix", icon: GitBranch },
  { id: "research", label: "Research & RAG", icon: BookOpen },
  { id: "technical", label: "Technical & Risk", icon: Cpu },
];

const SCORECARD = [
  {
    label: "Feasibility",
    score: 81,
    tag: "Proven",
    color: "#16845F",
    bg: "bg-[#E8F6EF] dark:bg-[#1D342A]",
    text: "text-[#16845F] dark:text-[#55C99A]",
    note: "Standard LLM + HRIS API connectors available",
  },
  {
    label: "Market Pain",
    score: 74,
    tag: "High Demand",
    color: "#EA580C",
    bg: "bg-[#FFF7ED] dark:bg-[#2D1A10]",
    text: "text-[#EA580C] dark:text-[#F97316]",
    note: "68% enterprise attrition driven by skill opacity",
  },
  {
    label: "Competitive Moat",
    score: 86,
    tag: "Low Saturation",
    color: "#3267B1",
    bg: "bg-[#EAF2FF] dark:bg-[#202F45]",
    text: "text-[#3267B1] dark:text-[#8BB8FF]",
    note: "9% direct overlap in mid-market internal mobility",
  },
  {
    label: "Novelty Index",
    score: 64,
    tag: "Differentiated",
    color: "#8B5CF6",
    bg: "bg-[#F5F3FF] dark:bg-[#2B2240]",
    text: "text-[#7C3AED] dark:text-[#C4B5FD]",
    note: "Hybrid skill-graph + live project matching",
  },
];

const COMPETITORS = [
  {
    name: "Gloat Talent Marketplace",
    type: "Direct Competitor",
    badgeClass: "bg-[#FCEAEC] text-[#C63D42] dark:bg-[#3B2225] dark:text-[#FF8589]",
    signal: "Enterprise ($100k+ ACV)",
    gap: "Overbuilt for 200–1,500 employee orgs; slow 6-month onboarding.",
  },
  {
    name: "Fuel50 Career Pathing",
    type: "Indirect Competitor",
    badgeClass: "bg-[#FFF4DC] text-[#A96A0B] dark:bg-[#3B2E19] dark:text-[#F0BC61]",
    signal: "HR Survey-Centric",
    gap: "Relies on manual self-assessments instead of live Git/Jira telemetry.",
  },
  {
    name: "skills-graph-rag (OSS)",
    type: "Technical Precedent",
    badgeClass: "bg-[#EAF2FF] text-[#3267B1] dark:bg-[#202F45] dark:text-[#8BB8FF]",
    signal: "GitHub • 1.4k ★",
    gap: "Open-source ontology parser without multi-tenant RBAC or HRIS sync.",
  },
];

const RESEARCH_PAPERS = [
  {
    source: "Semantic Scholar",
    year: "2025",
    title: "Dynamic Skill-Graph Embeddings for Internal Workforce Mobility",
    relevance: "94% Match",
    snippet:
      "Demonstrates 31% higher internal placement precision when combining artifact-level embeddings with manager endorsement graphs.",
  },
  {
    source: "IEEE Xplore",
    year: "2024",
    title: "Automated Competency Extraction from Engineering Pull Requests",
    relevance: "89% Match",
    snippet:
      "Validates static + LLM AST classification for inferring domain mastery without intrusive employee surveys.",
  },
  {
    source: "Crossref",
    year: "2025",
    title: "Reducing Mid-Market Retention Risk via AI Role Recommendations",
    relevance: "84% Match",
    snippet:
      "Empirical cohort study (N=42 firms) links transparent internal project marketplaces to a 22% reduction in voluntary churn.",
  },
];

const RISKS = [
  {
    severity: "High",
    title: "HRIS Data Fragmentation & PII Compliance",
    mitigation: "Use scoped OAuth read-only tokens (Workday/BambooHR) with PII redaction before embedding.",
    sevClass: "bg-[#FCEAEC] text-[#C63D42] dark:bg-[#3B2225] dark:text-[#FF8589]",
  },
  {
    severity: "Medium",
    title: "Cold-Start Skill Inference Accuracy",
    mitigation: "Seed initial taxonomy from ESCO/O*NET standards and calibrate with human-in-the-loop review.",
    sevClass: "bg-[#FFF4DC] text-[#A96A0B] dark:bg-[#3B2E19] dark:text-[#F0BC61]",
  },
];

export function InteractiveShowcase() {
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  return (
    <div className="relative rounded-3xl border border-[#E7E0D7] dark:border-[#34302B] bg-white/95 dark:bg-[#201E1B]/95 shadow-[0_24px_64px_rgba(38,30,22,0.10)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.55)] overflow-hidden">
      {/* Mock Browser Chrome */}
      <div className="px-4 sm:px-6 py-3.5 border-b border-[#E7E0D7] dark:border-[#34302B] bg-[#FAF7F2] dark:bg-[#191714] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#DC4545]/75" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#D99A25]/75" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#159B72]/75" />
          </div>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-lg bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] text-[11px] font-mono text-[#625B54] dark:text-[#C1B8AD]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#159B72] animate-pulse" />
            dime.app/ideas/skillbridge-ai/analysis
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#E8F6EF] text-[#16845F] dark:bg-[#1D342A] dark:text-[#55C99A]">
            <CheckCircle2 className="w-3 h-3" />
            Validated • 18 Sources Grounded
          </span>
        </div>
      </div>

      {/* Analysis Header + Interactive Tabs */}
      <div className="px-5 sm:px-8 pt-6 pb-4 border-b border-[#F0ECE6] dark:border-[#2A2621]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#EA580C] dark:text-[#F97316] mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              Sample Autonomous Dossier
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#211D19] dark:text-[#F4F0E9]">
              SkillBridge AI: Internal Talent Mobility &amp; Skills Platform
            </h3>
          </div>

          <div className="flex items-center gap-3 self-start lg:self-auto">
            <div className="px-3.5 py-2 rounded-2xl bg-[#FFF7ED] dark:bg-[#2D1A10] border border-[#FFEDD5] dark:border-[#3D2214] text-right">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#877F76] dark:text-[#9A9085]">
                Overall Viability
              </div>
              <div className="font-display text-xl font-bold text-[#EA580C] dark:text-[#F97316]">
                79 / 100
              </div>
            </div>
          </div>
        </div>

        {/* Animated Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                  isActive
                    ? "text-[#211D19] dark:text-[#F4F0E9]"
                    : "text-[#625B54] dark:text-[#C1B8AD] hover:text-[#211D19] dark:hover:text-[#F4F0E9]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="landingShowcaseTab"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-[#F6F2EC] dark:bg-[#26231F] border border-[#E7E0D7] dark:border-[#34302B]"
                  />
                )}
                <Icon
                  className={`w-4 h-4 relative z-10 ${
                    isActive ? "text-[#EA580C] dark:text-[#F97316]" : ""
                  }`}
                />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-5 sm:p-8 min-h-[340px] bg-[#FCFAF7]/60 dark:bg-[#141311]/40">
        <AnimatePresence mode="wait">
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {SCORECARD.map((item, idx) => (
                  <div
                    key={item.label}
                    className="p-4 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] shadow-xs"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-[#625B54] dark:text-[#C1B8AD]">
                        {item.label}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.bg} ${item.text}`}>
                        {item.tag}
                      </span>
                    </div>
                    <div className="font-display text-2xl font-bold text-[#211D19] dark:text-[#F4F0E9] mb-2">
                      {item.score}
                      <span className="text-xs font-normal text-[#877F76]">/100</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#F0ECE6] dark:bg-[#2A2621] overflow-hidden mb-2.5">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.score}%` }}
                        transition={{ duration: 0.65, delay: idx * 0.08 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                    </div>
                    <p className="text-[11px] leading-snug text-[#877F76] dark:text-[#9A9085]">
                      {item.note}
                    </p>
                  </div>
                ))}
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#16845F] dark:text-[#55C99A]">
                    <Award className="w-4 h-4" />
                    Strategic Recommendation
                  </div>
                  <p className="text-sm text-[#211D19] dark:text-[#F4F0E9] leading-relaxed">
                    Strong mid-market whitespace (200–1,500 employees). Differentiate with{" "}
                    <span className="font-semibold text-[#EA580C] dark:text-[#F97316]">
                      automated GitHub/Jira skill inference
                    </span>{" "}
                    instead of manual HR surveys to undercut enterprise incumbents by 5x on deployment time.
                  </p>
                </div>
                <div className="shrink-0 flex items-center gap-2 text-xs font-mono text-[#625B54] dark:text-[#C1B8AD] bg-[#FAF7F2] dark:bg-[#26231F] px-3 py-2 rounded-xl border border-[#E7E0D7] dark:border-[#34302B]">
                  <TrendingUp className="w-4 h-4 text-[#EA580C]" />
                  Confidence: 0.87
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "competition" && (
            <motion.div
              key="competition"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              {COMPETITORS.map((comp) => (
                <div
                  key={comp.name}
                  className="p-5 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${comp.badgeClass}`}>
                        {comp.type}
                      </span>
                      <span className="text-[11px] font-mono text-[#877F76]">{comp.signal}</span>
                    </div>
                    <h4 className="font-display font-bold text-base text-[#211D19] dark:text-[#F4F0E9] mb-2">
                      {comp.name}
                    </h4>
                    <p className="text-xs text-[#625B54] dark:text-[#C1B8AD] leading-relaxed">
                      {comp.gap}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#F0ECE6] dark:border-[#2A2621] flex items-center justify-between text-[11px] font-medium text-[#EA580C] dark:text-[#F97316]">
                    <span>Verified Source Trace</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === "research" && (
            <motion.div
              key="research"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="space-y-3"
            >
              {RESEARCH_PAPERS.map((paper) => (
                <div
                  key={paper.title}
                  className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md bg-[#F6F2EC] dark:bg-[#26231F] text-[#625B54] dark:text-[#C1B8AD] border border-[#E7E0D7] dark:border-[#34302B]">
                        {paper.source} • {paper.year}
                      </span>
                      <span className="text-[11px] font-semibold text-[#16845F] dark:text-[#55C99A]">
                        {paper.relevance}
                      </span>
                    </div>
                    <h4 className="font-display font-bold text-sm sm:text-base text-[#211D19] dark:text-[#F4F0E9]">
                      {paper.title}
                    </h4>
                    <p className="text-xs text-[#625B54] dark:text-[#C1B8AD] leading-relaxed">
                      {paper.snippet}
                    </p>
                  </div>
                  <div className="shrink-0">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#FFF7ED] dark:bg-[#2D1A10] text-[#EA580C] dark:text-[#F97316] border border-[#FFEDD5] dark:border-[#3D2214]">
                      <Layers className="w-3.5 h-3.5" />
                      Qdrant Indexed
                    </span>
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === "technical" && (
            <motion.div
              key="technical"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-4"
            >
              <div className="p-5 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#3267B1] dark:text-[#8BB8FF]">
                  <Cpu className="w-4 h-4" />
                  Recommended Architecture Stack
                </div>
                <div className="flex flex-wrap gap-2">
                  {["Next.js App Router", "FastAPI + Celery", "PostgreSQL + pgvector/Qdrant", "OAuth2 HRIS Sync", "Groq + Gemini Failover"].map(
                    (tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1.5 rounded-xl text-xs font-mono font-medium bg-[#FAF7F2] dark:bg-[#26231F] text-[#211D19] dark:text-[#F4F0E9] border border-[#E7E0D7] dark:border-[#34302B]"
                      >
                        {tech}
                      </span>
                    )
                  )}
                </div>
                <p className="text-xs text-[#625B54] dark:text-[#C1B8AD] leading-relaxed pt-1">
                  Estimated MVP build window: <strong className="text-[#211D19] dark:text-[#F4F0E9]">6–8 weeks</strong> with a 2–3 engineer team using existing open-source connectors.
                </p>
              </div>

              <div className="space-y-3">
                {RISKS.map((risk) => (
                  <div
                    key={risk.title}
                    className="p-4 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B]"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-display font-bold text-sm text-[#211D19] dark:text-[#F4F0E9] flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 text-[#EA580C]" />
                        {risk.title}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${risk.sevClass}`}>
                        {risk.severity}
                      </span>
                    </div>
                    <p className="text-xs text-[#625B54] dark:text-[#C1B8AD] leading-relaxed">
                      <span className="font-semibold text-[#16845F] dark:text-[#55C99A]">Mitigation:</span>{" "}
                      {risk.mitigation}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

