package com.portal.market.model;

/**
 * Result of a what-if analysis: the model's predicted price plus context that
 * positions it against the rest of the market.
 */
public record WhatIfResponse(
        double predictedPrice,
        double marketAvgPrice,
        double deltaVsMarket,
        double percentOfMarketAvg,
        double percentileInMarket,
        double pricePerSqft) {
}
