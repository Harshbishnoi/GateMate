"use client";

import { useEffect, useState } from "react";
import type { Workspace } from "@/lib/study";
import { emptyWorkspace, workspaceSchema } from "@/lib/study";

const storageKey = "mission-iit-workspace-v1";

export function useWorkspace(account: string | null, cloudDatabase = false) {
  const [data, setData] = useState<Workspace | null>(null);
  const [version, setVersion] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const useRemoteSync = Boolean(account && cloudDatabase);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        if (useRemoteSync) {
          const response = await fetch("/api/workspace", { cache: "no-store" });
          if (!response.ok) throw new Error("Could not load your workspace. Reload to try again.");
          const saved = await response.json();
          if (!active) return;
          setVersion(saved.version);
          setData(saved.data === null ? emptyWorkspace(account?.slice(0, 120) ?? "Student") : workspaceSchema.parse(saved.data));
        } else {
          const saved = localStorage.getItem(storageKey);
          setData(saved ? workspaceSchema.parse(JSON.parse(saved)) : emptyWorkspace(account?.slice(0, 120) ?? "Student"));
        }
      } catch {
        if (!active) return;
        setError("Could not load your workspace. Reload to try again.");
        if (!useRemoteSync) setData(emptyWorkspace(account?.slice(0, 120) ?? "Student"));
      }
    }
    void load();
    return () => { active = false; };
  }, [account, useRemoteSync]);

  async function save(next: Workspace) {
    if (saving) return false;
    const result = workspaceSchema.safeParse(next);
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Check the information and try again.");
      return false;
    }
    setSaving(true);
    setError("");
    try {
      if (useRemoteSync) {
        const response = await fetch("/api/workspace", {
          method: "PUT", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ version, data: result.data }),
        });
        const saved = await response.json();
        if (!response.ok) throw new Error(saved.error ?? "Could not save your changes.");
        setVersion(saved.version);
      } else {
        localStorage.setItem(storageKey, JSON.stringify(result.data));
      }
      setData(result.data);
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save your changes.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  return { data, save, saving, error, clearError: () => setError("") };
}
