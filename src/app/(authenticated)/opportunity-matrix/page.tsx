"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Radar,
  Sparkles,
  ArrowRight,
  Layers,
  Loader2,
  CheckCircle2,
  Clock,
  AlertCircle,
  Target,
  FlaskConical,
  Wrench,
  TrendingDown,
} from "lucide-react";

interface IdeaMatrixItem {
  id: string;
  title: string;
  description: string;
  industry: string;
  status: string;
  feasibilityScore?: number | null;
  marketDemand?: number | null;
  competitionLevel?: number | null;
  noveltyScore?: number | null;
  opportunityScore?: number | null;
  marketPainScore?: number | null;
  updatedAt: string;
}

type QuadrantKey = "all" | "sweet_spot" | "rd_trap" | "niche" | "unviable";

interface PlottedIdea extends IdeaMatrixItem {
  plotIndex: number;
  feas: number;
  demand: number;
  opp: number;
  quadrant: Exclude<QuadrantKey, "all">;
}

function getQuadrant(feas: number, demand: number): Exclude<QuadrantKey, "all"> {
  if (feas >= 50 && demand >= 50) return "sweet_spot";
  if (feas < 50 && demand >= 50) return "rd_trap";
  if (feas >= 50 && demand < 50) return "niche";
  return "unviable";
}

const QUADRANT_META: Record<
  Exclude<QuadrantKey, "all">,
  {
    label: string;
    shortLabel: string;
    desc: string;
    dotClass: string;
    badgeClass: string;
    textClass: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  sweet_spot: {
    label: "Sweet Spot",
    shortLabel: "High Demand · High Feasibility",
    desc: "Strong build priority — viable technology with validated demand.",
    dotClass: "bg-emerald-500",
    badgeClass:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/40",
    textClass: "text-emerald-700 dark:text-emerald-400",
    icon: Target,
  },
  rd_trap: {
    label: "R&D Trap",
    shortLabel: "High Demand · Low Feasibility",
    desc: "Demand exists, but significant technical hurdles remain.",
    dotClass: "bg-amber-500",
    badgeClass:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800/40",
    textClass: "text-amber-700 dark:text-amber-400",
    icon: FlaskConical,
  },
  niche: {
    label: "Niche / Incremental",
    shortLabel: "Low Demand · High Feasibility",
    desc: "Straightforward to build, but limited market demand signals.",
    dotClass: "bg-sky-500",
    badgeClass:
      "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-400 dark:border-sky-800/40",
    textClass: "text-sky-700 dark:text-sky-400",
    icon: Wrench,
  },
  unviable: {
    label: "Low Priority",
    shortLabel: "Low Demand · Low Feasibility",
    desc: "Weak demand combined with difficult execution.",
    dotClass: "bg-rose-500",
    badgeClass:
      "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800/40",
    textClass: "text-rose-700 dark:text-rose-400",
    icon: TrendingDown,
  },
};

function renderStatusBadge(status: string) {
  const s = (status || "").toUpperCase();
  if (s === "VALIDATED" || s === "COMPLETED") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/40 whitespace-nowrap">
        <CheckCircle2 className="w-3 h-3" />
        Completed
      </span>
    );
  }
  if (
    [
      "ANALYZING",
      "RUNNING",
      "PLANNING",
      "RESEARCHING",
      "COMPETING",
      "RETRIEVING",
      "SYNTHESIZING",
      "SCORING",
      "PENDING",
    ].includes(s)
  ) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-800/40 whitespace-nowrap">
        <Clock className="w-3 h-3" />
        Analyzing
      </span>
    );
  }
  if (s === "FAILED") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800/40 whitespace-nowrap">
        <AlertCircle className="w-3 h-3" />
        Failed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 whitespace-nowrap">
      Draft
    </span>
  );
}

export default function OpportunityMatrixPage() {
  const [ideas, setIdeas] = useState<IdeaMatrixItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeQuadrant, setActiveQuadrant] = useState<QuadrantKey>("all");

  useEffect(() => {
    fetch("/api/ideas")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const list: IdeaMatrixItem[] = Array.isArray(data)
          ? data
          : data?.ideas || [];
        setIdeas(list);
      })
      .catch((e) => console.error("Error loading matrix ideas:", e))
      .finally(() => setLoading(false));
  }, []);

  const plottedIdeas = useMemo<PlottedIdea[]>(() => {
    let idx = 0;
    return ideas
      .filter(
        (item) =>
          typeof item.feasibilityScore === "number" &&
          typeof (item.marketDemand ?? item.marketPainScore) === "number"
      )
      .map((item) => {
        idx += 1;
        const feas = Math.round(item.feasibilityScore ?? 0);
        const demand = Math.round(
          item.marketDemand ?? item.marketPainScore ?? 0
        );
        const opp = Math.round(
          item.opportunityScore ?? feas * 0.5 + demand * 0.5
        );
        return {
          ...item,
          plotIndex: idx,
          feas,
          demand,
          opp,
          quadrant: getQuadrant(feas, demand),
        };
      });
  }, [ideas]);

  const unscoredCount = ideas.length - plottedIdeas.length;

  const quadrantCounts = useMemo(() => {
    const counts: Record<Exclude<QuadrantKey, "all">, number> = {
      sweet_spot: 0,
      rd_trap: 0,
      niche: 0,
      unviable: 0,
    };
    for (const p of plottedIdeas) {
      counts[p.quadrant] += 1;
    }
    return counts;
  }, [plottedIdeas]);

  const visiblePlotted = useMemo(
    () =>
      activeQuadrant === "all"
        ? plottedIdeas
        : plottedIdeas.filter((p) => p.quadrant === activeQuadrant),
    [plottedIdeas, activeQuadrant]
  );

  const selectedIdea = useMemo(() => {
    if (selectedId) {
      const found = plottedIdeas.find((p) => p.id === selectedId);
      if (found) return found;
    }
    return visiblePlotted[0] ?? plottedIdeas[0] ?? null;
  }, [selectedId, plottedIdeas, visiblePlotted]);

  const yTicks = [100, 75, 50, 25, 0];
  const xTicks = [0, 25, 50, 75, 100];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
      {/* 1. Breadcrumb & Page Header */}
      <div>
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-text-secondary text-xs font-medium mb-2"
        >
          <Link href="/dashboard" className="hover:text-primary transition-colors">
            Dashboard
          </Link>
          <span className="text-text-muted">/</span>
          <span className="text-text-strong font-semibold">Opportunity Matrix</span>
        </nav>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold text-text-strong tracking-tight">
              Opportunity Matrix
            </h1>
            <p className="text-sm text-text-secondary mt-1 max-w-2xl">
              Compare evaluated ideas by Technical Feasibility and Market Demand to spot high-priority opportunities.
            </p>
          </div>

          <Link
            href="/ideas/new"
            className="w-full sm:w-auto h-10 px-4 rounded-xl bg-primary hover:bg-brand-hover text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-sm shrink-0 whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            <span>Validate New Idea</span>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center text-text-secondary gap-3">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <span className="text-sm font-medium">Loading opportunity matrix...</span>
        </div>
      ) : (
        <>
          {/* 2. Quadrant Filter Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {(
              ["sweet_spot", "rd_trap", "niche", "unviable"] as Array<
                Exclude<QuadrantKey, "all">
              >
            ).map((key) => {
              const meta = QUADRANT_META[key];
              const Icon = meta.icon;
              const isActive = activeQuadrant === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() =>
                    setActiveQuadrant(isActive ? "all" : key)
                  }
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    isActive
                      ? "bg-surface-white border-primary ring-1 ring-primary shadow-xs"
                      : "bg-surface-white border-border-default hover:border-slate-300 shadow-2xs"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-text-strong">
                      <span className={`w-2 h-2 rounded-full ${meta.dotClass}`} />
                      {meta.label}
                    </span>
                    <Icon className="w-3.5 h-3.5 text-text-muted shrink-0" />
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-2xl font-bold text-text-strong">
                      {quadrantCounts[key]}
                    </span>
                    <span className="text-[11px] text-text-muted truncate">
                      {quadrantCounts[key] === 1 ? "idea" : "ideas"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* 3. Main Interactive Quadrant + Inspector Side-by-Side */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left (8 cols): Clean 2x2 Quadrant Plot */}
            <div className="lg:col-span-8 p-4 sm:p-6 rounded-2xl bg-surface-white border border-border-default shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-text-strong flex items-center gap-2">
                    <Radar className="w-4 h-4 text-primary" />
                    <span>Feasibility vs. Market Demand</span>
                  </h2>
                  <p className="text-xs text-text-secondary mt-0.5">
                    Showing {visiblePlotted.length} evaluated{" "}
                    {visiblePlotted.length === 1 ? "idea" : "ideas"}
                    {unscoredCount > 0
                      ? ` · ${unscoredCount} awaiting analysis`
                      : ""}
                  </p>
                </div>

                {activeQuadrant !== "all" && (
                  <button
                    type="button"
                    onClick={() => setActiveQuadrant("all")}
                    className="text-xs font-semibold text-primary hover:underline self-start sm:self-auto cursor-pointer"
                  >
                    Reset filter
                  </button>
                )}
              </div>

              {plottedIdeas.length === 0 ? (
                <div className="h-[340px] rounded-xl border border-dashed border-border-default bg-canvas-bg/50 flex flex-col items-center justify-center text-center p-6 space-y-2">
                  <Radar className="w-8 h-8 text-text-muted" />
                  <p className="text-sm font-semibold text-text-strong">
                    No evaluated ideas to plot yet
                  </p>
                  <p className="text-xs text-text-secondary max-w-sm">
                    Complete an idea analysis to visualize its real Feasibility and Market Demand position here.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {/* Chart Row: Outer Y-axis + Ticks + Plot Area */}
                  <div className="flex items-stretch gap-2 sm:gap-3">
                    {/* Vertical Y-Axis Title */}
                    <div className="hidden sm:flex items-center justify-center w-5 shrink-0">
                      <span className="-rotate-90 whitespace-nowrap text-[10px] font-bold uppercase tracking-widest text-text-muted">
                        Market Demand (%)
                      </span>
                    </div>

                    {/* Y-Axis Numeric Ticks */}
                    <div className="flex flex-col justify-between text-[10px] font-semibold text-text-muted py-0.5 w-7 text-right shrink-0 select-none">
                      {yTicks.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>

                    {/* Actual 2x2 Plot Area */}
                    <div className="relative flex-1 h-[340px] sm:h-[400px] rounded-xl border border-border-default overflow-visible bg-surface-white">
                      {/* Quadrant Tinted Backgrounds & Corner Labels */}
                      <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 rounded-xl overflow-hidden pointer-events-none">
                        {/* Top-Left: R&D Trap */}
                        <div className="p-2.5 sm:p-3 border-r border-b border-dashed border-border-default bg-amber-50/20 dark:bg-amber-950/10 flex items-start justify-start">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700/80 dark:text-amber-400/80">
                            R&amp;D Trap
                          </span>
                        </div>
                        {/* Top-Right: Sweet Spot */}
                        <div className="p-2.5 sm:p-3 border-b border-dashed border-border-default bg-emerald-50/35 dark:bg-emerald-950/15 flex items-start justify-end">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700/90 dark:text-emerald-400/90">
                            Sweet Spot
                          </span>
                        </div>
                        {/* Bottom-Left: Low Priority */}
                        <div className="p-2.5 sm:p-3 border-r border-dashed border-border-default bg-rose-50/15 dark:bg-rose-950/10 flex items-end justify-start">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600/70 dark:text-rose-400/70">
                            Low Priority
                          </span>
                        </div>
                        {/* Bottom-Right: Niche */}
                        <div className="p-2.5 sm:p-3 bg-sky-50/25 dark:bg-sky-950/10 flex items-end justify-end">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700/80 dark:text-sky-400/80">
                            Niche
                          </span>
                        </div>
                      </div>

                      {/* Subtle 25% & 75% Guide Lines */}
                      <div className="absolute inset-0 pointer-events-none">
                        <div className="absolute left-1/4 top-0 bottom-0 border-l border-dotted border-border-default/50" />
                        <div className="absolute left-3/4 top-0 bottom-0 border-l border-dotted border-border-default/50" />
                        <div className="absolute top-1/4 left-0 right-0 border-t border-dotted border-border-default/50" />
                        <div className="absolute top-3/4 left-0 right-0 border-t border-dotted border-border-default/50" />
                      </div>

                      {/* Plotted Nodes */}
                      {visiblePlotted.map((item) => {
                        const xPos = Math.min(95, Math.max(5, item.feas));
                        const yPos = Math.min(95, Math.max(5, 100 - item.demand));
                        const isSelected = selectedIdea?.id === item.id;
                        const isHovered = hoveredId === item.id;
                        const meta = QUADRANT_META[item.quadrant];
                        const showBelow = yPos < 25;
                        const alignRight = xPos > 72;
                        const alignLeft = xPos < 28;

                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedId(item.id)}
                            onMouseEnter={() => setHoveredId(item.id)}
                            onMouseLeave={() => setHoveredId(null)}
                            style={{ left: `${xPos}%`, top: `${yPos}%` }}
                            className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform duration-150 focus:outline-none ${
                              isSelected || isHovered
                                ? "z-30 scale-115"
                                : "z-10 hover:scale-110"
                            }`}
                            aria-label={`${item.title}: Feasibility ${item.feas}%, Demand ${item.demand}%`}
                          >
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center shadow-md border-2 border-white dark:border-slate-900 transition-all ${
                                isSelected
                                  ? "bg-primary ring-4 ring-orange-500/25"
                                  : meta.dotClass
                              }`}
                            >
                              <span className="text-[11px] font-black text-white">
                                {item.plotIndex}
                              </span>
                            </div>

                            {/* Smartly positioned hover tooltip (never covers node or clips edge) */}
                            {isHovered && (
                              <div
                                className={`absolute pointer-events-none z-40 px-3 py-2 rounded-xl bg-slate-900 text-white shadow-xl border border-slate-700 w-52 text-left ${
                                  showBelow ? "top-10" : "bottom-10"
                                } ${
                                  alignRight
                                    ? "right-0"
                                    : alignLeft
                                    ? "left-0"
                                    : "left-1/2 -translate-x-1/2"
                                }`}
                              >
                                <div className="text-[11px] font-bold leading-snug line-clamp-2">
                                  {item.title}
                                </div>
                                <div className="flex items-center gap-3 mt-1.5 text-[10px] text-slate-300 font-medium">
                                  <span>Feas: {item.feas}%</span>
                                  <span>Demand: {item.demand}%</span>
                                  <span className="text-orange-400 font-bold">
                                    Opp: {item.opp}
                                  </span>
                                </div>
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* X-Axis Numeric Ticks */}
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="hidden sm:block w-5 shrink-0" />
                    <div className="w-7 shrink-0" />
                    <div className="flex-1 flex justify-between text-[10px] font-semibold text-text-muted px-0.5 select-none">
                      {xTicks.map((t) => (
                        <span key={t}>{t}%</span>
                      ))}
                    </div>
                  </div>

                  {/* Dedicated Outer X-Axis Title (Zero overlap!) */}
                  <div className="flex items-center gap-2 sm:gap-3 pt-0.5">
                    <div className="hidden sm:block w-5 shrink-0" />
                    <div className="w-7 shrink-0" />
                    <div className="flex-1 text-center text-[10px] font-bold uppercase tracking-widest text-text-muted">
                      Technical Feasibility (%) →
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right (4 cols): Selected Idea Inspector + Node Key */}
            <div className="lg:col-span-4 space-y-4">
              {/* Selected Idea Card */}
              <div className="p-5 rounded-2xl bg-surface-white border border-border-default shadow-sm space-y-4">
                {selectedIdea ? (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-6 h-6 rounded-full bg-primary text-white text-[11px] font-black flex items-center justify-center shrink-0">
                          {selectedIdea.plotIndex}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap ${
                            QUADRANT_META[selectedIdea.quadrant].badgeClass
                          }`}
                        >
                          {QUADRANT_META[selectedIdea.quadrant].label}
                        </span>
                      </div>
                      <span className="text-lg font-extrabold text-primary shrink-0">
                        {selectedIdea.opp}
                        <span className="text-[11px] font-semibold text-text-muted">
                          /100
                        </span>
                      </span>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-text-strong leading-snug">
                        {selectedIdea.title}
                      </h3>
                      <p className="text-[11px] text-text-muted mt-1">
                        {selectedIdea.industry || "General"}
                      </p>
                      <p className="text-xs text-text-secondary mt-2 line-clamp-2 leading-relaxed">
                        {selectedIdea.description}
                      </p>
                    </div>

                    {/* Score Bars */}
                    <div className="space-y-2.5 pt-2 border-t border-border-default">
                      <div>
                        <div className="flex justify-between text-[11px] font-semibold mb-1">
                          <span className="text-text-secondary">Technical Feasibility</span>
                          <span className="text-teal-600 font-bold">{selectedIdea.feas}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-canvas-bg overflow-hidden">
                          <div
                            className="h-full rounded-full bg-teal-500 transition-all duration-300"
                            style={{ width: `${selectedIdea.feas}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] font-semibold mb-1">
                          <span className="text-text-secondary">Market Demand</span>
                          <span className="text-emerald-600 font-bold">{selectedIdea.demand}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-canvas-bg overflow-hidden">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                            style={{ width: `${selectedIdea.demand}%` }}
                          />
                        </div>
                      </div>

                      {typeof selectedIdea.noveltyScore === "number" && (
                        <div>
                          <div className="flex justify-between text-[11px] font-semibold mb-1">
                            <span className="text-text-secondary">Novelty</span>
                            <span className="text-purple-600 font-bold">
                              {Math.round(selectedIdea.noveltyScore)}%
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-canvas-bg overflow-hidden">
                            <div
                              className="h-full rounded-full bg-purple-500 transition-all duration-300"
                              style={{
                                width: `${Math.min(100, Math.round(selectedIdea.noveltyScore))}%`,
                              }}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    <Link
                      href={`/ideas/${selectedIdea.id}`}
                      className="w-full h-9 rounded-xl bg-primary hover:bg-brand-hover text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                    >
                      <span>Open Workspace</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </>
                ) : (
                  <div className="py-8 text-center text-xs text-text-muted">
                    Select an evaluated idea on the matrix to inspect its metrics.
                  </div>
                )}
              </div>

              {/* Plotted Node Key (No more mystery numbers!) */}
              {plottedIdeas.length > 0 && (
                <div className="p-4 rounded-2xl bg-surface-white border border-border-default shadow-sm space-y-2.5">
                  <div className="text-xs font-bold text-text-strong">
                    Plotted Concepts Key
                  </div>
                  <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
                    {visiblePlotted.map((item) => {
                      const isSelected = selectedIdea?.id === item.id;
                      const meta = QUADRANT_META[item.quadrant];
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedId(item.id)}
                          onMouseEnter={() => setHoveredId(item.id)}
                          onMouseLeave={() => setHoveredId(null)}
                          className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-orange-50/70 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900/50"
                              : "hover:bg-canvas-bg border border-transparent"
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full text-[10px] font-black text-white flex items-center justify-center shrink-0 ${
                              isSelected ? "bg-primary" : meta.dotClass
                            }`}
                          >
                            {item.plotIndex}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold text-text-strong truncate">
                              {item.title}
                            </div>
                            <div className="text-[10px] text-text-muted">
                              F: {item.feas}% · D: {item.demand}% · Opp: {item.opp}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 4. Full Concept Comparison Table (Includes Unscored Ideas Clearly) */}
          <div className="bg-surface-white rounded-2xl border border-border-default shadow-sm overflow-hidden p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-text-strong flex items-center gap-2">
                <Layers className="w-4 h-4 text-primary" />
                <span>All Ideas Breakdown</span>
              </h3>
              <span className="text-xs text-text-muted">
                {ideas.length} total
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-border-default text-text-muted uppercase tracking-wider font-semibold">
                    <th className="pb-3 px-3">Node</th>
                    <th className="pb-3 px-3">Idea Concept</th>
                    <th className="pb-3 px-3">Industry</th>
                    <th className="pb-3 px-3">Status</th>
                    <th className="pb-3 px-3 text-right">Feasibility</th>
                    <th className="pb-3 px-3 text-right">Demand</th>
                    <th className="pb-3 px-3 text-right">Opportunity</th>
                    <th className="pb-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {ideas.map((item) => {
                    const plotted = plottedIdeas.find((p) => p.id === item.id);
                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-canvas-bg/60 transition-colors"
                      >
                        <td className="py-3 px-3">
                          {plotted ? (
                            <button
                              type="button"
                              onClick={() => setSelectedId(plotted.id)}
                              className={`w-6 h-6 rounded-full text-[10px] font-black text-white flex items-center justify-center cursor-pointer ${
                                selectedIdea?.id === plotted.id
                                  ? "bg-primary"
                                  : QUADRANT_META[plotted.quadrant].dotClass
                              }`}
                            >
                              {plotted.plotIndex}
                            </button>
                          ) : (
                            <span className="text-text-muted">—</span>
                          )}
                        </td>
                        <td className="py-3 px-3 font-semibold text-text-strong max-w-[260px] truncate">
                          {item.title}
                        </td>
                        <td className="py-3 px-3 text-text-secondary max-w-[160px] truncate">
                          {item.industry || "General"}
                        </td>
                        <td className="py-3 px-3">{renderStatusBadge(item.status)}</td>
                        <td className="py-3 px-3 text-right font-semibold text-teal-600 whitespace-nowrap">
                          {plotted ? `${plotted.feas}%` : "—"}
                        </td>
                        <td className="py-3 px-3 text-right font-semibold text-emerald-600 whitespace-nowrap">
                          {plotted ? `${plotted.demand}%` : "—"}
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-primary whitespace-nowrap">
                          {plotted ? `${plotted.opp} / 100` : "—"}
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <Link
                            href={`/ideas/${item.id}`}
                            className="inline-flex items-center gap-1 text-primary hover:underline font-semibold"
                          >
                            <span>Workspace</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
