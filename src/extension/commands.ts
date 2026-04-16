import type { ExtensionAPI, ExtensionCommandContext } from "@mariozechner/pi-coding-agent";
import { notifyError, notifyInfo } from "./notifications";
import { getConfiguredProviders, getProviderRegistry } from "./providers/registry";
import type { ProviderAdapter, ProviderId } from "./providers/types";
import { fetchProviderUsageWithCache, getActiveProviderId, markCommandRun } from "./runtime";
import {
  buildDashboardViewModel,
  createErrorCard,
  createLoadingCard,
  createReadyCard,
  renderDashboardAsLines,
} from "./ui/dashboard";

async function fetchProviderCard(
  provider: ProviderAdapter,
  ctx: ExtensionCommandContext,
  activeProviderId: ProviderId | null,
) {
  const isActive = provider.id === activeProviderId;
  const loadingCard = createLoadingCard(provider.id, provider.label, isActive);

  try {
    const result = await fetchProviderUsageWithCache(provider, ctx, { forceRefresh: true });
    return createReadyCard(result, isActive);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown provider fetch error";
    return createErrorCard(loadingCard.providerId, loadingCard.providerLabel, isActive, message);
  }
}

async function handleUsageCommand(_args: string, ctx: ExtensionCommandContext): Promise<void> {
  markCommandRun("usage");

  const providers = await getConfiguredProviders(ctx);
  const activeProviderId = getActiveProviderId();
  const cards = await Promise.all(providers.map((provider) => fetchProviderCard(provider, ctx, activeProviderId)));

  const dashboard = buildDashboardViewModel(cards);
  const lines = renderDashboardAsLines(dashboard);
  notifyInfo(ctx, lines.join("\n"));
}

async function handleZenLoginCommand(_args: string, ctx: ExtensionCommandContext): Promise<void> {
  markCommandRun("usage-zen-login");

  notifyInfo(
    ctx,
    "Zen login scaffolding is in place. Milestone 3 will add curl paste parsing, validation, and cookie storage.",
  );
}

export function registerCommands(pi: ExtensionAPI): void {
  pi.registerCommand("usage", {
    description: "Show the usage dashboard (scaffold)",
    handler: async (args, ctx) => {
      try {
        await handleUsageCommand(args, ctx);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        notifyError(ctx, `usage failed: ${message}`);
      }
    },
  });

  pi.registerCommand("usage-zen-login", {
    description: "Setup Zen dashboard login auth (scaffold)",
    handler: async (args, ctx) => {
      try {
        await handleZenLoginCommand(args, ctx);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        notifyError(ctx, `usage-zen-login failed: ${message}`);
      }
    },
  });

  const registeredProviderCount = getProviderRegistry().length;
  if (registeredProviderCount === 0) {
    throw new Error("No providers were registered for /usage.");
  }
}
