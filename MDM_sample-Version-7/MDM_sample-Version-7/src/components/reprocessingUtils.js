// src/state/reprocessingUtils.js
export const STATUSES = {
  ERROR: "ERROR",                 // record still has incorrect data
  FIXED: "FIXED",                 // user fixed values in UI (optional intermediate)
  READY_FOR_REPROCESS: "READY_FOR_REPROCESS" // ready to be reprocessed
};

/** recompute counts from records */
export function computeCounts(records = []) {
  let flaggedAsError = 0;
  let flaggedForReprocessing = 0;

  for (const r of records) {
    if (r.status === STATUSES.ERROR) flaggedAsError++;
    if (r.status === STATUSES.READY_FOR_REPROCESS) flaggedForReprocessing++;
  }
  return { flaggedAsError, flaggedForReprocessing };
}

/**
 * Mark a set of records as ready for reprocessing.
 * Returns a *new* records array (immutable) + the # of transitioned records.
 */
export function markReadyForReprocess(records, idsOrPredicate) {
  const isHit = typeof idsOrPredicate === "function"
    ? idsOrPredicate
    : (r) => idsOrPredicate.includes(r.id);

  let transitioned = 0;
  const next = records.map(r => {
    if (isHit(r) && r.status !== STATUSES.READY_FOR_REPROCESS) {
      const wasError = r.status === STATUSES.ERROR;
      transitioned += wasError ? 1 : 0;
      return {
        ...r,
        status: STATUSES.READY_FOR_REPROCESS,
        fixedFields: r.fixedFields || [],   // keep whatever you already store
        fixedAt: new Date().toISOString(),
      };
    }
    return r;
  });

  return { next, transitioned };
}
