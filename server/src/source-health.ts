// This slice has no approved automated source configuration.
export function sourceHealth() {
  return {status: 'not-configured' as const, lastAttemptAt: null, lastSuccessAt: null,
    message: 'Scheduled collection is disabled; collection history is not available.'};
}
export function collectionInterval(value: string | undefined): number {
  if (value === undefined) return 30 * 60 * 1000;
  if (!/^\d+$/.test(value) || Number(value) < 60000 || Number(value) > 86400000) throw new Error('COLLECTION_INTERVAL_MS must be 60000–86400000');
  return Number(value);
}
