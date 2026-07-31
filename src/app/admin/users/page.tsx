"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Search, ChevronUp, ChevronDown, ExternalLink, Trash2, X } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

function sortIcon(field: string, current: string, order: string) {
  if (current !== field) return <span className="w-4" />;
  return order === "asc" ? <ChevronUp size={12} /> : <ChevronDown size={12} />;
}

function getOrdinal(n: number): string {
  if (n === 1) return "1st";
  if (n === 2) return "2nd";
  if (n === 3) return "3rd";
  return `${n}th`;
}

export default function AdminUsers() {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [order, setOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-users", search, sortBy, order, page],
    queryFn: () =>
      fetch(`/api/admin/users?search=${encodeURIComponent(search)}&sortBy=${sortBy}&order=${order}&page=${page}`)
        .then((r) => r.json()),
    staleTime: 10_000,
  });

  const deleteMutation = useMutation({
    mutationFn: async (userId: string) => {
      const r = await fetch(`/api/admin/users/${userId}`, { method: "DELETE" });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Failed to delete user");
      return d;
    },
    onSuccess: () => {
      toast.success("User deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      setDeleteTarget(null);
    },
    onError: () => toast.error("Failed to delete user"),
  });

  function toggleSort(field: string) {
    if (sortBy === field) setOrder((o) => (o === "asc" ? "desc" : "asc"));
    else { setSortBy(field); setOrder("desc"); }
    setPage(1);
  }

  const users = data?.users ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / 20);

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Users</h1>
          <p className="text-muted-foreground text-sm mt-1">{total} total users</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search by name or email..."
          className="w-full pl-9 pr-4 py-2.5 bg-white border border-[#E5E7EB] rounded-lg text-foreground text-sm placeholder:text-muted-foreground outline-none focus:border-[#2563EB]/50 focus:shadow-[0_0_0_3px_rgba(37,99,235,0.10)] transition-all"
        />
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden shadow-[0_2px_12px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead>
              <tr className="border-b border-[#E5E7EB]">
                {[
                  { label: "Name", field: "display_name" },
                  { label: "Email", field: "email" },
                  { label: "Percentile", field: null },
                  { label: "Score", field: "current_composite" },
                  { label: "Questions", field: null },
                  { label: "Days Active", field: "best_streak" },
                  { label: "Last Active", field: null },
                  { label: "Status", field: null },
                  { label: "", field: null },
                ].map(({ label, field }) => (
                  <th
                    key={label}
                    onClick={() => field && toggleSort(field)}
                    className={`text-left px-4 py-3 text-xs text-muted-foreground uppercase tracking-wider ${field ? "cursor-pointer hover:text-foreground select-none" : ""}`}
                  >
                    <span className="flex items-center gap-1">
                      {label}
                      {field && sortIcon(field, sortBy, order)}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(10)].map((_, i) => (
                  <tr key={i} className="border-b border-[#E5E7EB]">
                    {[...Array(9)].map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 bg-muted rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-muted-foreground text-sm">No users found</td>
                </tr>
              ) : (
                users.map((u: any) => {
                  return (
                    <tr key={u.id} className="border-b border-[#E5E7EB] hover:bg-[#2563EB]/5 transition-colors">
                      <td className="px-4 py-3 text-foreground text-sm font-medium">{u.displayName ?? "—"}</td>
                      <td className="px-4 py-3 text-muted-foreground text-sm">{u.email}</td>
                      <td className="px-4 py-3 text-foreground text-sm">{u.percentile ? getOrdinal(u.percentile) : "—"}</td>
                      <td className="px-4 py-3 text-foreground text-sm">{u.composite ?? "—"}</td>
                      <td className="px-4 py-3 text-[#10B981] text-sm font-medium">{(u.questionsAnswered ?? 0).toLocaleString()}</td>
                      <td className="px-4 py-3 text-foreground text-sm">{u.bestStreak ?? 0} days</td>
                      <td className="px-4 py-3 text-muted-foreground text-sm">{u.lastActive ?? "Never"}</td>
                      <td className="px-4 py-3">
                        {u.activeToday ? (
                          <span className="text-xs text-[#10B981] bg-[#10B981]/10 px-2 py-0.5 rounded-full">Active</span>
                        ) : (
                          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">Idle</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/admin/users/${u.id}`}
                            className="text-muted-foreground hover:text-[#2563EB] transition-colors"
                          >
                            <ExternalLink size={14} />
                          </Link>
                          <button
                            onClick={() => setDeleteTarget({ id: u.id, name: u.displayName ?? u.email })}
                            className="text-muted-foreground hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 w-full max-w-sm mx-4 shadow-[0_8px_32px_rgba(15,23,42,0.20)]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-foreground font-semibold text-lg">Delete User?</h2>
              <button onClick={() => setDeleteTarget(null)} className="text-muted-foreground hover:text-foreground transition-colors">
                <X size={18} />
              </button>
            </div>
            <p className="text-muted-foreground text-sm mb-6">
              This will permanently delete <span className="text-foreground font-medium">{deleteTarget.name}</span> and all their data. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 px-4 py-2 text-sm text-muted-foreground bg-muted border border-[#E5E7EB] rounded-lg hover:bg-muted/70 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteMutation.mutate(deleteTarget.id)}
                disabled={deleteMutation.isPending}
                className="flex-1 px-4 py-2 text-sm text-white bg-red-600 rounded-lg hover:bg-red-500 transition-colors font-semibold disabled:opacity-50"
              >
                {deleteMutation.isPending ? "Deleting..." : "Delete User"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-muted-foreground text-sm">Page {page} of {totalPages}</p>
          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1.5 text-sm bg-white border border-[#E5E7EB] text-muted-foreground rounded-lg disabled:opacity-30 hover:bg-muted transition-colors"
            >
              Previous
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 text-sm bg-white border border-[#E5E7EB] text-muted-foreground rounded-lg disabled:opacity-30 hover:bg-muted transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
