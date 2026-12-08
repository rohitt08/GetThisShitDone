/**
 * Minimal pure verification utility for Phase 0 toolchain checks.
 * Replaced/expanded as Phases 2-3 tool modules are implemented.
 */
export function verifySmokeConfig(appName: string): string {
  return appName.trim().toLowerCase();
}
