import type { ExtensionCommandContext } from "@mariozechner/pi-coding-agent";

export function notifyInfo(ctx: ExtensionCommandContext, message: string): void {
  ctx.ui.toast({ title: "Info", message });
}

export function notifySuccess(ctx: ExtensionCommandContext, message: string): void {
  ctx.ui.toast({ title: "Success", message });
}

export function notifyError(ctx: ExtensionCommandContext, message: string): void {
  ctx.ui.toast({ title: "Error", message, variant: "error" });
}
