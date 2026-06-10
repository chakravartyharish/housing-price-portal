package com.portal.market.model;

/**
 * Aggregated metrics for a slice of the market (e.g. all 3-bedroom homes).
 */
public record SegmentStat(
        String label,
        long count,
        double avgPrice,
        double avgSqft,
        double avgPricePerSqft) {
}
