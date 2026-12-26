"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Plus, 
  Search, 
  Lightbulb, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  LayoutGrid,
  List,
  Loader2,
  Calendar,
  MoreVertical,
  Pencil,
  Trash2,
  Copy,
  ExternalLink,
  X,
  ArrowUpDown
} from "lucide-react";

interface IdeaItem {
  id: string;
  title: string;
  description: string;
  industry: string;
  targetAudience?: string;
  status: string;
  feasibilityScore?: number | null;
  marketDemand?: number | null;
  noveltyScore?: number | null;
  opportunityScore?: number | null;
  overallViability?: number | null;
  createdAt: string;
  updatedAt: string;
}

export default function MyIdeasPage() {
  const [ideas, setIdeas] = useState<IdeaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"newest" | "updated" | "score" | "title">("newest");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  // Workspace actions state
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [editingIdea, setEditingIdea] = useState<IdeaItem | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editIndustry, setEditIndustry] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [deletingIdea, setDeletingIdea] = useState<IdeaItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/ideas")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.ideas || [];
        setIdeas(list);
        window.dispatchEvent(new CustomEvent("dime:ideas-updated", { detail: { count: list.length } }));
      })
      .catch((e) => console.error("Error fetching ideas:", e))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const handleGlobalClick = () => setOpenMenuId(null);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenuId(null);
        if (!savingEdit) setEditingIdea(null);
        if (!isDeleting) setDeletingIdea(null);
      }
    };
    window.addEventListener("click", handleGlobalClick);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("click", handleGlobalClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [savingEdit, isDeleting]);

  const openEditModal = (idea: IdeaItem) => {
    setActionError(null);
    setEditingIdea(idea);
    setEditTitle(idea.title);
    setEditIndustry(idea.industry || "");
    setEditDescription(idea.description || "");
    setOpenMenuId(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingIdea) return;
    const trimmedTitle = editTitle.trim();
    if (!trimmedTitle) {
      setActionError("Workspace title cannot be empty.");
      return;
    }

    setSavingEdit(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/ideas/${editingIdea.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: trimmedTitle,
          industry: editIndustry.trim(),
          description: editDescription.trim(),
        }),
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || "Failed to update workspace");
      }
      const updated = await res.json();
      setIdeas((prev) =>
        prev.map((item) =>
          item.id === editingIdea.id
            ? {
                ...item,
                title: updated.title ?? trimmedTitle,
                industry: updated.industry ?? editIndustry.trim(),
                description: updated.description ?? editDescription.trim(),
                updatedAt: updated.updatedAt ?? new Date().toISOString(),
              }
            : item
        )
      );
      setEditingIdea(null);
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Failed to update workspace");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingIdea) return;
    setIsDeleting(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/ideas/${deletingIdea.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || "Failed to delete workspace");
      }
      setIdeas((prev) => {
        const next = prev.filter((item) => item.id !== deletingIdea.id);
        window.dispatchEvent(new CustomEvent("dime:ideas-updated", { detail: { count: next.length } }));
        return next;
      });
      setDeletingIdea(null);
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Failed to delete workspace");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDuplicate = async (idea: IdeaItem) => {
    setOpenMenuId(null);
    setDuplicatingId(idea.id);
    setActionError(null);
    try {
      const res = await fetch("/api/ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${idea.title} (Copy)`,
          description: idea.description,
          industry: idea.industry,
          targetAudience: idea.targetAudience || "",
        }),
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || "Failed to duplicate workspace");
      }
      const created = await res.json();
      setIdeas((prev) => {
        const next = [created, ...prev];
        window.dispatchEvent(new CustomEvent("dime:ideas-updated", { detail: { count: next.length } }));
        return next;
      });
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Failed to duplicate workspace");
    } finally {
      setDuplicatingId(null);
    }
  };

  const renderStatusBadge = (status: string) => {
    const s = (status || "").toUpperCase();
    if (s === "VALIDATED" || s === "COMPLETED") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/40">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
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
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-800/40 animate-pulse">
          <Clock className="w-3 h-3 text-blue-600" />
          Analyzing
        </span>
      );
    }
    if (s === "FAILED") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800/40">
          <AlertCircle className="w-3 h-3 text-rose-600" />
          Failed
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300">
        Draft
      </span>
    );
  };

  const filteredIdeas = ideas.filter((idea) => {
    const matchesSearch =
      idea.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      idea.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (idea.industry && idea.industry.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    const s = (idea.status || "").toUpperCase();
    if (statusFilter === "all") return true;
    if (statusFilter === "completed") return s === "VALIDATED" || s === "COMPLETED";
    if (statusFilter === "in_progress") {
      return [
        "ANALYZING",
        "RUNNING",
        "PLANNING",
        "RESEARCHING",
        "COMPETING",
        "RETRIEVING",
        "SYNTHESIZING",
        "SCORING",
        "PENDING",
      ].includes(s);
    }
    if (statusFilter === "draft") return s === "DRAFT";
    return true;
  }).sort((a, b) => {
    if (sortBy === "title") {
      return a.title.localeCompare(b.title);
    }
    if (sortBy === "score") {
      const scoreA = a.opportunityScore ?? a.overallViability ?? -1;
      const scoreB = b.opportunityScore ?? b.overallViability ?? -1;
      return scoreB - scoreA;
    }
    if (sortBy === "updated") {
      return new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime();
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text-strong tracking-tight">
            My Ideas
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Browse and manage your business concepts, tracked workspaces, and autonomous validation runs.
          </p>
        </div>

        <Link
          href="/ideas/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white text-xs sm:text-sm font-semibold hover:bg-brand-hover shadow-sm transition-colors self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Validate New Idea</span>
        </Link>
      </div>

      {/* 2. Search & Filter Bar */}
      <div className="p-4 rounded-2xl bg-surface-white border border-border-default shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search ideas by title, keyword, or industry..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-canvas-bg border border-border-default text-xs sm:text-sm text-text-strong placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 flex-wrap">
          {/* Status Tabs */}
          <div className="flex items-center p-1 rounded-xl bg-canvas-bg border border-border-default text-xs font-semibold overflow-x-auto max-w-full">
            <button
              onClick={() => setStatusFilter("all")}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                statusFilter === "all"
                  ? "bg-surface-white text-text-strong shadow-sm"
                  : "text-text-muted hover:text-text-strong"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setStatusFilter("completed")}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                statusFilter === "completed"
                  ? "bg-surface-white text-text-strong shadow-sm"
                  : "text-text-muted hover:text-text-strong"
              }`}
            >
              Completed
            </button>
            <button
              onClick={() => setStatusFilter("in_progress")}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                statusFilter === "in_progress"
                  ? "bg-surface-white text-text-strong shadow-sm"
                  : "text-text-muted hover:text-text-strong"
              }`}
            >
              In Progress
            </button>
            <button
              onClick={() => setStatusFilter("draft")}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                statusFilter === "draft"
                  ? "bg-surface-white text-text-strong shadow-sm"
                  : "text-text-muted hover:text-text-strong"
              }`}
            >
              Draft
            </button>
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-canvas-bg border border-border-default text-xs text-text-secondary">
            <ArrowUpDown className="w-3.5 h-3.5 text-text-muted" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "newest" | "updated" | "score" | "title")}
              aria-label="Sort workspaces"
              className="bg-transparent text-xs font-semibold text-text-strong focus:outline-none cursor-pointer"
            >
              <option value="newest">Newest</option>
              <option value="updated">Recently Updated</option>
              <option value="score">Highest Score</option>
              <option value="title">Title (A–Z)</option>
            </select>
          </div>

          {/* Grid vs Table View Mode */}
          <div className="flex items-center p-1 rounded-xl bg-canvas-bg border border-border-default">
            <button
              onClick={() => setViewMode("grid")}
              suppressHydrationWarning
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === "grid"
                  ? "bg-surface-white text-text-strong shadow-sm"
                  : "text-text-muted hover:text-text-strong"
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("table")}
              suppressHydrationWarning
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === "table"
                  ? "bg-surface-white text-text-strong shadow-sm"
                  : "text-text-muted hover:text-text-strong"
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Error banner */}
      {actionError && !editingIdea && !deletingIdea && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center justify-between">
          <span>{actionError}</span>
          <button onClick={() => setActionError(null)} className="p-1 hover:bg-rose-100 rounded">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 3. Ideas Grid or Table */}
      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center text-text-secondary gap-3">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <span className="text-sm font-medium">Loading your ideas portfolio...</span>
        </div>
      ) : filteredIdeas.length === 0 ? (
        <div className="p-12 rounded-2xl bg-surface-white border border-border-default text-center space-y-3">
          <Lightbulb className="w-10 h-10 text-text-muted mx-auto" />
          <h3 className="text-base font-bold text-text-strong">No ideas matching criteria</h3>
          <p className="text-xs text-text-secondary max-w-sm mx-auto">
            Try adjusting your search query or submit a new product concept for validation.
          </p>
          <div className="pt-2">
            <Link
              href="/ideas/new"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-brand-hover"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Validate New Idea</span>
            </Link>
          </div>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredIdeas.map((idea) => {
            return (
              <div
                key={idea.id}
                className="p-5 rounded-2xl bg-surface-white border border-border-default shadow-sm hover:border-slate-300 transition-all flex flex-col justify-between group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-canvas-bg border border-border-default text-text-muted truncate max-w-[140px]">
                      {idea.industry || "General"}
                    </span>

                    <div className="flex items-center gap-1.5 relative">
                      {renderStatusBadge(idea.status)}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId(openMenuId === idea.id ? null : idea.id);
                        }}
                        className="p-1 rounded-lg text-text-muted hover:text-text-strong hover:bg-canvas-bg transition-colors cursor-pointer"
                        title="Workspace options"
                        aria-label="Workspace options"
                      >
                        {duplicatingId === idea.id ? (
                          <Loader2 className="w-4 h-4 animate-spin text-primary" />
                        ) : (
                          <MoreVertical className="w-4 h-4" />
                        )}
                      </button>

                      {openMenuId === idea.id && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute right-0 top-8 z-30 w-44 rounded-xl bg-surface-white border border-border-default shadow-lg py-1.5 text-xs"
                        >
                          <Link
                            href={`/ideas/${idea.id}`}
                            className="flex items-center gap-2 px-3 py-2 text-text-strong hover:bg-canvas-bg transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5 text-text-muted" />
                            <span>Open Workspace</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => openEditModal(idea)}
                            className="w-full flex items-center gap-2 px-3 py-2 text-text-strong hover:bg-canvas-bg transition-colors text-left cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5 text-text-muted" />
                            <span>Rename / Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(idea)}
                            className="w-full flex items-center gap-2 px-3 py-2 text-text-strong hover:bg-canvas-bg transition-colors text-left cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5 text-text-muted" />
                            <span>Duplicate</span>
                          </button>
                          <div className="my-1 border-t border-border-default" />
                          <button
                            type="button"
                            onClick={() => {
                              setActionError(null);
                              setDeletingIdea(idea);
                              setOpenMenuId(null);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors text-left cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete Workspace</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-text-strong group-hover:text-primary transition-colors line-clamp-1">
                      {idea.title}
                    </h3>
                    <p className="text-xs text-text-secondary mt-1.5 line-clamp-2 leading-relaxed">
                      {idea.description}
                    </p>
                  </div>

                  {/* Grounded Score Indicators */}
                  {(idea.feasibilityScore || idea.marketDemand || idea.opportunityScore) && (
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border-default text-center">
                      <div className="p-1.5 rounded bg-canvas-bg">
                        <div className="text-[9px] text-text-muted uppercase font-semibold">Feas</div>
                        <div className="text-xs font-bold text-teal-600">{Math.round(idea.feasibilityScore || 0)}%</div>
                      </div>
                      <div className="p-1.5 rounded bg-canvas-bg">
                        <div className="text-[9px] text-text-muted uppercase font-semibold">Demand</div>
                        <div className="text-xs font-bold text-emerald-600">{Math.round(idea.marketDemand || 0)}%</div>
                      </div>
                      <div className="p-1.5 rounded bg-canvas-bg">
                        <div className="text-[9px] text-text-muted uppercase font-semibold">Opp</div>
                        <div className="text-xs font-bold text-primary">{Math.round(idea.opportunityScore || 0)}</div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-4 mt-4 border-t border-border-default flex items-center justify-between">
                  <div className="flex items-center gap-1 text-[11px] text-text-muted">
                    <Calendar className="w-3 h-3" />
                    <span>{new Date(idea.updatedAt || idea.createdAt).toLocaleDateString()}</span>
                  </div>

                  <Link
                    href={`/ideas/${idea.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary group-hover:text-brand-hover hover:underline"
                  >
                    <span>Open Workspace</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-surface-white rounded-2xl border border-border-default shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-canvas-bg/80 border-b border-border-default text-text-muted uppercase tracking-wider font-semibold">
                <th className="py-3 px-5">Idea Concept</th>
                <th className="py-3 px-5">Industry</th>
                <th className="py-3 px-5">Status</th>
                <th className="py-3 px-5">Feasibility</th>
                <th className="py-3 px-5">Demand</th>
                <th className="py-3 px-5">Updated</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {filteredIdeas.map((idea) => (
                <tr key={idea.id} className="hover:bg-canvas-bg/60 transition-colors">
                  <td className="py-4 px-5 max-w-xs">
                    <div className="font-bold text-text-strong truncate">{idea.title}</div>
                    <div className="text-[11px] text-text-secondary truncate mt-0.5">{idea.description}</div>
                  </td>
                  <td className="py-4 px-5 text-text-secondary">{idea.industry || "General"}</td>
                  <td className="py-4 px-5">
                    {renderStatusBadge(idea.status)}
                  </td>
                  <td className="py-4 px-5 font-semibold text-teal-600">
                    {idea.feasibilityScore ? `${Math.round(idea.feasibilityScore)}%` : "—"}
                  </td>
                  <td className="py-4 px-5 font-semibold text-emerald-600">
                    {idea.marketDemand ? `${Math.round(idea.marketDemand)}%` : "—"}
                  </td>
                  <td className="py-4 px-5 text-text-muted">
                    {new Date(idea.updatedAt || idea.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-4 px-5 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Link
                        href={`/ideas/${idea.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border-default hover:bg-canvas-bg text-text-strong font-semibold transition-colors"
                      >
                        <span>Workspace</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEditModal(idea)}
                        className="p-1.5 rounded-lg border border-border-default hover:bg-canvas-bg text-text-muted hover:text-text-strong transition-colors cursor-pointer"
                        title="Rename / Edit Workspace"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicate(idea)}
                        disabled={duplicatingId === idea.id}
                        className="p-1.5 rounded-lg border border-border-default hover:bg-canvas-bg text-text-muted hover:text-text-strong transition-colors cursor-pointer disabled:opacity-50"
                        title="Duplicate Workspace"
                      >
                        {duplicatingId === idea.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActionError(null);
                          setDeletingIdea(idea);
                        }}
                        className="p-1.5 rounded-lg border border-border-default hover:bg-rose-50 hover:border-rose-200 text-text-muted hover:text-rose-600 transition-colors cursor-pointer"
                        title="Delete Workspace"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Rename / Edit Workspace Modal */}
      {editingIdea && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
          onClick={() => !savingEdit && setEditingIdea(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-surface-white border border-border-default shadow-xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-text-strong">Rename & Edit Workspace</h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Update the workspace title, industry, or concept summary.
                </p>
              </div>
              <button
                type="button"
                disabled={savingEdit}
                onClick={() => setEditingIdea(null)}
                className="p-1.5 rounded-lg text-text-muted hover:bg-canvas-bg hover:text-text-strong cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {actionError && (
              <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {actionError}
              </div>
            )}

            <form onSubmit={handleSaveEdit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-text-strong mb-1">
                  Workspace Name
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                  maxLength={200}
                  className="w-full px-3 py-2 rounded-xl bg-canvas-bg border border-border-default text-xs sm:text-sm text-text-strong focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="Enter workspace name"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-strong mb-1">
                  Industry / Domain
                </label>
                <input
                  type="text"
                  value={editIndustry}
                  onChange={(e) => setEditIndustry(e.target.value)}
                  maxLength={120}
                  className="w-full px-3 py-2 rounded-xl bg-canvas-bg border border-border-default text-xs sm:text-sm text-text-strong focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="e.g., AI Security / Enterprise Software"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-strong mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-canvas-bg border border-border-default text-xs sm:text-sm text-text-strong focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                  placeholder="Brief summary of the product idea..."
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={savingEdit}
                  onClick={() => setEditingIdea(null)}
                  className="px-4 py-2 rounded-xl border border-border-default text-xs font-semibold text-text-secondary hover:bg-canvas-bg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-brand-hover disabled:opacity-60 cursor-pointer"
                >
                  {savingEdit && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingIdea && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
          onClick={() => !isDeleting && setDeletingIdea(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-surface-white border border-border-default shadow-xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-text-strong">Delete Workspace?</h2>
                <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                  Are you sure you want to permanently delete{" "}
                  <span className="font-semibold text-text-strong">&ldquo;{deletingIdea.title}&rdquo;</span>?
                  This will remove all associated notes, tasks, and analysis history. This action cannot be undone.
                </p>
              </div>
            </div>

            {actionError && (
              <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {actionError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeletingIdea(null)}
                className="px-4 py-2 rounded-xl border border-border-default text-xs font-semibold text-text-secondary hover:bg-canvas-bg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
              >
                {isDeleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Delete Workspace</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
