"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Search, Plus, Pencil, Trash2, X, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { CustomSelect } from "@/components/ui/custom-select";

type Question = {
  id: string;
  question_text: string;
  difficulty_level: number;
  correct_option: number;
  subtopic_id: string;
  options: string[];
  explanation: string;
  hint: string | null;
  subtopics?: { name: string; topics?: { name: string } };
};

const DIFFICULTY_LABELS: Record<number, string> = { 3: "Easy", 5: "Medium", 8: "Hard" };

function DifficultyBadge({ level }: { level: number }) {
  const colors: Record<number, string> = {
    3: "text-[#10B981] bg-[#10B981]/10",
    5: "text-amber-600 bg-amber-500/10",
    8: "text-red-500 bg-red-500/10",
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full ${colors[level] ?? "text-muted-foreground bg-muted"}`}>
      {DIFFICULTY_LABELS[level] ?? `Level ${level}`}
    </span>
  );
}

function QuestionModal({
  question, subtopics, onClose, onSave,
}: {
  question: Question | null;
  subtopics: any[];
  onClose: () => void;
  onSave: (data: any) => void;
}) {
  const [form, setForm] = useState({
    questionText: question?.question_text ?? "",
    options: question?.options ?? ["", "", "", ""],
    correctOption: question?.correct_option ?? 0,
    explanation: question?.explanation ?? "",
    hint: question?.hint ?? "",
    difficultyLevel: question?.difficulty_level ?? 5,
    subtopicId: question?.subtopic_id ?? "",
  });

  function set(key: string, val: any) { setForm((f) => ({ ...f, [key]: val })); }
  function setOption(i: number, val: string) {
    setForm((f) => { const opts = [...f.options]; opts[i] = val; return { ...f, options: opts }; });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.subtopicId) { toast.error("Select a subtopic"); return; }
    if (form.options.some((o) => !o.trim())) { toast.error("Fill all options"); return; }
    onSave(form);
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white border border-[#E5E7EB] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-[0_8px_32px_rgba(15,23,42,0.20)]">
        <div className="flex items-center justify-between p-6 border-b border-[#E5E7EB]">
          <h2 className="text-foreground font-semibold">{question ? "Edit Question" : "Add Question"}</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
          {/* Subtopic + Difficulty */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-muted-foreground text-xs uppercase tracking-wider block mb-1.5">Subtopic</label>
              <CustomSelect
                value={form.subtopicId}
                onChange={(val) => set("subtopicId", val)}
                options={[
                  { label: "Select subtopic...", value: "" },
                  ...subtopics.map((s: any) => ({
                    label: `${(s.topics as any)?.name} — ${s.name}`,
                    value: s.id,
                  }))
                ]}
                className="w-full bg-white border border-[#E5E7EB] rounded-lg px-3 py-2.5 text-foreground text-xs sm:text-sm outline-none focus:border-[#2563EB]/50 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.10)] transition-all"
              />
            </div>
            <div>
              <label className="text-muted-foreground text-xs uppercase tracking-wider block mb-1.5">Difficulty</label>
              <CustomSelect
                value={form.difficultyLevel}
                onChange={(val) => set("difficultyLevel", parseInt(val))}
                options={[
                  { label: "Easy (3)", value: 3 },
                  { label: "Medium (5)", value: 5 },
                  { label: "Hard (8)", value: 8 },
                ]}
                className="w-full bg-white border border-[#E5E7EB] rounded-lg px-3 py-2.5 text-foreground text-xs sm:text-sm outline-none focus:border-[#2563EB]/50 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.10)] transition-all"
              />
            </div>
          </div>

          {/* Question Text */}
          <div>
            <label className="text-muted-foreground text-xs uppercase tracking-wider block mb-1.5">Question Text</label>
            <textarea
              value={form.questionText}
              onChange={(e) => set("questionText", e.target.value)}
              rows={4}
              required
              className="w-full bg-white border border-[#E5E7EB] rounded-lg px-3 py-2.5 text-foreground text-xs sm:text-sm outline-none focus:border-[#2563EB]/50 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.10)] transition-all resize-none"
            />
          </div>

          {/* Options */}
          <div>
            <label className="text-muted-foreground text-xs uppercase tracking-wider block mb-1.5">Answer Options</label>
            <div className="space-y-2">
              {["A", "B", "C", "D"].map((letter, i) => (
                <div key={i} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => set("correctOption", i)}
                    className={`w-7 h-7 rounded-full text-xs font-bold shrink-0 transition-all ${
                      form.correctOption === i
                        ? "bg-[#10B981] text-white"
                        : "bg-muted text-muted-foreground hover:bg-muted/70"
                    }`}
                  >
                    {letter}
                  </button>
                  <input
                    value={form.options[i]}
                    onChange={(e) => setOption(i, e.target.value)}
                    placeholder={`Option ${letter}`}
                    className="flex-1 bg-white border border-[#E5E7EB] rounded-lg px-3 py-2 text-foreground text-xs sm:text-sm outline-none focus:border-[#2563EB]/50 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.10)] transition-all"
                  />
                </div>
              ))}
            </div>
            <p className="text-muted-foreground text-xs mt-1.5">Click a letter to mark it as correct answer</p>
          </div>

          {/* Explanation */}
          <div>
            <label className="text-muted-foreground text-xs uppercase tracking-wider block mb-1.5">Explanation</label>
            <textarea
              value={form.explanation}
              onChange={(e) => set("explanation", e.target.value)}
              rows={3}
              className="w-full bg-white border border-[#E5E7EB] rounded-lg px-3 py-2.5 text-foreground text-xs sm:text-sm outline-none focus:border-[#2563EB]/50 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.10)] transition-all resize-none"
            />
          </div>

          {/* Hint */}
          <div>
            <label className="text-muted-foreground text-xs uppercase tracking-wider block mb-1.5">Hint (optional)</label>
            <input
              value={form.hint}
              onChange={(e) => set("hint", e.target.value)}
              className="w-full bg-white border border-[#E5E7EB] rounded-lg px-3 py-2.5 text-foreground text-xs sm:text-sm outline-none focus:border-[#2563EB]/50 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.10)] transition-all"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-lg border border-[#E5E7EB] bg-muted text-muted-foreground text-sm hover:bg-muted/70 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-lg text-white font-semibold text-sm transition-all"
              style={{ background: "linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa)" }}
            >
              {question ? "Save Changes" : "Add Question"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteModal({ question, onClose, onConfirm, isPending }: {
  question: Question;
  onClose: () => void;
  onConfirm: () => void;
  isPending: boolean;
}) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white border border-[#E5E7EB] rounded-2xl w-full max-w-sm shadow-[0_8px_32px_rgba(15,23,42,0.20)]">
        <div className="flex items-center justify-between p-6 border-b border-[#E5E7EB]">
          <h2 className="text-foreground font-semibold">Delete Question?</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors"><X size={18} /></button>
        </div>
        <div className="p-6">
          <p className="text-muted-foreground text-sm mb-2">This will permanently delete the question:</p>
          <p className="text-foreground text-sm italic mb-6 line-clamp-3">"{question.question_text}"</p>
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

export default function AdminQuestions() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [subtopicId, setSubtopicId] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState<{ open: boolean; question: Question | null }>({ open: false, question: null });
  const [deleteModal, setDeleteModal] = useState<Question | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-questions", search, subtopicId, difficulty, page],
    queryFn: () =>
      fetch(`/api/admin/questions?search=${encodeURIComponent(search)}&subtopicId=${subtopicId}&difficulty=${difficulty}&page=${page}`)
        .then((r) => r.json()),
    staleTime: 10_000,
  });

  const { data: stData } = useQuery({
    queryKey: ["admin-subtopics"],
    queryFn: () => fetch("/api/admin/subtopics").then((r) => r.json()),
    staleTime: 300_000,
  });

  const saveMutation = useMutation({
    mutationFn: async (formData: any) => {
      const url = modal.question
        ? `/api/admin/questions/${modal.question.id}`
        : "/api/admin/questions";
      const method = modal.question ? "PATCH" : "POST";
      const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(formData) });
      if (!r.ok) throw new Error("Save failed");
      return r.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-questions"] });
      setModal({ open: false, question: null });
      toast.success(modal.question ? "Question updated" : "Question added");
    },
    onError: () => toast.error("Failed to save question"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const r = await fetch(`/api/admin/questions/${id}`, { method: "DELETE" });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Failed to delete question");
      return d;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-questions"] });
      toast.success("Question deleted");
      setDeleteModal(null);
    },
    onError: () => toast.error("Failed to delete question"),
  });

  const questions = data?.questions ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / 25);
  const subtopics = stData?.subtopics ?? [];

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Question Bank</h1>
          <p className="text-muted-foreground text-sm mt-1">{total.toLocaleString()} MCAT questions</p>
        </div>
        <button
          onClick={() => setModal({ open: true, question: null })}
          className="flex items-center gap-2 px-4 py-2 text-white font-semibold text-sm rounded-lg transition-all duration-300"
          style={{ background: "linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa)" }}
        >
          <Plus size={15} /> Add Question
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search question text..."
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-[#E5E7EB] rounded-lg text-foreground text-sm placeholder:text-muted-foreground outline-none focus:border-[#2563EB]/50 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.10)] transition-all"
          />
        </div>
        <CustomSelect
          value={subtopicId}
          onChange={(val) => { setSubtopicId(val); setPage(1); }}
          options={[
            { label: "All Subtopics", value: "" },
            ...subtopics.map((s: any) => ({
              label: `${(s.topics as any)?.name} — ${s.name}`,
              value: s.id,
            }))
          ]}
          className="bg-white border border-[#E5E7EB] rounded-lg px-3 py-2.5 text-muted-foreground text-sm outline-none focus:border-[#2563EB]/50 transition-all min-w-44"
        />
        <CustomSelect
          value={difficulty}
          onChange={(val) => { setDifficulty(val); setPage(1); }}
          options={[
            { label: "All Difficulties", value: "" },
            { label: "Easy", value: "3" },
            { label: "Medium", value: "5" },
            { label: "Hard", value: "8" },
          ]}
          className="bg-white border border-[#E5E7EB] rounded-lg px-3 py-2.5 text-muted-foreground text-sm outline-none focus:border-[#2563EB]/50 transition-all"
        />
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="border-b border-[#E5E7EB]">
                {["Question", "Topic", "Subtopic", "Difficulty", ""].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(10)].map((_, i) => (
                  <tr key={i} className="border-b border-[#E5E7EB]">
                    {[...Array(5)].map((_, j) => (
                      <td key={j} className="px-4 py-3"><div className="h-4 bg-muted rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : questions.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-12 text-center text-muted-foreground text-sm">No questions found</td></tr>
              ) : questions.map((q: any) => (
                <tr key={q.id} className="border-b border-[#E5E7EB] hover:bg-[#2563EB]/5 transition-colors">
                  <td className="px-4 py-3 max-w-sm">
                    <p className="text-foreground text-sm line-clamp-2">{q.question_text}</p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-sm">{(q.subtopics as any)?.topics?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground text-sm">{(q.subtopics as any)?.name ?? "—"}</td>
                  <td className="px-4 py-3"><DifficultyBadge level={q.difficulty_level} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setModal({ open: true, question: q })}
                        className="text-muted-foreground hover:text-[#2563EB] transition-colors"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => setDeleteModal(q)}
                        className="text-muted-foreground hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-muted-foreground text-sm">Page {page} of {totalPages} ({total.toLocaleString()} questions)</p>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1.5 text-sm bg-white border border-[#E5E7EB] text-muted-foreground rounded-lg disabled:opacity-30 hover:bg-muted transition-colors">
              Previous
            </button>
            <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 text-sm bg-white border border-[#E5E7EB] text-muted-foreground rounded-lg disabled:opacity-30 hover:bg-muted transition-colors">
              Next
            </button>
          </div>
        </div>
      )}

      {modal.open && (
        <QuestionModal
          question={modal.question}
          subtopics={subtopics}
          onClose={() => setModal({ open: false, question: null })}
          onSave={(d) => saveMutation.mutate(d)}
        />
      )}

      {deleteModal && (
        <DeleteModal
          question={deleteModal}
          onClose={() => setDeleteModal(null)}
          onConfirm={() => deleteMutation.mutate(deleteModal.id)}
          isPending={deleteMutation.isPending}
        />
      )}
    </div>
  );
}
