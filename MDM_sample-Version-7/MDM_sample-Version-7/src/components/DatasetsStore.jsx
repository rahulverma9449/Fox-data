// src/state/DatasetsStore.jsx
import React, { createContext, useContext, useReducer } from "react";
import { computeCounts, markReadyForReprocess } from "./reprocessingUtils";

const DatasetsCtx = createContext(null);

const initialState = {
  // Example structure. Fill from your loader/API.
  datasets: [
    // {
    //   id: "crm",
    //   name: "CRM Contact Directory",
    //   records: [ { id: "row1", status: "ERROR", ... }, ... ],
    // }
  ]
};

function reducer(state, action) {
  switch (action.type) {
    case "LOAD_DATASETS": {
      return { ...state, datasets: action.payload };
    }
    case "APPLY_FIXES": {
      const { datasetId, idsOrPredicate } = action.payload;
      const datasets = state.datasets.map(ds => {
        if (ds.id !== datasetId) return ds;

        // 1) update records immutably
        const { next } = markReadyForReprocess(ds.records, idsOrPredicate);

        // 2) recompute counts from records
        const counts = computeCounts(next);

        // 3) keep counts as denormalized fields (optional) for fast reads
        return {
          ...ds,
          records: next,
          flaggedAsError: counts.flaggedAsError,
          flaggedForReprocessing: counts.flaggedForReprocessing,
        };
      });

      return { ...state, datasets };
    }
    default:
      return state;
  }
}

export function DatasetsProvider({ children, initial = initialState }) {
  const [state, dispatch] = useReducer(reducer, initial);
  return (
    <DatasetsCtx.Provider value={{ state, dispatch }}>
      {children}
    </DatasetsCtx.Provider>
  );
}

export function useDatasets() {
  const ctx = useContext(DatasetsCtx);
  if (!ctx) throw new Error("useDatasets must be used within DatasetsProvider");
  return ctx;
}

/** Helpers/selectors */
export function selectDataset(state, datasetId) {
  return state.datasets.find(d => d.id === datasetId);
}
