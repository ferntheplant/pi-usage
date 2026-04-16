import type { ExtensionContext } from "@mariozechner/pi-coding-agent";
import type { ProviderAdapter, ProviderId, ProviderUsageResult } from "./types";

function buildStubResult(providerId: ProviderId, providerLabel: string): ProviderUsageResult {
  return {
    providerId,
    providerLabel,
    fetchedAt: Date.now(),
    footerText: null,
    sections: [
      {
        type: "info_line",
        value: "Provider scaffolding ready. Usage fetch implementation is coming in a later milestone.",
      },
    ],
  };
}

const codexAdapter: ProviderAdapter = {
  id: "codex",
  label: "OpenAI Codex",
  detectActive(modelProvider) {
    return modelProvider === "openai-codex";
  },
  async isConfigured(_ctx: ExtensionContext): Promise<boolean> {
    return false;
  },
  async fetchUsage(_ctx: ExtensionContext): Promise<ProviderUsageResult> {
    return buildStubResult("codex", "OpenAI Codex");
  },
  renderFooter(_result: ProviderUsageResult): string | null {
    return null;
  },
  renderDashboardSections(result: ProviderUsageResult) {
    return result.sections;
  },
};

const zenAdapter: ProviderAdapter = {
  id: "zen",
  label: "OpenCode Zen",
  detectActive(modelProvider) {
    return modelProvider === "opencode" || modelProvider === "opencode-go";
  },
  async isConfigured(_ctx: ExtensionContext): Promise<boolean> {
    return false;
  },
  async fetchUsage(_ctx: ExtensionContext): Promise<ProviderUsageResult> {
    return buildStubResult("zen", "OpenCode Zen");
  },
  renderFooter(_result: ProviderUsageResult): string | null {
    return null;
  },
  renderDashboardSections(result: ProviderUsageResult) {
    return result.sections;
  },
};

const PROVIDERS: ProviderAdapter[] = [codexAdapter, zenAdapter];

export function getProviderRegistry(): ProviderAdapter[] {
  return PROVIDERS;
}

export function getProviderById(providerId: ProviderId): ProviderAdapter | undefined {
  return PROVIDERS.find((provider) => provider.id === providerId);
}

export function detectActiveProvider(modelProvider: string | undefined): ProviderAdapter | undefined {
  return PROVIDERS.find((provider) => provider.detectActive(modelProvider));
}

export async function getConfiguredProviders(ctx: ExtensionContext): Promise<ProviderAdapter[]> {
  const configured: ProviderAdapter[] = [];

  for (const provider of PROVIDERS) {
    if (await provider.isConfigured(ctx)) {
      configured.push(provider);
    }
  }

  return configured;
}
