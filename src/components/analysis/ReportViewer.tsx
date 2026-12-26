"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  ShieldAlert,
  Target,
  Compass,
  BarChart3,
  Sparkles,
  Download,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Info,
  Layers,
  Search,
  ExternalLink,
  Rocket,
  Building2,
} from "lucide-react";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";

export interface ScoreData {
  score: number | null;
  status: string;
  explanation: string;
  inputs?: any;
  evidence_references?: string[];
  confidence?: number;
  confidence_label?: string;
  index_ratio?: number;
  signal_density?: number;
  overlap?: number;
  implementation_ease?: number;
  vulnerability_score?: number;
}

export interface FindingData {
  category: string;
  title: string;
  description: string;
  confidence: number;
  evidence_count: number;
  evidence_ids?: string[];
}

export interface CompetitorItem {
  name: string;
  classification: string;
  overlap: number;
  status: string;
  url?: string;
  strengths?: string;
  limitations?: string;
  evidence_count?: number;
  color?: string;
}

export interface StrategicGapItem {
  id: number;
  title: string;
  gap: string;
  opportunity: string;
  why_it_matters?: string;
  evidence_count: number;
  confidence: string;
  limitations?: string;
}

export interface MVPFocusItem {
  priority: string;
  title: string;
  description: string;
  timeline: string;
}

export interface ReportData {
  id: string;
  status: string;
  title: string;
  description: string;
  domain?: string | null;
  target_audience?: string | null;
  created_at?: string | null;
  completed_at?: string | null;
  scores: Record<string, ScoreData>;
  findings: FindingData[];
  competitors?: CompetitorItem[];
  strategic_gaps?: StrategicGapItem[];
  mvp_focus?: MVPFocusItem[];
}

interface ReportViewerProps {
  report: ReportData;
  ideaId?: string;
  onViewEvidence?: () => void;
}

const METRIC_META: Record<
  string,
  {
    label: string;
    shortLabel: string;
    icon: React.ElementType;
    color: string;
    hex: string;
    desc: string;
  }
> = {
  Novelty: {
    label: "Novelty",
    shortLabel: "Novelty",
    icon: Sparkles,
    color: "from-blue-500 to-indigo-600",
    hex: "#4F46E5",
    desc: "Distinctiveness vs. existing solutions and prior art.",
  },
  "Market Saturation": {
    label: "Market Saturation",
    shortLabel: "Saturation",
    icon: Layers,
    color: "from-amber-500 to-orange-600",
    hex: "#EA580C",
    desc: "Density and feature overlap of competing alternatives.",
  },
  "Market Pain": {
    label: "Market Pain",
    shortLabel: "Demand",
    icon: Target,
    color: "from-rose-500 to-red-600",
    hex: "#E11D48",
    desc: "Severity and frequency of validated problem signals.",
  },
  Feasibility: {
    label: "Feasibility",
    shortLabel: "Feasibility",
    icon: Compass,
    color: "from-emerald-500 to-teal-600",
    hex: "#0D9488",
    desc: "Execution viability given complexity and ecosystem.",
  },
  Opportunity: {
    label: "Opportunity",
    shortLabel: "Opportunity",
    icon: TrendingUp,
    color: "from-violet-500 to-purple-600",
    hex: "#7C3AED",
    desc: "Balanced potential (60% Novelty + 40% Market Pain).",
  },
  "Risk Indicator": {
    label: "Risk Indicator",
    shortLabel: "Risk",
    icon: ShieldAlert,
    color: "from-amber-600 to-rose-600",
    hex: "#D97706",
    desc: "Downside risk across overlap, feasibility, and novelty.",
  },
};

function isPlaceholderFinding(f: FindingData): boolean {
  const t = (f.title || "").trim().toLowerCase();
  const d = (f.description || "").trim().toLowerCase();
  const combined = `${t} ${d}`;
  return (
    combined.includes("no relevant evidence could be retrieved") ||
    combined.includes("no technical evidence was retrieved") ||
    combined.includes("no regulatory evidence was retrieved") ||
    combined.includes("no evidence was retrieved for this") ||
    combined.includes("insufficient evidence to answer")
  );
}

function normalizeScore(scoreItem?: ScoreData): number | null {
  if (
    !scoreItem ||
    scoreItem.score === null ||
    scoreItem.score === undefined ||
    scoreItem.status === "INSUFFICIENT_EVIDENCE" ||
    scoreItem.status === "ERROR"
  ) {
    return null;
  }
  const raw = Number(scoreItem.score);
  if (!Number.isFinite(raw)) return null;
  // Novelty is stored on 0..1 scale; all other scores are 0..100
  return raw > 0 && raw <= 1 ? Math.round(raw * 100) : Math.round(raw * 10) / 10;
}

export default function ReportViewer({
  report,
  ideaId,
  onViewEvidence,
}: ReportViewerProps) {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [showResearchGaps, setShowResearchGaps] = useState(false);

  const resolvedMetrics = useMemo(() => {
    return Object.entries(METRIC_META).map(([key, meta]) => {
      const keySnake = key.toLowerCase().replace(/ /g, "_");
      const scoreItem: ScoreData =
        report.scores?.[key] ||
        (key === "Market Saturation" ? report.scores?.["saturation"] : undefined) ||
        (key === "Risk Indicator" ? report.scores?.["risk"] : undefined) ||
        (key === "Market Pain" ? report.scores?.["market_pain"] : undefined) ||
        (key === "Opportunity" ? report.scores?.["opportunity"] : undefined) ||
        report.scores?.[keySnake] || {
          score: null,
          status: "INSUFFICIENT_EVIDENCE",
          explanation: "No data available.",
        };
      const value = normalizeScore(scoreItem);
      return { key, meta, scoreItem, value, isComputed: value !== null };
    });
  }, [report.scores]);

  // Separate substantive findings from "No relevant evidence..." gaps
  const { coreFindings, gapFindings } = useMemo(() => {
    const core: FindingData[] = [];
    const gaps: FindingData[] = [];
    for (const f of report.findings || []) {
      if (isPlaceholderFinding(f)) {
        gaps.push(f);
      } else {
        core.push(f);
      }
    }
    return { coreFindings: core, gapFindings: gaps };
  }, [report.findings]);

  const categories = useMemo(() => {
    const set = new Set<string>(["all"]);
    for (const f of coreFindings) {
      if (f.category) set.add(f.category.toLowerCase());
    }
    return Array.from(set);
  }, [coreFindings]);

  const filteredFindings = useMemo(
    () =>
      activeCategory === "all"
        ? coreFindings
        : coreFindings.filter(
            (f) => f.category.toLowerCase() === activeCategory.toLowerCase()
          ),
    [coreFindings, activeCategory]
  );

  const chartData = useMemo(
    () =>
      resolvedMetrics
        .filter((m) => m.value !== null)
        .map((m) => ({
          metric: m.meta.shortLabel,
          fullName: m.meta.label,
          score: m.value as number,
          fill: m.meta.hex,
        })),
    [resolvedMetrics]
  );

  const opportunityScore =
    resolvedMetrics.find((m) => m.key === "Opportunity")?.value ?? null;

  const categoryColor: Record<string, string> = {
    research:
      "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800",
    competition:
      "bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 border-purple-200 dark:border-purple-800",
    synthesis:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
    market:
      "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800",
    risk: "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300 border-rose-200 dark:border-rose-800",
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* 1. Executive Summary Hero */}
      <div className="bg-surface-white dark:bg-slate-900 border border-border-default dark:border-slate-800 rounded-2xl p-5 sm:p-7 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 pb-5 border-b border-border-default/60">
          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Analysis Verified &amp; Completed
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-text-strong tracking-tight">
              {report.title}
            </h2>
            <p className="text-text-secondary text-xs sm:text-sm leading-relaxed max-w-3xl">
              {report.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {opportunityScore !== null && (
              <div className="px-4 py-2 rounded-xl bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800/40 text-center">
                <div className="text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                  Opportunity
                </div>
                <div className="text-xl font-extrabold text-violet-700 dark:text-violet-300 leading-tight">
                  {opportunityScore}
                  <span className="text-xs font-semibold opacity-70">/100</span>
                </div>
              </div>
            )}

            {ideaId && (
              <a
                href={`/api/export/pdf?ideaId=${ideaId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 h-10 px-4 bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-semibold transition-all shadow-xs whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Export PDF
              </a>
            )}
            {onViewEvidence && (
              <button
                type="button"
                onClick={onViewEvidence}
                className="inline-flex items-center justify-center gap-2 h-10 px-4 bg-orange-50 hover:bg-orange-100 text-orange-700 dark:bg-orange-500/10 dark:text-orange-400 border border-orange-200 dark:border-orange-500/30 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap"
              >
                <Search className="w-3.5 h-3.5" />
                Explore Evidence
              </button>
            )}
          </div>
        </div>

        {/* Compact Metadata Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 text-xs sm:text-sm">
          <div className="min-w-0">
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">
              Domain / Industry
            </span>
            <p className="font-semibold text-text-strong mt-0.5 truncate">
              {report.domain || "Cross-Industry"}
            </p>
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">
              Target Audience
            </span>
            <p
              className="font-semibold text-text-strong mt-0.5 line-clamp-2"
              title={report.target_audience || undefined}
            >
              {report.target_audience || "General / Enterprise"}
            </p>
          </div>
          <div>
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">
              Validated On
            </span>
            <p className="font-semibold text-text-strong mt-0.5">
              {report.completed_at
                ? new Date(report.completed_at).toLocaleDateString()
                : "Today"}
            </p>
          </div>
          <div>
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">
              Key Findings
            </span>
            <p className="font-semibold text-text-strong mt-0.5">
              {coreFindings.length} verified
              {gapFindings.length > 0 ? ` · ${gapFindings.length} gaps` : ""}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Visual Score Profile (Radar + Bar Chart) */}
      {chartData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Radar Chart */}
          <div className="bg-surface-white dark:bg-slate-900 border border-border-default dark:border-slate-800 rounded-2xl p-5 shadow-xs">
            <div className="mb-3">
              <h3 className="text-sm font-bold text-text-strong">
                Multi-Vector Score Profile
              </h3>
              <p className="text-[11px] text-text-muted">
                Balanced comparison across all 6 backend validation metrics (0–100).
              </p>
            </div>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={chartData} outerRadius="72%">
                  <PolarGrid stroke="#E2E8F0" />
                  <PolarAngleAxis
                    dataKey="metric"
                    tick={{ fill: "#64748B", fontSize: 11, fontWeight: 600 }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    tick={{ fill: "#94A3B8", fontSize: 10 }}
                  />
                  <Radar
                    name="Score"
                    dataKey="score"
                    stroke="#EA580C"
                    fill="#EA580C"
                    fillOpacity={0.22}
                    strokeWidth={2}
                  />
                  <Tooltip
                    formatter={(val: any) => [`${val} / 100`, "Score"]}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #E2E8F0",
                      fontSize: "12px",
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Horizontal Bar Chart */}
          <div className="bg-surface-white dark:bg-slate-900 border border-border-default dark:border-slate-800 rounded-2xl p-5 shadow-xs">
            <div className="mb-3">
              <h3 className="text-sm font-bold text-text-strong">
                Score Breakdown Comparison
              </h3>
              <p className="text-[11px] text-text-muted">
                Relative strength of each calibrated metric.
              </p>
            </div>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tick={{ fill: "#94A3B8", fontSize: 10 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="metric"
                    width={82}
                    tick={{ fill: "#475569", fontSize: 11, fontWeight: 600 }}
                  />
                  <Tooltip
                    formatter={(val: any) => [`${val} / 100`, "Score"]}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #E2E8F0",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={18}>
                    {chartData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* 3. Validation Scores & Metrics Grid */}
      <div>
        <div className="mb-4">
          <h3 className="text-lg font-bold text-text-strong flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            Validation Scores &amp; Metrics
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Deterministic scoring computed by the DIME backend from retrieved evidence.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {resolvedMetrics.map(({ key, meta, scoreItem, value, isComputed }) => {
            const Icon = meta.icon;
            return (
              <div
                key={key}
                className="bg-surface-white dark:bg-slate-900 border border-border-default dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:shadow-sm transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`p-2 rounded-xl bg-gradient-to-br ${meta.color} text-white shadow-xs shrink-0`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-text-strong text-sm leading-tight truncate">
                          {meta.label}
                        </h4>
                        <span className="text-[11px] text-text-muted line-clamp-1">
                          {meta.desc}
                        </span>
                      </div>
                    </div>
                    {isComputed ? (
                      <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40 px-2 py-0.5 rounded-full shrink-0">
                        Computed
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/40 px-2 py-0.5 rounded-full shrink-0">
                        Pending
                      </span>
                    )}
                  </div>

                  <div className="my-3">
                    {isComputed ? (
                      <div>
                        <div className="flex items-baseline justify-between mb-1.5">
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-2xl font-extrabold text-text-strong">
                              {value}
                            </span>
                            <span className="text-text-muted text-xs font-medium">
                              / 100
                            </span>
                          </div>
                          {scoreItem.confidence_label && (
                            <span className="text-[10px] font-semibold text-text-muted">
                              {scoreItem.confidence_label} conf.
                            </span>
                          )}
                        </div>
                        <div className="w-full bg-canvas-bg dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div
                            className={`h-full bg-gradient-to-r ${meta.color} rounded-full transition-all duration-700`}
                            style={{ width: `${Math.min(100, Math.max(0, value!))}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="py-2 px-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 rounded-xl">
                        <div className="flex items-center gap-1.5 text-amber-800 dark:text-amber-300 font-semibold text-xs">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          Insufficient Evidence
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-border-default/60 text-[11px] text-text-secondary">
                  <p className="line-clamp-3 leading-relaxed" title={scoreItem.explanation}>
                    {scoreItem.explanation}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Competitive Landscape & MVP Focus (when available) */}
      {((report.competitors && report.competitors.length > 0) ||
        (report.mvp_focus && report.mvp_focus.length > 0)) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {report.competitors && report.competitors.length > 0 && (
            <div className="bg-surface-white dark:bg-slate-900 border border-border-default dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-text-strong flex items-center gap-2">
                <Building2 className="w-4 h-4 text-primary" />
                Top Identified Competitors
              </h3>
              <div className="space-y-2.5">
                {report.competitors.slice(0, 5).map((comp, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-canvas-bg/50 border border-border-default/60 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-text-strong truncate">
                          {comp.name}
                        </span>
                        {comp.url && (
                          <a
                            href={comp.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-text-muted hover:text-primary shrink-0"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <span className="text-[11px] text-text-muted">
                        {comp.classification}
                      </span>
                    </div>
                    {typeof comp.overlap === "number" && (
                      <span className="text-xs font-bold text-text-strong bg-surface-white px-2 py-0.5 rounded-lg border border-border-default shrink-0 whitespace-nowrap">
                        {comp.overlap}% overlap
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {report.mvp_focus && report.mvp_focus.length > 0 && (
            <div className="bg-surface-white dark:bg-slate-900 border border-border-default dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-text-strong flex items-center gap-2">
                <Rocket className="w-4 h-4 text-primary" />
                Recommended MVP Focus
              </h3>
              <div className="space-y-2.5">
                {report.mvp_focus.slice(0, 4).map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-canvas-bg/50 border border-border-default/60 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-text-strong">
                        {item.title}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-50 text-primary border border-orange-200 whitespace-nowrap shrink-0">
                        {item.priority} · {item.timeline}
                      </span>
                    </div>
                    <p className="text-[11px] text-text-secondary leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. Substantive Synthesized Findings (Noise filtered out!) */}
      <div className="bg-surface-white dark:bg-slate-900 border border-border-default dark:border-slate-800 rounded-2xl p-5 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-text-strong">
              Key Findings &amp; Intelligence
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Substantive insights cross-referenced with retrieved evidence.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                  activeCategory === cat
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs"
                    : "bg-canvas-bg text-text-secondary hover:text-text-strong border border-border-default/60"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredFindings.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-border-default rounded-xl">
            <Info className="w-7 h-7 text-text-muted mx-auto mb-2" />
            <p className="text-xs font-medium text-text-secondary">
              No substantive findings for this category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredFindings.map((finding, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-border-default/70 bg-canvas-bg/40 dark:bg-slate-800/30 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase border tracking-wider ${
                        categoryColor[finding.category.toLowerCase()] ||
                        "bg-slate-100 text-slate-700 border-slate-200"
                      }`}
                    >
                      {finding.category}
                    </span>
                    {finding.evidence_count > 0 && (
                      <span className="text-[11px] text-text-muted font-medium">
                        {finding.evidence_count} citations
                      </span>
                    )}
                  </div>
                  <h4 className="font-semibold text-text-strong text-sm mb-1">
                    {finding.title}
                  </h4>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    {finding.description}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-border-default/60 flex items-center justify-between text-[11px] text-text-muted">
                  <span>Confidence: {Math.round(finding.confidence * 100)}%</span>
                  {onViewEvidence && finding.evidence_count > 0 && (
                    <button
                      type="button"
                      onClick={onViewEvidence}
                      className="text-primary hover:underline inline-flex items-center gap-0.5 font-semibold cursor-pointer"
                    >
                      Inspect Evidence <ChevronRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Collapsible Research Gaps (keeps report clean!) */}
        {gapFindings.length > 0 && (
          <div className="pt-4 border-t border-border-default/60">
            <button
              type="button"
              onClick={() => setShowResearchGaps(!showResearchGaps)}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-canvas-bg/60 hover:bg-canvas-bg border border-border-default/60 text-xs font-semibold text-text-secondary cursor-pointer transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                {gapFindings.length} unanswered research{" "}
                {gapFindings.length === 1 ? "gap" : "gaps"} (insufficient external sources)
              </span>
              {showResearchGaps ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            {showResearchGaps && (
              <ul className="mt-3 space-y-2 pl-2">
                {gapFindings.map((gap, i) => (
                  <li
                    key={i}
                    className="text-xs text-text-muted leading-relaxed flex items-start gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                    <span>
                      <strong className="uppercase text-[10px] tracking-wider text-text-secondary mr-1.5">
                        {gap.category}:
                      </strong>
                      {gap.description}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
