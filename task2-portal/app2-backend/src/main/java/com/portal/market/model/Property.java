package com.portal.market.model;

/**
 * One row of the housing dataset.
 *
 * <p>Field names mirror the ML API feature schema so a {@code Property} can be
 * turned into a prediction request without any remapping.
 */
public record Property(
        int id,
        double squareFootage,
        int bedrooms,
        double bathrooms,
        int yearBuilt,
        double lotSize,
        double distanceToCityCenter,
        double schoolRating,
        double price) {

    /** Convenience derived metric used throughout the market analytics. */
    public double pricePerSqft() {
        return squareFootage > 0 ? price / squareFootage : 0;
    }
}
