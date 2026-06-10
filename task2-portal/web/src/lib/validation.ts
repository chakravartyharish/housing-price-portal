import { z } from "zod";
import { FEATURES } from "./features";

/**
 * Build a zod schema from the feature metadata so client-side validation bounds
 * always match the model contract. Produces clear, field-level error messages.
 */
const shape = Object.fromEntries(
  FEATURES.map((f) => [
    f.key,
    z
      .number({ message: `${f.label} is required` })
      .min(f.min, `${f.label} must be at least ${f.min}${f.unit ? " " + f.unit : ""}`)
      .max(f.max, `${f.label} must be at most ${f.max}${f.unit ? " " + f.unit : ""}`),
  ])
) as Record<string, z.ZodNumber>;

export const propertySchema = z.object(shape);

export type PropertyInput = z.infer<typeof propertySchema>;
