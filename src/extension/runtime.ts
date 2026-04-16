export type UsageCommandName = "usage" | "usage-zen-login";

export type LifecycleEventName =
  | "session_start"
  | "turn_start"
  | "model_select"
  | "session_shutdown";

export interface RuntimeState {
  extensionStartedAt: number;
  sessionStartedAt: number | null;
  activeModelProvider: string | null;
  activeUsageProvider: "codex" | "zen" | null;
  lastLifecycleEvent: LifecycleEventName | null;
  pollIntervalMs: number;
  cacheFreshnessMs: number;
  usageCommandRuns: number;
  zenLoginCommandRuns: number;
  pollTimer: ReturnType<typeof setInterval> | null;
}

export interface RuntimeSnapshot {
  extensionStartedAt: number;
  sessionStartedAt: number | null;
  activeModelProvider: string | null;
  activeUsageProvider: "codex" | "zen" | null;
  lastLifecycleEvent: LifecycleEventName | null;
  pollIntervalMs: number;
  cacheFreshnessMs: number;
  usageCommandRuns: number;
  zenLoginCommandRuns: number;
  isPolling: boolean;
}

export const DEFAULT_POLL_INTERVAL_MS = 120_000;
export const DEFAULT_CACHE_FRESHNESS_MS = 15_000;

const runtimeState: RuntimeState = {
  extensionStartedAt: Date.now(),
  sessionStartedAt: null,
  activeModelProvider: null,
  activeUsageProvider: null,
  lastLifecycleEvent: null,
  pollIntervalMs: DEFAULT_POLL_INTERVAL_MS,
  cacheFreshnessMs: DEFAULT_CACHE_FRESHNESS_MS,
  usageCommandRuns: 0,
  zenLoginCommandRuns: 0,
  pollTimer: null,
};

function detectUsageProvider(provider: string | null | undefined): "codex" | "zen" | null {
  if (!provider) {
    return null;
  }

  if (provider === "openai-codex") {
    return "codex";
  }

  if (provider === "opencode" || provider === "opencode-go") {
    return "zen";
  }

  return null;
}

export function markLifecycleEvent(event: LifecycleEventName): void {
  runtimeState.lastLifecycleEvent = event;
}

export function startSession(modelProvider: string | undefined): void {
  runtimeState.sessionStartedAt = Date.now();
  setActiveModelProvider(modelProvider);
  markLifecycleEvent("session_start");
}

export function setActiveModelProvider(modelProvider: string | undefined): void {
  runtimeState.activeModelProvider = modelProvider ?? null;
  runtimeState.activeUsageProvider = detectUsageProvider(modelProvider);
}

export function markCommandRun(commandName: UsageCommandName): void {
  if (commandName === "usage") {
    runtimeState.usageCommandRuns += 1;
    return;
  }

  runtimeState.zenLoginCommandRuns += 1;
}

export function startPolling(task: () => void, intervalMs = runtimeState.pollIntervalMs): void {
  stopPolling();
  runtimeState.pollIntervalMs = intervalMs;
  runtimeState.pollTimer = setInterval(task, intervalMs);
}

export function stopPolling(): void {
  if (runtimeState.pollTimer) {
    clearInterval(runtimeState.pollTimer);
    runtimeState.pollTimer = null;
  }
}

export function getRuntimeSnapshot(): RuntimeSnapshot {
  return {
    extensionStartedAt: runtimeState.extensionStartedAt,
    sessionStartedAt: runtimeState.sessionStartedAt,
    activeModelProvider: runtimeState.activeModelProvider,
    activeUsageProvider: runtimeState.activeUsageProvider,
    lastLifecycleEvent: runtimeState.lastLifecycleEvent,
    pollIntervalMs: runtimeState.pollIntervalMs,
    cacheFreshnessMs: runtimeState.cacheFreshnessMs,
    usageCommandRuns: runtimeState.usageCommandRuns,
    zenLoginCommandRuns: runtimeState.zenLoginCommandRuns,
    isPolling: runtimeState.pollTimer !== null,
  };
}

export function resetRuntimeState(): void {
  stopPolling();

  runtimeState.extensionStartedAt = Date.now();
  runtimeState.sessionStartedAt = null;
  runtimeState.activeModelProvider = null;
  runtimeState.activeUsageProvider = null;
  runtimeState.lastLifecycleEvent = null;
  runtimeState.pollIntervalMs = DEFAULT_POLL_INTERVAL_MS;
  runtimeState.cacheFreshnessMs = DEFAULT_CACHE_FRESHNESS_MS;
  runtimeState.usageCommandRuns = 0;
  runtimeState.zenLoginCommandRuns = 0;
}
