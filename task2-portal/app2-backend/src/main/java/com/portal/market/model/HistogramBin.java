package com.portal.market.model;

/**
 * One bucket of the price distribution histogram.
 */
public record HistogramBin(
        String label,
        double rangeLow,
        double rangeHigh,
        long count) {
}
