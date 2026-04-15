import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";
import { registerCommands } from "./commands";
import { notifyInfo } from "./notifications";
import { resetRuntimeState } from "./runtime";

export default function starterExtension(pi: ExtensionAPI): void {
  registerCommands(pi);

  pi.on("session_shutdown", async (_event, ctx) => {
    resetRuntimeState();
    notifyInfo(ctx, "Starter extension cleaned up on session shutdown.");
  });
}
