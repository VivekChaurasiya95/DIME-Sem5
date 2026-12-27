"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FileText } from "lucide-react";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { PublicFooter } from "@/components/landing/PublicFooter";

const SECTIONS = [
  {
    title: "1. Acceptance of Terms",
    body: "By accessing or using DIME (Data-Driven Idea Exploration & Market Analysis Platform), you agree to be bound by these Terms & Conditions. If you do not agree with any part of these terms, please discontinue use of the platform.",
  },
  {
    title: "2. Account Responsibilities",
    body: "You are responsible for maintaining the confidentiality of your login credentials and for all activities conducted under your account. Please notify us promptly if you suspect unauthorized access to your workspace.",
  },
  {
    title: "3. Acceptable Use",
    body: "You agree not to misuse DIME by submitting unlawful, abusive, or malicious content, attempting to bypass rate limits or security controls, scraping platform infrastructure without permission, or interfering with service availability for other users.",
  },
  {
    title: "4. Intellectual Property",
    body: "All product ideas, descriptions, notes, and custom inputs you submit remain your intellectual property. You grant DIME a limited license solely to process, index, and analyze your inputs in order to deliver the reports and dashboard features you request.",
  },
  {
    title: "5. AI-Generated Insights & Disclaimers",
    body: "DIME combines automated retrieval from third-party APIs with deterministic scoring and LLM synthesis to assist decision-making. While we emphasize citation grounding and transparent formulas, generated reports are provided for informational purposes only and do not constitute legal, financial, or investment advice.",
  },
  {
    title: "6. Service Availability & External Dependencies",
    body: "DIME relies on third-party infrastructure and external APIs (including LLM providers, academic databases, and GitHub). Temporary rate limits, maintenance windows, or upstream outages may occasionally affect analysis speed or source availability.",
  },
  {
    title: "7. Limitation of Liability",
    body: "To the fullest extent permitted by law, DIME and its contributors are not liable for any indirect, incidental, or consequential damages arising from reliance on automated validation scores, third-party source data, or temporary service interruptions.",
  },
];

export default function TermsPage() {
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
            <FileText className="w-3.5 h-3.5" />
            Legal Agreement
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Terms &amp; Conditions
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
          Questions about these terms? Please review our{" "}
          <Link href="/privacy" className="text-[#EA580C] font-semibold hover:underline">
            Privacy Policy
          </Link>{" "}
          or reach out via{" "}
          <Link href="/contact" className="text-[#EA580C] font-semibold hover:underline">
            Contact Us
          </Link>
          .
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
