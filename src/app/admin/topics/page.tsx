"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, X, ChevronDown, ChevronRight, Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { CustomSelect } from "@/components/ui/custom-select";

type Subtopic = {
  id: string;
  name: string;
  slug: string;
  order_index: number | null;
  difficulty: string | null;
  estimated_minutes: number | null;
  description: string | null;
};

type Topic = {
  id: string;
  name: string;
  slug: string;
  subject: string;
  icon: string | null;
  order_index: number | null;
  color_scheme: string | null;
  overview: string | null;
  learning_objectives: unknown[];
  subtopics: Subtopic[];
};

const DIFFICULTIES = ["easy", "medium", "hard"];
const SUBJECTS = [
  { value: "bb", label: "B/B — Biological & Biochemical Foundations" },
  { value: "cp", label: "C/P — Chemical & Physical Foundations" },
  { value: "cars", label: "CARS — Critical Analysis & Reasoning" },
  { value: "ps", label: "P/S — Psychological, Social & Biological" },
];

function slugify(val: string) {
  return val.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

// ── Topic Modal ──────────────────────────────────────────────────────────────

function TopicModal({
  topic,
  onClose,
  onSave,
  isPending,
}: {
  topic: Topic | null;
  onClose: () => void;
  onSave: (data: Record<string, unknown>) => void;
  isPending: boolean;
}) {
  const [form, setForm] = useState({
    name: topic?.name ?? "",
    slug: topic?.slug ?? "",
    subject: topic?.subject ?? "bb",
    icon: topic?.icon ?? "",
    order_index: topic?.order_index?.toString() ?? "",
    color_scheme: topic?.color_scheme ?? "",
    subtopicNames: "",
  });

  function set(key: string, val: string) {
    setForm((f) => {
      const next = { ...f, [key]: val };
      if (key === "name" && !topic) next.slug = slugify(val);
      return next;
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) { toast.error("Name is required"); return; }
    if (!form.slug.trim()) { toast.error("Slug is required"); return; }
    if (!form.icon.trim()) { toast.error("Icon is required"); return; }
    if (!form.color_scheme.trim()) { toast.error("Color is required (e.g. green, blue, purple, amber)"); return; }
    if (form.order_index === "") { toast.error("Order index is required"); return; }
    const data: Record<string, unknown> = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      subject: form.subject,
      icon: form.icon.trim(),
      color_scheme: form.color_scheme.trim(),
      order_index: Number(form.order_index),
    };
    if (!topic && form.subtopicNames.trim()) {
      data.subtopicNames = form.subtopicNames.split("\n").map((s) => s.trim()).filter(Boolean);
    }
    onSave(data);
  }

  const inputCls = "w-full bg-white border border-[#E5E7EB] rounded-lg px-3 py-2.5 text-foreground text-xs sm:text-sm outline-none focus:border-[#2563EB]/50 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.10)] transition-all";
  const labelCls = "text-muted-foreground text-xs uppercase tracking-wider block mb-1.5";

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white border border-[#E5E7EB] rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-[0_8px_32px_rgba(15,23,42,0.20)]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB]">
          <div>
            <h2 className="text-foreground font-semibold">{topic ? "Edit Topic" : "Add Topic"}</h2>
            {!topic && <p className="text-muted-foreground text-xs mt-0.5">Fill details, then use Generate to create AI content</p>}
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
          {/* Name + Slug */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Name *</label>
              <input value={form.name} onChange={(e) => set("name", e.target.value)} required placeholder="e.g. Anatomy" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Slug *</label>
              <input value={form.slug} onChange={(e) => set("slug", e.target.value)} required placeholder="e.g. anatomy" className={inputCls + " font-mono"} />
            </div>
          </div>

          {/* Subject */}
          <div>
            <label className={labelCls}>MCAT Section</label>
            <CustomSelect
              value={form.subject}
              onChange={(val) => set("subject", val)}
              options={SUBJECTS.map((s) => ({ label: s.label, value: s.value }))}
              className={inputCls}
            />
          </div>

          {/* Icon + Color + Order */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Icon *</label>
              <input value={form.icon} onChange={(e) => set("icon", e.target.value)} placeholder="🧬" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Color *</label>
              <input value={form.color_scheme} onChange={(e) => set("color_scheme", e.target.value)} placeholder="green" className={inputCls} />
              <p className="text-muted-foreground text-xs mt-1">green / blue / purple / amber</p>
            </div>
            <div>
              <label className={labelCls}>Order *</label>
              <input type="number" value={form.order_index} onChange={(e) => set("order_index", e.target.value)} placeholder="12" className={inputCls} />
            </div>
          </div>


          {/* Subtopic names — only for new topics */}
          {!topic && (
            <div>
              <label className={labelCls}>
                Subtopic Names
                <span className="ml-1.5 normal-case text-[#10B981]/70">one per line</span>
              </label>
              <textarea
                value={form.subtopicNames}
                onChange={(e) => set("subtopicNames", e.target.value)}
                rows={5}
                placeholder={"Acid-base equilibria\nElectrochemistry\nThermodynamics\nGas laws"}
                className={inputCls + " resize-none placeholder:text-muted-foreground"}
              />
              <p className="text-muted-foreground text-xs mt-1">After saving, click ⚡ Generate on the topic row to generate all content via AI</p>
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-lg border border-[#E5E7EB] bg-muted text-muted-foreground text-sm hover:bg-muted/70 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={isPending}
              className="flex-1 py-2.5 rounded-lg text-white font-semibold text-sm transition-colors disabled:opacity-50"
              style={{ background: "linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa)" }}>
              {isPending ? "Saving..." : topic ? "Save Changes" : "Add Topic"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Subtopic Modal ───────────────────────────────────────────────────────────

function SubtopicModal({
  subtopic,
  topicId,
  onClose,
  onSave,
  isPending,
}: {
  subtopic: Subtopic | null;
  topicId: string;
  onClose: () => void;
  onSave: (data: Record<string, unknown>) => void;
  isPending: boolean;
}) {
  const [form, setForm] = useState({
    name: subtopic?.name ?? "",
    slug: subtopic?.slug ?? "",
    order_index: subtopic?.order_index?.toString() ?? "",
    difficulty: subtopic?.difficulty ?? "medium",
  });

  function set(key: string, val: string) {
    setForm((f) => {
      const next = { ...f, [key]: val };
      if (key === "name" && !subtopic) next.slug = slugify(val);
      return next;
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.slug.trim()) { toast.error("Name and slug are required"); return; }
    const data: Record<string, unknown> = {
      name: form.name.trim(),
      slug: form.slug.trim(),
    };
    if (subtopic) data.difficulty = form.difficulty; // only send on edit — AI sets it on generate
    if (form.order_index !== "") data.order_index = Number(form.order_index);
    onSave(data);
  }

  const scInputCls = "w-full bg-white border border-[#E5E7EB] rounded-lg px-3 py-2.5 text-foreground text-xs sm:text-sm outline-none focus:border-[#2563EB]/50 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.10)] transition-all";
  const scLabelCls = "text-muted-foreground text-xs uppercase tracking-wider block mb-1.5";

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white border border-[#E5E7EB] rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-[0_8px_32px_rgba(15,23,42,0.20)]">
        <div className="flex items-center justify-between p-6 border-b border-[#E5E7EB]">
          <h2 className="text-foreground font-semibold">{subtopic ? "Edit Subtopic" : "Add Subtopic"}</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={scLabelCls}>Name *</label>
              <input
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                required
                className={scInputCls}
              />
            </div>
            <div>
              <label className={scLabelCls}>Slug *</label>
              <input
                value={form.slug}
                onChange={(e) => set("slug", e.target.value)}
                required
                className={scInputCls}
              />
            </div>
          </div>
          <div className={`grid gap-3 ${subtopic ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}>
            {subtopic && (
              <div>
                <label className={scLabelCls}>Difficulty</label>
                <CustomSelect
                  value={form.difficulty}
                  onChange={(val) => set("difficulty", val)}
                  options={DIFFICULTIES.map((d) => ({ label: d, value: d }))}
                  className={scInputCls}
                />
              </div>
            )}
            <div>
              <label className={scLabelCls}>Order Index</label>
              <input
                type="number"
                value={form.order_index}
                onChange={(e) => set("order_index", e.target.value)}
                placeholder="e.g. 1"
                className={scInputCls}
              />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-lg border border-[#E5E7EB] bg-muted text-muted-foreground text-sm hover:bg-muted/70 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={isPending}
              className="flex-1 py-2.5 rounded-lg text-white font-semibold text-sm transition-colors disabled:opacity-50"
              style={{ background: "linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa)" }}>
              {isPending ? "Saving..." : subtopic ? "Save Changes" : "Add Subtopic"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Delete Confirm Modal ─────────────────────────────────────────────────────

function DeleteModal({
  label,
  onClose,
  onConfirm,
  isPending,
}: {
  label: string;
  onClose: () => void;
  onConfirm: () => void;
  isPending: boolean;
}) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white border border-[#E5E7EB] rounded-2xl w-full max-w-sm shadow-[0_8px_32px_rgba(15,23,42,0.20)]">
        <div className="flex items-center justify-between p-6 border-b border-[#E5E7EB]">
          <h2 className="text-foreground font-semibold">Delete?</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors"><X size={18} /></button>
        </div>
        <div className="p-6">
          <p className="text-muted-foreground text-sm mb-6">
            Permanently delete <span className="text-foreground font-medium">"{label}"</span>? This cannot be undone.
          </p>
          <div className="flex gap-3">
            <button onClick={onClose}
              className="flex-1 py-2.5 rounded-lg border border-[#E5E7EB] bg-muted text-muted-foreground text-sm hover:bg-muted/70 transition-colors">
              Cancel
            </button>
            <button onClick={onConfirm} disabled={isPending}
              className="flex-1 py-2.5 rounded-lg bg-red-600 text-white font-semibold text-sm hover:bg-red-500 transition-colors disabled:opacity-50">
              {isPending ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Subtopic Row ─────────────────────────────────────────────────────────────

function DifficultyBadge({ level }: { level: string | null }) {
  if (!level) return <span className="text-muted-foreground text-xs">—</span>;
  const colors: Record<string, string> = {
    easy: "text-[#10B981] bg-[#10B981]/10",
    medium: "text-amber-600 bg-amber-500/10",
    hard: "text-red-500 bg-red-500/10",
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${colors[level] ?? "text-muted-foreground bg-muted"}`}>
      {level}
    </span>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────

export default function AdminTopics() {
  const qc = useQueryClient();
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  type ModalState =
    | { type: "addTopic" }
    | { type: "editTopic"; topic: Topic }
    | { type: "deleteTopic"; topic: Topic }
    | { type: "addSubtopic"; topicId: string }
    | { type: "editSubtopic"; subtopic: Subtopic; topicId: string }
    | { type: "deleteSubtopic"; subtopic: Subtopic; topicId: string }
    | null;

  const [modal, setModal] = useState<ModalState>(null);
  const [generatingTopicId, setGeneratingTopicId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-topics"],
    queryFn: () => fetch("/api/admin/topics").then((r) => r.json()),
    staleTime: 30_000,
    refetchInterval: generatingTopicId ? 15_000 : false,
  });

  const { data: statusData } = useQuery({
    queryKey: ["topic-status", generatingTopicId],
    queryFn: () =>
      fetch(`/api/admin/topics/${generatingTopicId}/status`).then((r) => r.json()),
    enabled: !!generatingTopicId,
    refetchInterval: generatingTopicId ? 10_000 : false,
  });

  useEffect(() => {
    if (!statusData || !generatingTopicId) return;
    if (statusData.complete) {
      toast.success("Content generated successfully!");
      setGeneratingTopicId(null);
      qc.invalidateQueries({ queryKey: ["admin-topics"] });
    }
  }, [statusData, generatingTopicId]);

  const addTopicMutation = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      fetch("/api/admin/topics", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
        .then((r) => r.json()),
    onSuccess: (res) => {
      if (res.error) { toast.error(res.error); return; }
      toast.success("Topic added");
      qc.invalidateQueries({ queryKey: ["admin-topics"] });
      setModal(null);
    },
    onError: () => toast.error("Failed to add topic"),
  });

  const editTopicMutation = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Record<string, unknown> }) =>
      fetch(`/api/admin/topics/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
        .then((r) => r.json()),
    onSuccess: (res) => {
      if (res.error) { toast.error(res.error); return; }
      toast.success("Topic updated");
      qc.invalidateQueries({ queryKey: ["admin-topics"] });
      setModal(null);
    },
    onError: () => toast.error("Failed to update topic"),
  });

  const deleteTopicMutation = useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/admin/topics/${id}`, { method: "DELETE" }).then((r) => r.json()),
    onSuccess: (res) => {
      if (res.error) { toast.error(res.error); return; }
      toast.success("Topic deleted");
      qc.invalidateQueries({ queryKey: ["admin-topics"] });
      setModal(null);
    },
    onError: () => toast.error("Failed to delete topic"),
  });

  const addSubtopicMutation = useMutation({
    mutationFn: ({ topicId, body }: { topicId: string; body: Record<string, unknown> }) =>
      fetch(`/api/admin/topics/${topicId}/subtopics`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
        .then((r) => r.json()),
    onSuccess: (res) => {
      if (res.error) { toast.error(res.error); return; }
      toast.success("Subtopic added");
      qc.invalidateQueries({ queryKey: ["admin-topics"] });
      setModal(null);
    },
    onError: () => toast.error("Failed to add subtopic"),
  });

  const editSubtopicMutation = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Record<string, unknown> }) =>
      fetch(`/api/admin/subtopics/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
        .then((r) => r.json()),
    onSuccess: (res) => {
      if (res.error) { toast.error(res.error); return; }
      toast.success("Subtopic updated");
      qc.invalidateQueries({ queryKey: ["admin-topics"] });
      setModal(null);
    },
    onError: () => toast.error("Failed to update subtopic"),
  });

  const deleteSubtopicMutation = useMutation({
    mutationFn: (id: string) =>
      fetch(`/api/admin/subtopics/${id}`, { method: "DELETE" }).then((r) => r.json()),
    onSuccess: (res) => {
      if (res.error) { toast.error(res.error); return; }
      toast.success("Subtopic deleted");
      qc.invalidateQueries({ queryKey: ["admin-topics"] });
      setModal(null);
    },
    onError: () => toast.error("Failed to delete subtopic"),
  });

  const generateMutation = useMutation({
    mutationFn: (topicId: string) =>
      fetch(`/api/admin/topics/${topicId}/generate`, { method: "POST" }).then(async (r) => {
        const json = await r.json();
        if (!r.ok) throw new Error(json.error || "Generation failed");
        return json;
      }),
    onMutate: (topicId) => setGeneratingTopicId(topicId),
    onSuccess: () => {
      toast.success("Content generated successfully!");
      setGeneratingTopicId(null);
      qc.invalidateQueries({ queryKey: ["admin-topics"] });
    },
    onError: async (err: Error, topicId) => {
      // The generate request can time out (maxDuration=300s) while the AI
      // agent keeps working in the background — check status once before
      // reporting failure, so a background success isn't misreported as one.
      try {
        const statusRes = await fetch(`/api/admin/topics/${topicId}/status`).then((r) => r.json());
        if (statusRes?.complete) {
          toast.success("Content generated successfully!");
          setGeneratingTopicId(null);
          qc.invalidateQueries({ queryKey: ["admin-topics"] });
          return;
        }
      } catch {
        // fall through to normal error handling below
      }
      toast.error(err.message || "Failed to generate content");
      setGeneratingTopicId(null);
    },
  });

  function toggleExpand(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  const topics: Topic[] = data?.topics ?? [];
  const total = topics.length;
  const totalSubtopics = topics.reduce((acc, t) => acc + (t.subtopics?.length ?? 0), 0);

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Topic Management</h1>
          <p className="text-muted-foreground text-sm mt-1">{total} topics · {totalSubtopics} subtopics</p>
        </div>
        <button
          onClick={() => setModal({ type: "addTopic" })}
          className="flex items-center gap-2 px-4 py-2 text-white font-semibold text-sm rounded-lg transition-all duration-300"
          style={{ background: "linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa)" }}
        >
          <Plus size={15} /> Add Topic
        </button>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="border-b border-[#E5E7EB]">
                {["", "Topic", "Subject", "Slug", "Order", "Subtopics", ""].map((h, i) => (
                  <th key={i} className="text-left px-4 py-3 text-xs text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i} className="border-b border-[#E5E7EB]">
                    {[...Array(7)].map((_, j) => (
                      <td key={j} className="px-4 py-3"><div className="h-4 bg-muted rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : topics.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-12 text-center text-muted-foreground text-sm">No topics found</td></tr>
              ) : topics.map((t) => {
                const isExpanded = expanded.has(t.id);
                const subs = t.subtopics ?? [];
                return [
                  // Topic row
                  <tr key={t.id} className="border-b border-[#E5E7EB] hover:bg-[#2563EB]/5 transition-colors">
                    <td className="px-3 py-3 w-8">
                      <button
                        onClick={() => toggleExpand(t.id)}
                        className="text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-foreground text-sm font-medium">
                        {t.icon && <span className="mr-1.5">{t.icon}</span>}
                        {t.name}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full capitalize">{t.subject}</span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs font-mono">{t.slug}</td>
                    <td className="px-4 py-3 text-muted-foreground text-sm">{t.order_index ?? "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground text-sm">{subs.length}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {(t.learning_objectives.length === 0 || subs.some(s => !s.description) || generatingTopicId === t.id) && (
                          <button
                            onClick={() => generateMutation.mutate(t.id)}
                            disabled={generatingTopicId === t.id}
                            title="Generate AI content for this topic"
                            className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-[#10B981]/10 text-[#10B981] hover:bg-[#10B981]/20 transition-colors disabled:opacity-50"
                          >
                            {generatingTopicId === t.id
                              ? <>
                                  <Loader2 size={11} className="animate-spin" /> Generating...
                                  {statusData?.subtopics && (
                                    <span className="ml-1 text-muted-foreground">
                                      ({statusData.subtopics.filter((s: { problems: number; expected: number }) => s.problems >= s.expected).length}/{statusData.subtopics.length})
                                    </span>
                                  )}
                                </>
                              : <><Sparkles size={11} /> Generate</>
                            }
                          </button>
                        )}
                        <button onClick={() => setModal({ type: "editTopic", topic: t })}
                          className="text-muted-foreground hover:text-[#2563EB] transition-colors">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => setModal({ type: "deleteTopic", topic: t })}
                          className="text-muted-foreground hover:text-red-500 transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>,

                  // Expanded subtopics
                  isExpanded && (
                    <tr key={`${t.id}-sub`} className="border-b border-[#E5E7EB] bg-muted/30">
                      <td colSpan={7} className="px-6 pb-3 pt-0">
                        <div className="ml-4 border-l border-[#E5E7EB] pl-4">
                          <div className="flex items-center justify-between py-2">
                            <p className="text-muted-foreground text-xs uppercase tracking-wider">Subtopics</p>
                            <button
                              onClick={() => setModal({ type: "addSubtopic", topicId: t.id })}
                              className="flex items-center gap-1 text-xs text-[#2563EB] hover:text-[#1d4ed8] transition-colors"
                            >
                              <Plus size={12} /> Add Subtopic
                            </button>
                          </div>
                          {subs.length === 0 ? (
                            <p className="text-muted-foreground text-xs py-2">No subtopics yet</p>
                          ) : (
                            <div className="overflow-x-auto">
                              <table className="w-full min-w-[500px]">
                                <thead>
                                  <tr>
                                    {["Name", "Slug", "Difficulty", "Minutes", "Order", ""].map((h, i) => (
                                      <th key={i} className="text-left py-1.5 text-xs text-muted-foreground uppercase tracking-wider pr-4">{h}</th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {subs.map((s) => (
                                    <tr key={s.id} className="hover:bg-[#2563EB]/5 transition-colors">
                                      <td className="py-2 pr-4 text-foreground text-sm">{s.name}</td>
                                      <td className="py-2 pr-4 text-muted-foreground text-xs font-mono">{s.slug}</td>
                                      <td className="py-2 pr-4"><DifficultyBadge level={s.difficulty} /></td>
                                      <td className="py-2 pr-4 text-muted-foreground text-sm">{s.estimated_minutes ?? "—"}</td>
                                      <td className="py-2 pr-4 text-muted-foreground text-sm">{s.order_index ?? "—"}</td>
                                      <td className="py-2">
                                        <div className="flex items-center gap-2">
                                          <button onClick={() => setModal({ type: "editSubtopic", subtopic: s, topicId: t.id })}
                                            className="text-muted-foreground hover:text-[#2563EB] transition-colors">
                                            <Pencil size={12} />
                                          </button>
                                          <button onClick={() => setModal({ type: "deleteSubtopic", subtopic: s, topicId: t.id })}
                                            className="text-muted-foreground hover:text-red-500 transition-colors">
                                            <Trash2 size={12} />
                                          </button>
                                        </div>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ),
                ];
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {modal?.type === "addTopic" && (
        <TopicModal
          topic={null}
          onClose={() => setModal(null)}
          onSave={(d) => addTopicMutation.mutate(d)}
          isPending={addTopicMutation.isPending}
        />
      )}
      {modal?.type === "editTopic" && (
        <TopicModal
          topic={modal.topic}
          onClose={() => setModal(null)}
          onSave={(d) => editTopicMutation.mutate({ id: modal.topic.id, body: d })}
          isPending={editTopicMutation.isPending}
        />
      )}
      {modal?.type === "deleteTopic" && (
        <DeleteModal
          label={modal.topic.name}
          onClose={() => setModal(null)}
          onConfirm={() => deleteTopicMutation.mutate(modal.topic.id)}
          isPending={deleteTopicMutation.isPending}
        />
      )}
      {modal?.type === "addSubtopic" && (
        <SubtopicModal
          subtopic={null}
          topicId={modal.topicId}
          onClose={() => setModal(null)}
          onSave={(d) => addSubtopicMutation.mutate({ topicId: modal.topicId, body: d })}
          isPending={addSubtopicMutation.isPending}
        />
      )}
      {modal?.type === "editSubtopic" && (
        <SubtopicModal
          subtopic={modal.subtopic}
          topicId={modal.topicId}
          onClose={() => setModal(null)}
          onSave={(d) => editSubtopicMutation.mutate({ id: modal.subtopic.id, body: d })}
          isPending={editSubtopicMutation.isPending}
        />
      )}
      {modal?.type === "deleteSubtopic" && (
        <DeleteModal
          label={modal.subtopic.name}
          onClose={() => setModal(null)}
          onConfirm={() => deleteSubtopicMutation.mutate(modal.subtopic.id)}
          isPending={deleteSubtopicMutation.isPending}
        />
      )}
    </div>
  );
}