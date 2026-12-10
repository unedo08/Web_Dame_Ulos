/**
 * Wait until at least `minMs` has elapsed since `startedAt`
 * so fast API responses don't cause the loading spinner to flicker.
 */
export async function waitMinimumLoading(startedAt, minMs = 380) {
  const elapsed = Date.now() - startedAt;
  const remaining = minMs - elapsed;
  if (remaining > 0) {
    await new Promise((resolve) => setTimeout(resolve, remaining));
  }
}

/**
 * Ensure minimum loading duration, run state/modal cleanup (`onReady`),
 * and wait briefly (`pauseMs`) so the modal closes smoothly before a popup appears.
 */
export async function transitionAfterSubmit(
  startedAt,
  onReady,
  { minMs = 380, pauseMs = 160 } = {}
) {
  await waitMinimumLoading(startedAt, minMs);
  onReady?.();
  if (pauseMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, pauseMs));
  }
}
