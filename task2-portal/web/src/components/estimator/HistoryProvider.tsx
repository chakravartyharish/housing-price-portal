"use client";

import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  ReactNode,
  useCallback,
} from "react";
import type { EstimateRecord, PropertyFeatures } from "@/lib/types";

const STORAGE_KEY = "estimator.history.v1";
const MAX_COMPARE = 4;

interface State {
  records: EstimateRecord[];
  selectedIds: string[];
}

type Action =
  | { type: "hydrate"; payload: State }
  | { type: "add"; record: EstimateRecord }
  | { type: "remove"; id: string }
  | { type: "clear" }
  | { type: "toggleSelect"; id: string };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "hydrate":
      return action.payload;
    case "add":
      return { ...state, records: [action.record, ...state.records].slice(0, 50) };
    case "remove":
      return {
        records: state.records.filter((r) => r.id !== action.id),
        selectedIds: state.selectedIds.filter((id) => id !== action.id),
      };
    case "clear":
      return { records: [], selectedIds: [] };
    case "toggleSelect": {
      const has = state.selectedIds.includes(action.id);
      if (has) {
        return {
          ...state,
          selectedIds: state.selectedIds.filter((id) => id !== action.id),
        };
      }
      if (state.selectedIds.length >= MAX_COMPARE) return state;
      return { ...state, selectedIds: [...state.selectedIds, action.id] };
    }
    default:
      return state;
  }
}

interface HistoryContextValue extends State {
  addEstimate: (features: PropertyFeatures, predictedPrice: number) => void;
  removeEstimate: (id: string) => void;
  clear: () => void;
  toggleSelect: (id: string) => void;
  maxCompare: number;
}

const HistoryContext = createContext<HistoryContextValue | null>(null);

export function HistoryProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { records: [], selectedIds: [] });

  // Hydrate from localStorage on mount (client-only persistence).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) dispatch({ type: "hydrate", payload: JSON.parse(raw) });
    } catch {
      /* ignore corrupt storage */
    }
  }, []);

  // Persist on change.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore quota errors */
    }
  }, [state]);

  const addEstimate = useCallback(
    (features: PropertyFeatures, predictedPrice: number) => {
      dispatch({
        type: "add",
        record: {
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          features,
          predictedPrice,
        },
      });
    },
    []
  );

  const removeEstimate = useCallback((id: string) => dispatch({ type: "remove", id }), []);
  const clear = useCallback(() => dispatch({ type: "clear" }), []);
  const toggleSelect = useCallback((id: string) => dispatch({ type: "toggleSelect", id }), []);

  return (
    <HistoryContext.Provider
      value={{ ...state, addEstimate, removeEstimate, clear, toggleSelect, maxCompare: MAX_COMPARE }}
    >
      {children}
    </HistoryContext.Provider>
  );
}

export function useEstimateHistory(): HistoryContextValue {
  const ctx = useContext(HistoryContext);
  if (!ctx) throw new Error("useEstimateHistory must be used within HistoryProvider");
  return ctx;
}
