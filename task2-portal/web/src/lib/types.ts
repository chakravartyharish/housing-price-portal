import type { FeatureKey } from "./features";

export type PropertyFeatures = Record<FeatureKey, number>;

export interface PredictionResult {
  predicted_price: number;
  features: PropertyFeatures;
}

export interface PredictResponse {
  predictions: PredictionResult[];
  count: number;
  currency: string;
  model?: { type: string; choice: string };
}

export interface CoefficientInfo {
  feature: string;
  coefficient: number;
  description: string;
}

export interface ModelInfo {
  model_type: string;
  pipeline: string;
  feature_names: string[];
  target_name: string;
  intercept: number;
  coefficients: CoefficientInfo[];
  metrics: {
    test_split: { r2: number; mae: number; rmse: number };
    cross_validation: { mean: number; std: number };
  };
  metadata: Record<string, unknown>;
}

/** A saved estimate in the Estimator history. */
export interface EstimateRecord {
  id: string;
  createdAt: string;
  features: PropertyFeatures;
  predictedPrice: number;
  label?: string;
}

/* ---- Market analysis (App 2 / Java Spring Boot backend) ----
 * Shapes mirror the JSON emitted by the Java records (camelCase). */

export interface MarketProperty {
  id: number;
  squareFootage: number;
  bedrooms: number;
  bathrooms: number;
  yearBuilt: number;
  lotSize: number;
  distanceToCityCenter: number;
  schoolRating: number;
  price: number;
}

export interface SummaryStat {
  name: string;
  count: number;
  min: number;
  max: number;
  mean: number;
  median: number;
}

export interface SegmentStat {
  label: string;
  count: number;
  avgPrice: number;
  avgSqft: number;
  avgPricePerSqft: number;
}

export interface HistogramBin {
  label: string;
  rangeLow: number;
  rangeHigh: number;
  count: number;
}

export interface MarketStats {
  totalProperties: number;
  priceStats: SummaryStat;
  sqftStats: SummaryStat;
  avgPricePerSqft: number;
  featureSummaries: SummaryStat[];
  bedroomSegments: SegmentStat[];
  priceHistogram: HistogramBin[];
  generatedAt: string;
}

export interface WhatIfResponse {
  predictedPrice: number;
  marketAvgPrice: number;
  deltaVsMarket: number;
  percentOfMarketAvg: number;
  percentileInMarket: number;
  pricePerSqft: number;
}

/** Column keys the property table can sort by (maps to backend `sortBy`). */
export type SortKey =
  | "price"
  | "squareFootage"
  | "bedrooms"
  | "yearBuilt"
  | "schoolRating"
  | "pricePerSqft";
