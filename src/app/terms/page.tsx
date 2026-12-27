"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, FileText, ShieldCheck } from "lucide-react";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { PublicFooter } from "@/components/landing/PublicFooter";

const QUICK_SUMMARY = [
  "You keep 100% ownership of your submitted ideas.",
  "Reports are informational, not financial or legal advice.",
  "Use the platform responsibly and protect your credentials.",
];

const SECTIONS = [
  {
    id: "acceptance",
    title: "1. Acceptance of Terms",
    body: "By accessing or using DIME (Data-Driven Idea Exploration & Market Analysis Platform), you agree to be bound by these Terms & Conditions. If you do not agree with any provision, please discontinue use of the platform.",
  },
  {
    id: "accounts",
    title: "2. Account Responsibilities",
    body: "You are responsible for maintaining the confidentiality of your credentials and for all actions taken under your account. Notify us promptly if you suspect any unauthorized access to your workspace.",
  },
  {
    id: "acceptable-use",
    title: "3. Acceptable Use",
    body: "When using DIME, you agree not to engage in any of the following:",
    bullets: [
      "Submitting unlawful, abusive, or malicious content.",
      "Attempting to bypass rate limits, authentication, or security boundaries.",
      "Automated scraping or overloading of platform infrastructure without authorization.",
      "Interfering with the experience or data privacy of other users.",
    ],
  },
  {
    id: "intellectual-property",
    title: "4. Intellectual Property",
    body: "All product ideas, descriptions, notes, and custom inputs you submit remain your intellectual property. You grant DIME a limited license solely to process, index, and analyze your inputs in order to generate the reports and workspace features you request.",
  },
  {
    id: "ai-disclaimers",
    title: "5. AI-Generated Insights & Disclaimers",
    body: "DIME combines automated retrieval from third-party APIs with deterministic scoring and LLM synthesis to support product decision-making. While we emphasize citation grounding and transparent formulas, reports are provided for informational purposes only and do not constitute legal, financial, or investment advice.",
  },
  {
    id: "availability",
    title: "6. Service Availability & External Dependencies",
    body: "DIME depends on third-party infrastructure and external APIs (including LLM providers, academic databases, and GitHub). Temporary rate limits, maintenance windows, or upstream outages may occasionally impact analysis speed or source availability.",
  },
  {
    id: "liability",
    title: "7. Limitation of Liability",
    body: "To the fullest extent permitted by law, DIME and its contributors are not liable for any indirect, incidental, or consequential damages arising from reliance on automated validation scores, third-party source data, or temporary service interruptions.",
  },
];

export default function TermsPage() {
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
                Terms &amp; Conditions
              </span>
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="max-w-3xl space-y-3"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF7F2] dark:bg-[#26231F] border border-[#E7E0D7] dark:border-[#34302B] text-xs font-semibold text-[#625B54] dark:text-[#C1B8AD]">
                <FileText className="w-3.5 h-3.5 text-[#877F76]" />
                Effective December 2026
              </div>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
                Terms &amp; Conditions
              </h1>
              <p className="text-sm sm:text-base text-[#625B54] dark:text-[#C1B8AD] leading-relaxed">
                The straightforward guidelines governing your use of DIME, ownership of your work, and important disclaimers regarding automated analysis.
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
                href="/privacy"
                className="flex items-center justify-between p-4 rounded-2xl bg-[#FAF7F2] dark:bg-[#191714] border border-[#E7E0D7] dark:border-[#34302B] hover:border-[#D6CFC5] dark:hover:border-[#4A433C] transition-colors group"
              >
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#211D19] dark:text-[#F4F0E9]">
                  <ShieldCheck className="w-4 h-4 text-[#877F76]" />
                  <span>Privacy Policy</span>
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
                <span>Have questions about these terms?</span>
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
