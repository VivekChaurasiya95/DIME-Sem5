"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { PublicFooter } from "@/components/landing/PublicFooter";

const SECTIONS = [
  {
    title: "1. Information We Collect",
    body: "When you create a DIME account or submit product ideas for validation, we collect your account profile information (name, email address, and optional profile image via OAuth), workspace content (idea titles, descriptions, domains, notes, and tasks), and generated analysis metadata (scores, findings, and retrieved citation references).",
  },
  {
    title: "2. How We Use Your Information",
    body: "We use your information exclusively to authenticate your account, run requested multi-agent market research analyses, store and organize your workspaces, generate PDF/JSON reports, and maintain platform reliability and security. We never sell your personal data or product ideas to third parties.",
  },
  {
    title: "3. Third-Party AI & Research Integrations",
    body: "To perform analyses, DIME sends structured search queries and idea descriptions to external research APIs (GitHub, Semantic Scholar, Crossref, IEEE Xplore) and configured LLM providers (Groq, Google Gemini, OpenRouter). Only the minimum prompt context needed to synthesize your requested report is transmitted.",
  },
  {
    title: "4. Authentication & Session Cookies",
    body: "We use secure session tokens and authentication cookies (via NextAuth.js and Firebase Authentication for Google Sign-In) strictly to keep you signed in and protect your workspace routes. We do not use invasive cross-site advertising trackers.",
  },
  {
    title: "5. Data Security & Storage",
    body: "Account and workspace records are stored in PostgreSQL with TLS-encrypted connections. Vector embeddings used for citation retrieval are stored in isolated Qdrant Cloud collections. Access to every workspace, note, and analysis is scoped strictly to the authenticated account owner.",
  },
  {
    title: "6. Your Data Rights & Deletion",
    body: "You retain full ownership of your submitted ideas, notes, and reports. You can rename, export, or permanently delete any idea workspace directly from the My Ideas page. Deleting a workspace removes associated notes, tasks, and analysis records.",
  },
  {
    title: "7. Changes to This Policy",
    body: "We may update this Privacy Policy periodically as platform features evolve. Material updates will be reflected on this page with an updated effective date.",
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#FCFAF7] dark:bg-[#141311] text-[#211D19] dark:text-[#F4F0E9]">
      <LandingNavbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="space-y-4 pb-8 border-b border-[#E7E0D7] dark:border-[#34302B]"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] text-xs font-semibold text-[#EA580C]">
            <ShieldCheck className="w-3.5 h-3.5" />
            Legal Documentation
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-sm text-[#877F76] dark:text-[#9A9085]">
            Effective Date: December 2026
          </p>
        </motion.div>

        <div className="mt-8 space-y-6">
          {SECTIONS.map((sec, idx) => (
            <motion.section
              key={sec.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.3, delay: idx * 0.04 }}
              className="p-6 rounded-2xl bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] shadow-2xs space-y-2"
            >
              <h2 className="font-display text-lg font-bold text-[#211D19] dark:text-[#F4F0E9]">
                {sec.title}
              </h2>
              <p className="text-sm text-[#625B54] dark:text-[#C1B8AD] leading-relaxed">
                {sec.body}
              </p>
            </motion.section>
          ))}
        </div>

        <div className="mt-10 p-5 rounded-2xl bg-[#FAF7F2] dark:bg-[#191714] border border-[#E7E0D7] dark:border-[#34302B] text-sm text-[#625B54] dark:text-[#C1B8AD]">
          Have questions about privacy or data handling? Visit our{" "}
          <Link href="/contact" className="text-[#EA580C] font-semibold hover:underline">
            Contact Us
          </Link>{" "}
          page.
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
