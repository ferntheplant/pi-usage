import type { ExtensionAPI, ExtensionCommandContext } from "@mariozechner/pi-coding-agent";
import { notifyError, notifyInfo } from "./notifications";
import { getRuntimeSnapshot, markCommandRun } from "./runtime";

async function handleUsageCommand(_args: string, ctx: ExtensionCommandContext): Promise<void> {
  markCommandRun("usage");

  const snapshot = getRuntimeSnapshot();
  const activeProvider = snapshot.activeModelProvider ?? "none";
  notifyInfo(
    ctx,
    `Usage dashboard scaffold is ready (milestone 0). Active model provider: ${activeProvider}.`,
  );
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
}
