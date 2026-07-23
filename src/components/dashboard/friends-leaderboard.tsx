"use client";

import { useState } from "react";
import { UserPlus, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

type FriendScore = {
  id: string;
  displayName: string | null;
  avatarUrl: string | null;
  totalScore: number;
  weeklyDelta: number;
};

type PendingRequest = {
  requesterId: string;
  displayName: string | null;
  avatarUrl: string | null;
};

const AVATAR_COLORS = [
  "bg-red-400",
  "bg-pink-400",
  "bg-purple-400",
  "bg-blue-400",
  "bg-emerald-400",
  "bg-athena-blue",
];

export function FriendsLeaderboard({
  friends,
  pendingRequests,
}: {
  friends: FriendScore[];
  pendingRequests: PendingRequest[];
}) {
  const queryClient = useQueryClient();
  const [inviteEmail, setInviteEmail] = useState("");
  const [showInvite, setShowInvite] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [respondingTo, setRespondingTo] = useState<string | null>(null);

  async function handleInvite() {
    if (!inviteEmail.trim()) return;
    setInviting(true);
    try {
      const res = await fetch("/api/friends/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteEmail.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to send invite");
        return;
      }
      toast.success(data.message || "Sent!");
      setInviteEmail("");
      setShowInvite(false);
    } catch {
      toast.error("Failed to send invite");
    } finally {
      setInviting(false);
    }
  }

  async function handleAccept(requesterId: string) {
    setRespondingTo(requesterId);
    try {
      const res = await fetch("/api/friends/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requesterId }),
      });
      if (!res.ok) {
        toast.error("Failed to accept request");
        return;
      }
      toast.success("Friend request accepted!");
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    } catch {
      toast.error("Failed to accept request");
    } finally {
      setRespondingTo(null);
    }
  }

  async function handleDecline(requesterId: string) {
    setRespondingTo(requesterId);
    try {
      const res = await fetch("/api/friends/decline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requesterId }),
      });
      if (!res.ok) {
        toast.error("Failed to decline request");
        return;
      }
      toast.success("Request declined");
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    } catch {
      toast.error("Failed to decline request");
    } finally {
      setRespondingTo(null);
    }
  }

  const sorted = [...friends].sort((a, b) => b.totalScore - a.totalScore);

  return (
    <div className="border bg-card p-5">
      <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Friends&apos; Scores
      </h3>

      {/* Pending Requests */}
      {pendingRequests.length > 0 && (
        <div className="mb-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-athena-blue">
            Pending Requests
          </p>
          <div className="space-y-2">
            {pendingRequests.map((req) => (
              <div key={req.requesterId} className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {req.displayName || "Unknown"}
                  </p>
                </div>
                <button
                  onClick={() => handleAccept(req.requesterId)}
                  disabled={respondingTo === req.requesterId}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-500 hover:bg-emerald-500/30 transition-colors disabled:opacity-50"
                >
                  <Check size={14} />
                </button>
                <button
                  onClick={() => handleDecline(req.requesterId)}
                  disabled={respondingTo === req.requesterId}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors disabled:opacity-50"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Friends Leaderboard */}
      {sorted.length === 0 ? (
        <p className="mb-4 text-sm text-muted-foreground">
          No friends yet. Invite someone to compete!
        </p>
      ) : (
        <div className="mb-4 space-y-3">
          {sorted.map((friend, i) => (
            <div key={friend.id} className="flex items-center gap-3">
              <div
                className={`h-3 w-3 shrink-0 rounded-full ${AVATAR_COLORS[i % AVATAR_COLORS.length]}`}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {friend.displayName || "Unknown"}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <p className="text-sm font-bold tabular-nums">
                  {friend.totalScore > 0 ? friend.totalScore : "—"}
                </p>
                {friend.totalScore > 0 && (
                  <p className="text-[10px] text-muted-foreground">/528</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showInvite ? (
        <div className="flex gap-2">
          <input
            type="email"
            placeholder="friend@email.com"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleInvite()}
            className="flex-1 border bg-background px-3 py-1.5 text-sm outline-none focus:border-primary"
          />
          <Button
            size="sm"
            onClick={handleInvite}
            disabled={inviting}
            className="border-0 text-white"
            style={{ background: "linear-gradient(90deg, #1d4ed8, #3b82f6, #60a5fa)" }}
          >
            {inviting ? "..." : "Send"}
          </Button>
        </div>
      ) : (
        <Button
          size="sm"
          className="w-full gap-2 rounded-xl border-0 uppercase tracking-wider text-xs font-bold text-white bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400 hover:from-blue-600 hover:via-blue-400 hover:to-blue-300 shadow-[0_4px_12px_rgba(37,99,235,0.15)] hover:shadow-[0_4px_20px_rgba(37,99,235,0.25)]"
          onClick={() => setShowInvite(true)}
        >
          <UserPlus size={14} />
          Invite Friends
        </Button>
      )}
    </div>
  );
}
