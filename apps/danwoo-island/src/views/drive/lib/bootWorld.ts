import { loadRapier } from '@views/drive/lib/engine/game/gameSystems';

type WorldEngine = typeof import('@views/drive/lib/engine/world');

let enginePromise: Promise<WorldEngine> | null = null;

function loadEngine(): Promise<WorldEngine> {
  enginePromise ??= import('@views/drive/lib/engine/world').catch((error: unknown) => {
    enginePromise = null;
    throw error;
  });
  return enginePromise;
}

function warmEngine(): void {
  loadEngine()
    .then(() => loadRapier())
    .catch(() => undefined);
}

function warmEngineOnceParsed(): void {
  if (typeof document === 'undefined') return;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', warmEngine, { once: true });
  else warmEngine();
}

warmEngineOnceParsed();

export async function bootWorld(isMounted: () => boolean): Promise<void> {
  const engine = await loadEngine();
  if (!isMounted()) return;
  if (engine.isWorldDetached()) {
    window.location.reload();
    return;
  }
  engine.startWorld();
}
