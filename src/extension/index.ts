import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";
import { registerCommands } from "./commands";
import { notifyInfo } from "./notifications";
import {
  markLifecycleEvent,
  resetRuntimeState,
  setActiveModelProvider,
  startSession,
  stopPolling,
} from "./runtime";

const FOOTER_STATUS_KEY = "pi-usage";

export default function usageExtension(pi: ExtensionAPI): void {
  registerCommands(pi);

  pi.on("session_start", async (_event, ctx) => {
    startSession(ctx.model?.provider);
    ctx.ui.setStatus(FOOTER_STATUS_KEY, undefined);
  });

  pi.on("turn_start", async (_event, ctx) => {
    setActiveModelProvider(ctx.model?.provider);
    markLifecycleEvent("turn_start");
  });

  pi.on("model_select", async (event, _ctx) => {
    setActiveModelProvider(event.model.provider);
    markLifecycleEvent("model_select");
  });

  pi.on("session_shutdown", async (_event, ctx) => {
    stopPolling();
    resetRuntimeState();
    ctx.ui.setStatus(FOOTER_STATUS_KEY, undefined);
    notifyInfo(ctx, "Usage extension cleaned up on session shutdown.");
  });
}
