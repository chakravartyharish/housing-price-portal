package com.portal.market.model;

/**
 * Descriptive statistics for a single numeric field across the dataset.
 */
public record SummaryStat(
        String name,
        long count,
        double min,
        double max,
        double mean,
        double median) {
}
