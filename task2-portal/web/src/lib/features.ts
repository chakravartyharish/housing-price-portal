/**
 * Single source of truth for the model's feature schema on the frontend.
 * Mirrors the Task 1 ML API (app/config.py) so form fields, validation, charts,
 * and tables all stay consistent.
 */
export type FeatureKey =
  | "square_footage"
  | "bedrooms"
  | "bathrooms"
  | "year_built"
  | "lot_size"
  | "distance_to_city_center"
  | "school_rating";

export interface FeatureMeta {
  key: FeatureKey;
  label: string;
  description: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
}

export const FEATURES: FeatureMeta[] = [
  {
    key: "square_footage",
    label: "Square Footage",
    description: "Interior living area in square feet.",
    min: 100,
    max: 100000,
    step: 10,
    unit: "sq ft",
  },
  {
    key: "bedrooms",
    label: "Bedrooms",
    description: "Number of bedrooms.",
    min: 0,
    max: 30,
    step: 1,
  },
  {
    key: "bathrooms",
    label: "Bathrooms",
    description: "Number of bathrooms (half baths allowed, e.g. 2.5).",
    min: 0,
    max: 30,
    step: 0.5,
  },
  {
    key: "year_built",
    label: "Year Built",
    description: "Year the property was constructed.",
    min: 1800,
    max: 2100,
    step: 1,
  },
  {
    key: "lot_size",
    label: "Lot Size",
    description: "Total lot size in square feet.",
    min: 0,
    max: 1000000,
    step: 50,
    unit: "sq ft",
  },
  {
    key: "distance_to_city_center",
    label: "Distance to City Center",
    description: "Distance to the city center in miles.",
    min: 0,
    max: 500,
    step: 0.1,
    unit: "mi",
  },
  {
    key: "school_rating",
    label: "School Rating",
    description: "Local school rating on a 0–10 scale.",
    min: 0,
    max: 10,
    step: 0.1,
  },
];

export const FEATURE_KEYS = FEATURES.map((f) => f.key);

/** A reasonable default property used to pre-fill forms. */
export const DEFAULT_PROPERTY: Record<FeatureKey, number> = {
  square_footage: 1850,
  bedrooms: 3,
  bathrooms: 2,
  year_built: 1998,
  lot_size: 7500,
  distance_to_city_center: 5.6,
  school_rating: 8.2,
};
