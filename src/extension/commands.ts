import type { ExtensionAPI, ExtensionCommandContext } from "@mariozechner/pi-coding-agent";
import { notifyError, notifyInfo, notifySuccess } from "./notifications";
import { getRuntimeStatus, incrementRunCount, resetRuntimeState } from "./runtime";

async function handleMainCommand(_args: string, ctx: ExtensionCommandContext): Promise<void> {
  incrementRunCount();
  notifySuccess(ctx, "Starter command executed. Replace this with your real workflow.");
}

async function handleStatusCommand(_args: string, ctx: ExtensionCommandContext): Promise<void> {
  const status = getRuntimeStatus();
  notifyInfo(ctx, `runs: ${status.runCount}; startedAt: ${status.startedAt}`);
}

async function handleResetCommand(_args: string, ctx: ExtensionCommandContext): Promise<void> {
  resetRuntimeState();
  notifyInfo(ctx, "Starter runtime state reset.");
}

export function registerCommands(pi: ExtensionAPI): void {
  pi.command("starter", "Run the starter Pi extension command", async (args, ctx) => {
    try {
      await handleMainCommand(args, ctx);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      notifyError(ctx, `starter failed: ${message}`);
    }
  });

  pi.command("starter-status", "Show starter runtime state", async (args, ctx) => {
    await handleStatusCommand(args, ctx);
  });

  pi.command("starter-reset", "Reset starter runtime state", async (args, ctx) => {
    await handleResetCommand(args, ctx);
  });
}
