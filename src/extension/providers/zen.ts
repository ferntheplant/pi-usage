import type { ExtensionContext } from "@mariozechner/pi-coding-agent";
import type { DashboardSection, ProviderAdapter, ProviderUsageResult } from "./types";

function buildStubResult(): ProviderUsageResult {
  return {
    providerId: "zen",
    providerLabel: "OpenCode Zen",
    fetchedAt: Date.now(),
    footerText: null,
    sections: [
      {
        type: "info_line",
        value: "Zen provider scaffolding ready. Milestones 3-4 will add login + balance scraping.",
      },
    ],
  };
}

export const zenProvider: ProviderAdapter = {
  id: "zen",
  label: "OpenCode Zen",

  detectActive(modelProvider: string | undefined): boolean {
    return modelProvider === "opencode" || modelProvider === "opencode-go";
  },

  async isConfigured(_ctx: ExtensionContext): Promise<boolean> {
    return false;
  },

  async fetchUsage(_ctx: ExtensionContext): Promise<ProviderUsageResult> {
    return buildStubResult();
  },

  renderFooter(_result: ProviderUsageResult): string | null {
    return null;
  },

  renderDashboardSections(result: ProviderUsageResult): DashboardSection[] {
    return result.sections;
  },
};
