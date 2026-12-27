"use client";

import React from "react";
import Link from "next/link";
import { Github } from "lucide-react";
import { DimeLogo } from "@/components/brand/DimeLogo";

export function PublicFooter() {
  return (
    <footer className="border-t border-[#E7E0D7] dark:border-[#34302B] bg-[#FAF7F2] dark:bg-[#191714] pt-14 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#E7E0D7] dark:border-[#34302B]">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <DimeLogo size="md" />
              <span className="font-display font-black text-xl tracking-tight text-[#211D19] dark:text-[#F4F0E9] leading-none">
                DIME
              </span>
            </Link>
            <p className="text-sm text-[#625B54] dark:text-[#9A9085] leading-relaxed max-w-sm">
              Data-Driven Idea Exploration &amp; Market Analysis Platform. Validate product concepts with autonomous multi-agent research and citation-grounded scoring.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F0FDF4] dark:bg-[#1D342A] border border-green-200/80 dark:border-emerald-800/40 text-[11px] font-semibold text-[#159B72] dark:text-[#55C99A]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#159B72] dark:bg-[#55C99A] animate-pulse" />
                All systems operational
              </span>
              <a
                href="https://github.com/VivekChaurasiya95/DIME-Sem5"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white dark:bg-[#201E1B] border border-[#E7E0D7] dark:border-[#34302B] text-[11px] font-semibold text-[#625B54] dark:text-[#C1B8AD] hover:text-[#211D19] dark:hover:text-[#F4F0E9] transition-colors"
              >
                <Github className="w-3.5 h-3.5" />
                GitHub
              </a>
            </div>
          </div>

          {/* Product */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#211D19] dark:text-[#F4F0E9]">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm text-[#625B54] dark:text-[#9A9085]">
              <li>
                <Link href="/dashboard" className="hover:text-[#EA580C] transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/ideas/new" className="hover:text-[#EA580C] transition-colors">
                  Validate New Idea
                </Link>
              </li>
              <li>
                <Link href="/ideas" className="hover:text-[#EA580C] transition-colors">
                  My Ideas
                </Link>
              </li>
              <li>
                <Link href="/opportunity-matrix" className="hover:text-[#EA580C] transition-colors">
                  Opportunity Matrix
                </Link>
              </li>
              <li>
                <Link href="/comparison-analysis" className="hover:text-[#EA580C] transition-colors">
                  Comparison Analysis
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#211D19] dark:text-[#F4F0E9]">
              Company
            </h4>
            <ul className="space-y-2.5 text-sm text-[#625B54] dark:text-[#9A9085]">
              <li>
                <Link href="/about" className="hover:text-[#EA580C] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#EA580C] transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/#capabilities" className="hover:text-[#EA580C] transition-colors">
                  Capabilities
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-[#EA580C] transition-colors">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#211D19] dark:text-[#F4F0E9]">
              Legal &amp; Account
            </h4>
            <ul className="space-y-2.5 text-sm text-[#625B54] dark:text-[#9A9085]">
              <li>
                <Link href="/privacy" className="hover:text-[#EA580C] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#EA580C] transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#EA580C] transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-[#EA580C] transition-colors">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#877F76] dark:text-[#9A9085]">
          <p>© {new Date().getFullYear()} DIME — Data-Driven Idea Exploration &amp; Market Analysis Platform.</p>
          <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            <span>Built with</span>
            <span className="font-semibold text-[#625B54] dark:text-[#C1B8AD]">Next.js</span>
            <span>·</span>
            <span className="font-semibold text-[#625B54] dark:text-[#C1B8AD]">FastAPI</span>
            <span>·</span>
            <span className="font-semibold text-[#625B54] dark:text-[#C1B8AD]">Qdrant</span>
            <span>·</span>
            <span className="font-semibold text-[#625B54] dark:text-[#C1B8AD]">PostgreSQL</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
