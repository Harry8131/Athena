"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle, Pencil, Trash2, X } from "lucide-react";
import { compositeToPercentile } from "@/lib/ranks";
import { useState } from "react";
import { toast } from "sonner";

function getOrdinal(n: number): string {
  if (n === 1) return "1st";
  if (n === 2) return "2nd";
  if (n === 3) return "3rd";
  return `${n}th`;
}

export default function AdminUserDetail() {
  const { userId } = useParams<{ userId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [form, setForm] = useState({ display_name: "", target_score: "", current_composite: "", current_cp: "", current_cars: "", current_bb: "", current_ps: "" });

  const { data, isLoading } = useQuery({
    queryKey: ["admin-user", userId],
    queryFn: () => fetch(`/api/admin/users/${userId}`).then((r) => r.json()),
    staleTime: 30_000,
  });

  const editMutation = useMutation({
    mutationFn: (updates: Record<string, unknown>) =>
      fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      }).then((r) => r.json()),
    onSuccess: () => {
      toast.success("User updated");
      queryClient.invalidateQueries({ queryKey: ["admin-user", userId] });
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      setEditOpen(false);
    },
    onError: () => toast.error("Failed to update user"),
  });

  const deleteMutation = useMutation({
    mutationFn: () => fetch(`/api/admin/users/${userId}`, { method: "DELETE" }).then((r) => r.json()),
    onSuccess: () => {
      toast.success("User deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      router.push("/admin/users");
    },
    onError: () => toast.error("Failed to delete user"),
  });

  function openEdit(user: any) {
    setForm({
      display_name: user.display_name ?? "",
      target_score: user.target_score ?? "",
      current_composite: user.current_composite ?? "",
      current_cp: user.current_cp ?? "",
      current_cars: user.current_cars ?? "",
      current_bb: user.current_bb ?? "",
      current_ps: user.current_ps ?? "",
    });
    setEditOpen(true);
  }

  function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    const updates: Record<string, unknown> = { display_name: form.display_name };
    if (form.target_score !== "") updates.target_score = Number(form.target_score);
    if (form.current_composite !== "") updates.current_composite = Number(form.current_composite);
    if (form.current_cp !== "") updates.current_cp = Number(form.current_cp);
    if (form.current_cars !== "") updates.current_cars = Number(form.current_cars);
    if (form.current_bb !== "") updates.current_bb = Number(form.current_bb);
    if (form.current_ps !== "") updates.current_ps = Number(form.current_ps);
    editMutation.mutate(updates);
  }

  if (isLoading) {
    return (
      <div className="p-8 space-y-4">
        {[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-white/5 rounded-xl animate-pulse" />)}
      </div>
    );
  }

  const user = data?.user;
  const quests = data?.quests ?? [];
  const mcatAttempts = data?.mcatAttempts ?? [];
  if (!user) return <div className="p-8 text-white/40">User not found</div>;

  const percentile = user.current_composite ? compositeToPercentile(user.current_composite) : null;
  const completedQuests = quests.filter((q: any) => q.status === "completed");
  const avgAccuracy = data?.accuracy ?? 0;

  return (
    <div className="p-8">
      <button
        onClick={() => router.push("/admin/users")}
        className="flex items-center gap-2 text-white/40 hover:text-white text-sm mb-6 transition-colors"
      >
        <ArrowLeft size={14} /> Back to Users
      </button>

      {/* Header */}
      <div className="bg-[#0a0f14] border border-[#68b298]/10 rounded-xl p-6 mb-6 flex items-center gap-5 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
        <div className="w-16 h-16 rounded-full bg-[#68b298]/10 border border-[#68b298]/20 flex items-center justify-center text-xl font-bold text-white shadow-[0_0_12px_rgba(104,178,152,0.15)]">
          {(user.display_name?.trim().charAt(0) || user.email?.charAt(0) || "?").toUpperCase()}
        </div>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-white">{user.display_name ?? "No Name"}</h1>
          <p className="text-white/40 text-sm">{user.email}</p>
        </div>
        <div className="grid grid-cols-3 gap-8 text-center">
          <div>
            <p className="text-2xl font-bold text-white">{user.current_composite ?? "—"}</p>
            <p className="text-white/30 text-xs">Composite</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-[#68b298] drop-shadow-[0_0_6px_rgba(104,178,152,0.15)]">{percentile ? getOrdinal(percentile) : "—"}</p>
            <p className="text-white/30 text-xs">Percentile</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{user.best_streak ?? 0}</p>
            <p className="text-white/30 text-xs">Days Active</p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 ml-4">
          <button
            onClick={() => openEdit(user)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-white/60 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 hover:text-white transition-colors"
          >
            <Pencil size={12} /> Edit
          </button>
          <button
            onClick={() => setDeleteOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-red-400 bg-red-500/5 border border-red-500/20 rounded-lg hover:bg-red-500/15 transition-colors"
          >
            <Trash2 size={12} /> Delete
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Quests Completed", value: completedQuests.length },
          { label: "Overall Accuracy", value: `${avgAccuracy}%` },
          { label: "Joined", value: new Date(user.created_at).toLocaleDateString() },
        ].map((s) => (
          <div key={s.label} className="bg-[#0a0f14] border border-[#68b298]/10 rounded-xl p-4 text-center shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
            <p className="text-2xl font-bold text-white">{s.value}</p>
            <p className="text-white/30 text-xs mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Quest History */}
      <div className="bg-[#0a0f14] border border-[#68b298]/10 rounded-xl overflow-hidden shadow-[0_4px_24px_rgba(0,0,0,0.3)]">
        <div className="px-5 py-4 border-b border-[#68b298]/10">
          <h2 className="text-white font-semibold">Quest History (last 30)</h2>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#68b298]/10">
              {["Date", "Status", "Score", "Accuracy", "Time"].map((h) => (
                <th key={h} className="text-left px-4 py-2.5 text-xs text-white/30 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {quests.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-white/30 text-sm">No quests yet</td></tr>
            ) : quests.map((q: any) => {
              const acc = q.total_questions > 0 ? Math.round((q.correct_count / q.total_questions) * 100) : 0;
              const mins = q.time_elapsed_seconds ? Math.round(q.time_elapsed_seconds / 60) : null;
              return (
                <tr key={q.id} className="border-b border-[#68b298]/10 hover:bg-[#68b298]/5 transition-colors">
                  <td className="px-4 py-3 text-white text-sm">{q.quest_date}</td>
                  <td className="px-4 py-3">
                    {q.status === "completed"
                      ? <span className="flex items-center gap-1 text-green-400 text-xs"><CheckCircle size={12} /> Done</span>
                      : <span className="text-white/30 text-xs capitalize">{q.status}</span>}
                  </td>
                  <td className="px-4 py-3 text-white text-sm">{q.correct_count ?? 0}/{q.total_questions ?? 0}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={acc >= 70 ? "text-green-400" : acc >= 50 ? "text-amber-400" : "text-red-400"}>{acc}%</span>
                  </td>
                  <td className="px-4 py-3 text-white/40 text-sm">{mins != null ? `${mins}m` : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Full MCAT Attempts */}
      <div className="bg-[#0a0f14] border border-[#68b298]/10 rounded-xl overflow-hidden shadow-[0_4px_24px_rgba(0,0,0,0.3)] mt-4">
        <div className="px-5 py-4 border-b border-[#68b298]/10">
          <h2 className="text-white font-semibold">Full MCAT Attempts</h2>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#68b298]/10">
              {["Date", "Status", "Total", "C/P", "CARS", "B/B", "P/S", "Time"].map((h) => (
                <th key={h} className="text-left px-4 py-2.5 text-xs text-white/30 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {mcatAttempts.length === 0 ? (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-white/30 text-sm">No Full MCAT attempts yet</td></tr>
            ) : mcatAttempts.map((a: any) => {
              const mins = a.total_time_seconds ? Math.round(a.total_time_seconds / 60) : null;
              const date = a.completed_at ?? a.created_at;
              return (
                <tr key={a.id} className="border-b border-[#68b298]/10 hover:bg-[#68b298]/5 transition-colors">
                  <td className="px-4 py-3 text-white text-sm">{new Date(date).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs capitalize px-2 py-0.5 rounded-full ${
                      a.status === "completed" ? "text-green-400 bg-green-500/10" :
                      a.status === "in_progress" ? "text-amber-400 bg-amber-500/10" :
                      "text-white/30 bg-white/5"
                    }`}>{a.status}</span>
                  </td>
                  <td className="px-4 py-3 text-white font-semibold text-sm">{a.total_score ?? "—"}</td>
                  <td className="px-4 py-3 text-white/70 text-sm">{a.cp_score ?? "—"}</td>
                  <td className="px-4 py-3 text-white/70 text-sm">{a.cars_score ?? "—"}</td>
                  <td className="px-4 py-3 text-white/70 text-sm">{a.bb_score ?? "—"}</td>
                  <td className="px-4 py-3 text-white/70 text-sm">{a.ps_score ?? "—"}</td>
                  <td className="px-4 py-3 text-white/40 text-sm">{mins != null ? `${mins}m` : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ── Edit Modal ── */}
      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-[#0a0f14] border border-[#68b298]/15 rounded-2xl p-6 w-full max-w-md mx-4 shadow-[0_0_40px_rgba(0,0,0,0.5)]">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white font-semibold text-lg">Edit User</h2>
              <button onClick={() => setEditOpen(false)} className="text-white/30 hover:text-white transition-colors">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-wider mb-1.5">Display Name</label>
                <input
                  value={form.display_name}
                  onChange={(e) => setForm((f) => ({ ...f, display_name: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#060709] border border-[#68b298]/20 rounded-lg text-white text-sm outline-none focus:border-[#68b298]/50 focus:shadow-[0_0_10px_rgba(104,178,152,0.1)] transition-all"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-white/40 uppercase tracking-wider mb-1.5">Target Score</label>
                  <input
                    type="number" min={472} max={528}
                    value={form.target_score}
                    onChange={(e) => setForm((f) => ({ ...f, target_score: e.target.value }))}
                    placeholder="e.g. 515"
                    className="w-full px-3 py-2 bg-[#060709] border border-[#68b298]/20 rounded-lg text-white text-sm outline-none focus:border-[#68b298]/50 focus:shadow-[0_0_10px_rgba(104,178,152,0.1)] transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs text-white/40 uppercase tracking-wider mb-1.5">Composite</label>
                  <input
                    type="number" min={472} max={528}
                    value={form.current_composite}
                    onChange={(e) => setForm((f) => ({ ...f, current_composite: e.target.value }))}
                    placeholder="e.g. 505"
                    className="w-full px-3 py-2 bg-[#060709] border border-[#68b298]/20 rounded-lg text-white text-sm outline-none focus:border-[#68b298]/50 focus:shadow-[0_0_10px_rgba(104,178,152,0.1)] transition-all"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: "current_cp",   label: "C/P Score" },
                  { key: "current_cars", label: "CARS Score" },
                  { key: "current_bb",   label: "B/B Score" },
                  { key: "current_ps",   label: "P/S Score" },
                ].map(({ key, label }) => (
                  <div key={key}>
                    <label className="block text-xs text-white/40 uppercase tracking-wider mb-1.5">{label}</label>
                    <input
                      type="number" min={118} max={132}
                      value={form[key as keyof typeof form]}
                      onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                      placeholder="118–132"
                      className="w-full px-3 py-2 bg-[#060709] border border-[#68b298]/20 rounded-lg text-white text-sm outline-none focus:border-[#68b298]/50 focus:shadow-[0_0_10px_rgba(104,178,152,0.1)] transition-all"
                    />
                  </div>
                ))}
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="flex-1 px-4 py-2 text-sm text-white/50 bg-[#060709] border border-white/10 rounded-lg hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editMutation.isPending}
                  className="flex-1 px-4 py-2 text-sm text-black bg-[#68b298] rounded-lg hover:bg-[#52947d] hover:text-white transition-all font-semibold disabled:opacity-50 shadow-[0_0_10px_rgba(104,178,152,0.2)]"
                >
                  {editMutation.isPending ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirm Modal ── */}
      {deleteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-[#0a0f14] border border-[#68b298]/15 rounded-2xl p-6 w-full max-w-sm mx-4 shadow-[0_0_40px_rgba(0,0,0,0.5)]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white font-semibold text-lg">Delete User?</h2>
              <button onClick={() => setDeleteOpen(false)} className="text-white/30 hover:text-white transition-colors">
                <X size={18} />
              </button>
            </div>
            <p className="text-white/50 text-sm mb-6">
              This will permanently delete <span className="text-white font-medium">{user.display_name ?? user.email}</span> and all their data. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteOpen(false)}
                className="flex-1 px-4 py-2 text-sm text-white/50 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteMutation.mutate()}
                disabled={deleteMutation.isPending}
                className="flex-1 px-4 py-2 text-sm text-white bg-red-600 rounded-lg hover:bg-red-500 transition-colors font-semibold disabled:opacity-50"
              >
                {deleteMutation.isPending ? "Deleting..." : "Delete User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
