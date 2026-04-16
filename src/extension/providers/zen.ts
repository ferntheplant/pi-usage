import type { ExtensionContext } from "@mariozechner/pi-coding-agent";
import { getZenAuthRecord } from "../storage";
import type { DashboardSection, ProviderAdapter, ProviderUsageResult } from "./types";

function buildStubResult(isConfigured: boolean): ProviderUsageResult {
  const sections: DashboardSection[] = isConfigured
    ? [
        {
          type: "info_line",
          value: "Zen auth is configured. Milestone 4 will add live balance scraping.",
        },
      ]
    : [
        {
          type: "info_line",
          value: "Zen auth is not configured. Run /usage-zen-login.",
        },
      ];

  return {
    providerId: "zen",
    providerLabel: "OpenCode Zen",
    fetchedAt: Date.now(),
    footerText: null,
    sections,
  };
}

export const zenProvider: ProviderAdapter = {
  id: "zen",
  label: "OpenCode Zen",

  detectActive(modelProvider: string | undefined): boolean {
    return modelProvider === "opencode" || modelProvider === "opencode-go";
  },

  async isConfigured(_ctx: ExtensionContext): Promise<boolean> {
    const record = await getZenAuthRecord();
    return Boolean(record && Object.keys(record.cookies).length > 0);
  },

  async fetchUsage(_ctx: ExtensionContext): Promise<ProviderUsageResult> {
    const configured = await zenProvider.isConfigured(_ctx);
    return buildStubResult(configured);
  },

  renderFooter(_result: ProviderUsageResult): string | null {
    return null;
  },

  renderDashboardSections(result: ProviderUsageResult): DashboardSection[] {
    return result.sections;
  },
};
