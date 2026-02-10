import { useEffect } from "react";
import { toast } from "react-toastify";

/**
 * Keeps Dashboard live-synced with ViewSummaryPane
 * for "Flagged For Reprocessing" counts.
 */
export function useDashboardUpdater(setDatasets) {
  useEffect(() => {
    // ✅ Global sync function (accessible from any component)
    window.updateDashboardReprocessing = (datasetName, fixedCount) => {
      setDatasets((prev) =>
        prev.map((ds) => {
          if (ds.name === datasetName || ds.datasetName === datasetName) {
            return {
              ...ds,
              errorReprocessed: fixedCount, // ✅ Update the count live
              updatedRecently: true,
              lastUpdated: new Date().toLocaleString("en-US", {
                hour12: false,
              }),
            };
          }
          return ds;
        })
      );

      toast.info(
        ` ${datasetName}: ${fixedCount} record(s) flagged for reprocessing.`
      );
    };

    return () => {
      delete window.updateDashboardReprocessing;
    };
  }, [setDatasets]);
}
