"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, FileText, ShieldCheck } from "lucide-react";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { PublicFooter } from "@/components/landing/PublicFooter";

const QUICK_SUMMARY = [
  "We never sell your personal data or product ideas.",
  "Every workspace is scoped strictly to your account.",
  "Delete or export any workspace at any time.",
];

const SECTIONS = [
  {
    id: "information-collected",
    title: "1. Information We Collect",
    body: "We collect only the information required to operate your account and deliver market analysis workflows.",
    bullets: [
      "Account details: name, email address, and optional avatar image from OAuth sign-in.",
      "Workspace content: submitted product ideas, descriptions, industries, notes, and tasks.",
      "Analysis metadata: computed validation scores, findings, and retrieved source citations.",
    ],
  },
  {
    id: "how-we-use",
    title: "2. How We Use Your Information",
    body: "Your data is used strictly to provide and improve DIME's core product intelligence features:",
    bullets: [
      "Authenticating your sessions and protecting private workspaces.",
      "Executing multi-agent market, competitor, and feasibility analyses on your behalf.",
      "Persisting analysis history and generating downloadable PDF/JSON reports.",
      "Monitoring service health, rate limits, and system reliability.",
    ],
  },
  {
    id: "third-party-integrations",
    title: "3. Third-Party AI & Research Integrations",
    body: "To synthesize evidence-backed reports, DIME transmits structured queries to external APIs and configured LLM providers (GitHub, Semantic Scholar, Crossref, IEEE Xplore, Groq, Google Gemini, and OpenRouter). Only the minimum context needed to fulfill your requested analysis is sent.",
  },
  {
    id: "cookies-sessions",
    title: "4. Authentication & Session Cookies",
    body: "DIME uses secure session cookies (powered by NextAuth.js and Firebase Authentication for Google Sign-In) solely to keep you signed in and secure API requests. We do not deploy third-party advertising trackers.",
  },
  {
    id: "data-security",
    title: "5. Data Security & Storage",
    body: "Account and workspace records are stored in PostgreSQL over TLS-encrypted connections, while document embeddings used for citation retrieval reside in Qdrant Cloud. Database queries strictly scope workspace records to the authenticated owner.",
  },
  {
    id: "your-rights",
    title: "6. Your Data Rights & Deletion",
    body: "You retain full ownership of every idea, note, and report you create. You may rename, export, or permanently delete any workspace from the My Ideas page. Deleting a workspace removes its associated notes, tasks, and analysis records.",
  },
  {
    id: "policy-updates",
    title: "7. Changes to This Policy",
    body: "We may update this Privacy Policy as DIME evolves. Any material revisions will be posted on this page with an updated effective date.",
  },
];

export default function PrivacyPolicyPage() {
  const [activeId, setActiveId] = useState(SECTIONS[0].id);

  return (
    <div className="min-h-screen bg-[#FCFAF7] dark:bg-[#141311] text-[#211D19] dark:text-[#F4F0E9]">
      <LandingNavbar />

      <main>
        {/* Clean Editorial Header */}
        <section className="border-b border-[#E7E0D7]/80 dark:border-[#34302B]/80 bg-white/60 dark:bg-[#191714]/60 py-12 sm:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
            <nav className="flex items-center gap-2 text-xs font-medium text-[#877F76]">
              <Link href="/" className="hover:text-[#211D19] dark:hover:text-[#F4F0E9] transition-colors">
                Home
              </Link>
              <span>/</span>
              <span>Legal</span>
              <span>/</span>
              <span className="text-[#211D19] dark:text-[#F4F0E9] font-semibold">
                Privacy Policy
              </span>
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="max-w-3xl space-y-3"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF7F2] dark:bg-[#26231F] border border-[#E7E0D7] dark:border-[#34302B] text-xs font-semibold text-[#625B54] dark:text-[#C1B8AD]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#16845F] dark:text-[#55C99A]" />
                Effective December 2026
              </div>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
                Privacy Policy
              </h1>
              <p className="text-sm sm:text-base text-[#625B54] dark:text-[#C1B8AD] leading-relaxed">
                A clear, plain-language overview of what data DIME collects, how it powers your validation workspaces, and how you stay in control.
              </p>
            </motion.div>

            {/* Quick Summary Strip */}
            <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {QUICK_SUMMARY.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#FCFAF7] dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] text-xs font-medium text-[#4A433C] dark:text-[#C1B8AD]"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#16845F] dark:text-[#55C99A] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2-Column Docs Layout */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Sticky Table of Contents */}
            <aside className="lg:col-span-3 lg:sticky lg:top-24 space-y-5">
              <div className="p-4 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#877F76] px-2 pb-1">
                  On This Page
                </div>
                <nav className="flex flex-col space-y-0.5">
                  {SECTIONS.map((sec) => (
                    <a
                      key={sec.id}
                      href={`#${sec.id}`}
                      onClick={() => setActiveId(sec.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                        activeId === sec.id
                          ? "bg-[#EFEAE2]/80 dark:bg-[#26231F] text-[#211D19] dark:text-[#F4F0E9] font-semibold"
                          : "text-[#625B54] dark:text-[#9A9085] hover:text-[#211D19] dark:hover:text-[#F4F0E9] hover:bg-[#FAF7F2] dark:hover:bg-[#26231F]/60"
                      }`}
                    >
                      {sec.title}
                    </a>
                  ))}
                </nav>
              </div>

              <Link
                href="/terms"
                className="flex items-center justify-between p-4 rounded-2xl bg-[#FAF7F2] dark:bg-[#191714] border border-[#E7E0D7] dark:border-[#34302B] hover:border-[#D6CFC5] dark:hover:border-[#4A433C] transition-colors group"
              >
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#211D19] dark:text-[#F4F0E9]">
                  <FileText className="w-4 h-4 text-[#877F76]" />
                  <span>Terms &amp; Conditions</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#877F76] group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </aside>

            {/* Right Reading Sheet */}
            <div className="lg:col-span-9 bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] rounded-2xl p-6 sm:p-10 shadow-xs divide-y divide-[#EFEAE2] dark:divide-[#2E2A25]">
              {SECTIONS.map((sec) => (
                <section
                  key={sec.id}
                  id={sec.id}
                  className="py-6 first:pt-0 last:pb-0 scroll-mt-24 space-y-3"
                >
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[#211D19] dark:text-[#F4F0E9]">
                    {sec.title}
                  </h2>
                  <p className="text-sm text-[#625B54] dark:text-[#C1B8AD] leading-relaxed">
                    {sec.body}
                  </p>
                  {sec.bullets && (
                    <ul className="space-y-2 pt-1 pl-1">
                      {sec.bullets.map((b) => (
                        <li
                          key={b}
                          className="flex items-start gap-2.5 text-sm text-[#625B54] dark:text-[#C1B8AD] leading-relaxed"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#877F76] mt-2 shrink-0" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}

              <div className="pt-6 mt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-[#625B54] dark:text-[#9A9085]">
                <span>Questions about privacy or data handling?</span>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#211D19] dark:text-[#F4F0E9] hover:text-[#EA580C] transition-colors"
                >
                  <span>Contact Us</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
