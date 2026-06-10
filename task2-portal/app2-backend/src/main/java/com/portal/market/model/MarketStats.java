package com.portal.market.model;

import java.time.Instant;
import java.util.List;

/**
 * The full aggregate market snapshot returned by {@code GET /api/market/stats}.
 *
 * <p>Computed once over the whole dataset and cached; the frontend dashboard
 * drives its KPI cards and charts from this single payload.
 */
public record MarketStats(
        int totalProperties,
        SummaryStat priceStats,
        SummaryStat sqftStats,
        double avgPricePerSqft,
        List<SummaryStat> featureSummaries,
        List<SegmentStat> bedroomSegments,
        List<HistogramBin> priceHistogram,
        Instant generatedAt) {
}
