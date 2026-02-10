import { useEffect, useState } from "react";
import { datasetsApi } from "../api/datasets";

export default function useDatasetConfig(datasetId) {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!datasetId) return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    datasetsApi
      .getConfig(datasetId)
      .then((cfg) => {
        if (!cancelled) setConfig(cfg);
      })
      .catch((err) => {
        if (!cancelled) setError(err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [datasetId]);

  return { config, loading, error };
}
