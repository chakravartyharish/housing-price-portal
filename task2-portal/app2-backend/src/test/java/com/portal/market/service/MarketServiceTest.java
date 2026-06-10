package com.portal.market.service;

import com.portal.market.model.MarketStats;
import com.portal.market.model.SegmentStat;
import com.portal.market.model.WhatIfRequest;
import com.portal.market.model.WhatIfResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

/**
 * Unit tests for the aggregation and what-if logic. The dataset is loaded from
 * the classpath; the ML client is mocked so these tests need no network.
 */
class MarketServiceTest {

    private MarketService service;
    private MlClient mlClient;

    @BeforeEach
    void setUp() {
        PropertyDataLoader loader = new PropertyDataLoader();
        loader.load(); // populate from the bundled CSV
        mlClient = mock(MlClient.class);
        service = new MarketService(loader, mlClient);
    }

    @Test
    void loadsAllPropertiesFromDataset() {
        assertThat(service.getProperties()).hasSize(50);
    }

    @Test
    void statsAreInternallyConsistent() {
        MarketStats stats = service.getStats();

        assertThat(stats.totalProperties()).isEqualTo(50);
        assertThat(stats.priceStats().min()).isLessThanOrEqualTo(stats.priceStats().mean());
        assertThat(stats.priceStats().mean()).isLessThanOrEqualTo(stats.priceStats().max());
        assertThat(stats.avgPricePerSqft()).isGreaterThan(0);

        // every property falls into exactly one histogram bin
        long histogramTotal = stats.priceHistogram().stream().mapToLong(b -> b.count()).sum();
        assertThat(histogramTotal).isEqualTo(50);

        // bedroom segment counts also reconstruct the full dataset
        long segmentTotal = stats.bedroomSegments().stream().mapToLong(SegmentStat::count).sum();
        assertThat(segmentTotal).isEqualTo(50);
    }

    @Test
    void whatIfContextualisesThePrediction() {
        when(mlClient.predictPrice(org.mockito.ArgumentMatchers.any())).thenReturn(300000.0);

        WhatIfRequest req = new WhatIfRequest(2000.0, 3, 2.0, 2005, 7000.0, 4.0, 8.0);
        WhatIfResponse res = service.whatIf(req);

        assertThat(res.predictedPrice()).isEqualTo(300000.0);
        assertThat(res.marketAvgPrice()).isGreaterThan(0);
        assertThat(res.deltaVsMarket())
                .isEqualTo(res.predictedPrice() - res.marketAvgPrice());
        assertThat(res.percentileInMarket()).isBetween(0.0, 100.0);
        assertThat(res.pricePerSqft()).isEqualTo(150.0); // 300000 / 2000
    }
}
