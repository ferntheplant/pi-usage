import type { ExtensionContext } from "@mariozechner/pi-coding-agent";
import { resolveOAuthAccessToken } from "../auth/pi-auth";
import type { DashboardSection, ProviderAdapter, ProviderUsageResult } from "./types";

interface CursorPeriodUsage {
  billingCycleStart?: string;
  billingCycleEnd?: string;
  enabled?: boolean;
  planUsage?: {
    totalPercentUsed?: number;
    remaining?: number;
    limit?: number;
  };
}

interface CursorPlanInfo {
  planInfo?: {
    planName?: string;
    billingCycleEnd?: string;
  };
}

const CURSOR_DASHBOARD_BASE = "https://api2.cursor.sh/aiserver.v1.DashboardService";

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "now";
  const d = Math.floor(seconds / 86_400);
  const h = Math.floor((seconds % 86_400) / 3_600);
  const m = Math.floor((seconds % 3_600) / 60);
  if (d > 0 && h > 0) return `${d}d ${h}h`;
  if (d > 0) return `${d}d`;
  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  if (m > 0) return `${m}m`;
  return "<1m";
}

function renderTinyBar(percent: number, width = 8): string {
  const bounded = Math.max(0, Math.min(100, percent));
  const filled = Math.round((bounded / 100) * width);
  return "█".repeat(filled) + "░".repeat(width - filled);
}

async function cursorPost<T>(ctx: ExtensionContext, rpc: string, token: string): Promise<T> {
  const response = await fetch(`${CURSOR_DASHBOARD_BASE}/${rpc}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "Connect-Protocol-Version": "1",
    },
    body: "{}",
    signal: ctx.signal,
  });

  if (response.status === 401 || response.status === 403) {
    throw new Error("Cursor auth is expired or unauthorized. Re-authenticate via the pi-cursor-provider.");
  }

  if (!response.ok) {
    throw new Error(`Cursor usage fetch failed (HTTP ${response.status}).`);
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new Error("Cursor usage response was not valid JSON.");
  }
}

export const cursorProvider: ProviderAdapter = {
  id: "cursor",
  label: "Cursor",

  detectActive(modelProvider: string | undefined): boolean {
    return modelProvider === "cursor";
  },

  async isConfigured(_ctx: ExtensionContext): Promise<boolean> {
    const token = await resolveOAuthAccessToken("cursor");
    return Boolean(token.accessToken);
  },

  async fetchUsage(ctx: ExtensionContext): Promise<ProviderUsageResult> {
    const token = await resolveOAuthAccessToken("cursor");
    if (!token.accessToken) {
      throw new Error("Cursor is not authenticated in Pi. Authenticate via the pi-cursor-provider.");
    }

    const [usage, plan] = await Promise.all([
      cursorPost<CursorPeriodUsage>(ctx, "GetCurrentPeriodUsage", token.accessToken),
      cursorPost<CursorPlanInfo>(ctx, "GetPlanInfo", token.accessToken),
    ]);

    if (usage.enabled === false) {
      return {
        providerId: "cursor",
        providerLabel: "Cursor",
        fetchedAt: Date.now(),
        footerText: null,
        sections: [{ type: "error", message: "No active Cursor subscription." }],
      };
    }

    const sections: DashboardSection[] = [];

    const percent = usage.planUsage?.totalPercentUsed ?? 0;
    const remaining = usage.planUsage?.remaining;
    const limit = usage.planUsage?.limit;
    const detail =
      typeof remaining === "number" && typeof limit === "number"
        ? `$${(remaining / 100).toFixed(2)} of $${(limit / 100).toFixed(0)} remaining`
        : undefined;

    sections.push({ type: "percent_bar", label: "Monthly", percent, detail });

    const cycleEndStr = plan.planInfo?.billingCycleEnd ?? usage.billingCycleEnd;
    if (cycleEndStr) {
      const secondsRemaining = (parseInt(cycleEndStr, 10) - Date.now()) / 1000;
      sections.push({ type: "reset_timer", label: "Resets in", value: formatDuration(secondsRemaining) });
    }

    const planName = plan.planInfo?.planName;
    if (planName) {
      sections.push({ type: "info_line", label: "Plan", value: planName });
    }

    const roundedPercent = Math.round(percent);
    const resetSection = sections.find((s) => s.type === "reset_timer");
    const resetCompact = resetSection?.type === "reset_timer" ? resetSection.value.replace(/\s+/g, "") : "";

    return {
      providerId: "cursor",
      providerLabel: "Cursor",
      fetchedAt: Date.now(),
      sections,
      footerText: `Cursor M ${renderTinyBar(roundedPercent)} ${roundedPercent}%${resetCompact ? ` ${resetCompact}` : ""}`,
    };
  },

  renderFooter(result: ProviderUsageResult): string | null {
    return result.footerText;
  },

  renderDashboardSections(result: ProviderUsageResult): DashboardSection[] {
    return result.sections;
  },
};
