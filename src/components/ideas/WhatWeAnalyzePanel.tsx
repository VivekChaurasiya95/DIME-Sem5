"use client";

import React from "react";
import { TrendingUp, BarChart2, Cpu, Library, ShieldCheck, Brain } from "lucide-react";
import { cn } from "@/lib/utils";

export function WhatWeAnalyzePanel() {
  const vectors = [
    {
      title: "Market Intelligence",
      badge: "Demand & Pain",
      badgeColor: "text-[#28A2B8] bg-[#EEF9FA] dark:text-[#52C8DC] dark:bg-[#28A2B8]/10",
      icon: TrendingUp,
      iconColor: "text-[#28A2B8] border-[#A8E2EC] bg-white dark:bg-slate-800 dark:border-[#28A2B8]/30",
      desc: "Demand signals, user pain points, sentiment, and momentum trends retrieved from live search and discussions.",
    },
    {
      title: "Competition",
      badge: "Feature Matrix",
      badgeColor: "text-dime-orange bg-orange-50 dark:text-orange-400 dark:bg-dime-orange/10",
      icon: BarChart2,
      iconColor: "text-dime-orange border-orange-200 bg-white dark:bg-slate-800 dark:border-dime-orange/30",
      desc: "Existing commercial products, active GitHub repositories, feature matrix overlap, and white-space gaps.",
    },
    {
      title: "Technical Feasibility",
      badge: "Stack & Depth",
      badgeColor: "text-[#8B5CF6] bg-[#F5F3FF] dark:text-[#A78BFA] dark:bg-[#8B5CF6]/10",
      icon: Cpu,
      iconColor: "text-[#8B5CF6] border-[#DDD6FE] bg-white dark:bg-slate-800 dark:border-[#8B5CF6]/30",
      desc: "Technology maturity, complexity benchmarks, API availability, and architectural dependency mapping.",
    },
    {
      title: "Research & Evidence",
      badge: "Citations",
      badgeColor: "text-[#10B981] bg-[#ECFDF5] dark:text-[#34D399] dark:bg-[#10B981]/10",
      icon: Library,
      iconColor: "text-[#10B981] border-[#A7F3D0] bg-white dark:bg-slate-800 dark:border-[#10B981]/30",
      desc: "Relevant technical and academic papers, developer documentation, and benchmark datasets with direct citations.",
    },
  ];

  return (
    <div className="bg-surface-white dark:bg-slate-900 rounded-2xl border border-border-default dark:border-slate-800 overflow-hidden shadow-xs">
      {/* Header */}
      <div className="p-5 pb-3">
        <div className="flex items-center gap-2 mb-1.5">
          <Brain className="w-4 h-4 text-dime-orange shrink-0" />
          <h3 className="text-[15px] font-bold text-text-strong tracking-tight">
            What We Analyze
          </h3>
        </div>
        <p className="text-[12px] text-text-secondary leading-relaxed">
          Multi-agent analysis across 4 core dimensions:
        </p>
      </div>
      
      {/* Cards List */}
      <div className="px-4 pb-3 space-y-2.5">
        {vectors.map((vec, i) => (
          <div key={i} className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-canvas-bg/40 dark:bg-slate-900 transition-colors">
            <div className="flex items-start gap-3">
              <div className={cn("w-9 h-9 shrink-0 rounded-lg flex items-center justify-center border", vec.iconColor)}>
                <vec.icon className="w-4 h-4" strokeWidth={2.25} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-1">
                  <h4 className="text-[13px] font-bold text-text-strong leading-tight">
                    {vec.title}
                  </h4>
                  <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap", vec.badgeColor)}>
                    {vec.badge}
                  </span>
                </div>
                <p className="text-[12px] text-text-secondary leading-relaxed">
                  {vec.desc}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Guarantee Footer */}
      <div className="p-4 pt-1">
        <div className="p-3.5 bg-canvas-bg/70 dark:bg-slate-800/50 rounded-xl border border-border-default/60 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-text-muted shrink-0 mt-0.5" strokeWidth={2.25} />
          <div className="min-w-0">
            <h4 className="text-[12px] font-bold text-text-strong mb-0.5">
              Citation-Grounded Output
            </h4>
            <p className="text-[11px] text-text-secondary leading-relaxed">
              Every score and insight links back to retrieved sources.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
