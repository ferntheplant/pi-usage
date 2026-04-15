export interface RuntimeState {
  startedAt: number;
  runCount: number;
}

const runtimeState: RuntimeState = {
  startedAt: Date.now(),
  runCount: 0,
};

export function incrementRunCount(): void {
  runtimeState.runCount += 1;
}

export function getRuntimeStatus(): RuntimeState {
  return {
    startedAt: runtimeState.startedAt,
    runCount: runtimeState.runCount,
  };
}

export function resetRuntimeState(): void {
  runtimeState.startedAt = Date.now();
  runtimeState.runCount = 0;
}
