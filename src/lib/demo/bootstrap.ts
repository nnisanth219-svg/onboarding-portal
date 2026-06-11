let bootstrapStarted = false;

/**
 * Seeds the demo Firebase workspace once per server process when data is missing or outdated.
 * Uses dynamic imports so firebase-admin is never pulled into the client bundle.
 */
export async function bootstrapDemoSeed(): Promise<void> {
  if (bootstrapStarted) return;
  bootstrapStarted = true;

  try {
    const { isFirebaseConfigured } = await import('@/lib/firebase/admin');
    if (!isFirebaseConfigured()) return;

    const { getDemoSeedStatus, seedDemoData } = await import('@/lib/demo/seed');
    const status = await getDemoSeedStatus();
    if (!status.configured) return;

    if (status.seeded) {
      console.log('[seed] Demo workspace already at current version.');
      return;
    }

    const result = await seedDemoData();
    if (result.ok) {
      console.log(
        `[seed] Demo workspace ready — employees: ${result.counts.employees}, tasks: ${result.counts.tasks}, documents: ${result.counts.documents}, reports: ${result.counts.reports}, team: ${result.counts.team}`,
      );
    } else {
      console.warn('[seed] Demo bootstrap skipped:', result.message);
    }
  } catch (error) {
    console.error('[seed] Demo bootstrap failed:', error);
  }
}
