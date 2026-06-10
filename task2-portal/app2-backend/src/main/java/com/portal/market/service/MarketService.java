package com.portal.market.service;

import com.portal.market.model.HistogramBin;
import com.portal.market.model.MarketStats;
import com.portal.market.model.Property;
import com.portal.market.model.SegmentStat;
import com.portal.market.model.SummaryStat;
import com.portal.market.model.WhatIfRequest;
import com.portal.market.model.WhatIfResponse;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.function.ToDoubleFunction;
import java.util.stream.Collectors;

/**
 * Computes aggregate market analytics over the loaded dataset and answers
 * what-if pricing questions by delegating to the ML model.
 *
 * <p>The heavy {@link #getStats()} aggregation is cached (Caffeine, configured
 * in {@code application.yml}); the underlying data never changes at runtime, so
 * the first request warms the cache for everyone.
 */
@Service
public class MarketService {

    private final PropertyDataLoader dataLoader;
    private final MlClient mlClient;

    public MarketService(PropertyDataLoader dataLoader, MlClient mlClient) {
        this.dataLoader = dataLoader;
        this.mlClient = mlClient;
    }

    /** Raw property list (the controller applies any filtering/sorting). */
    public List<Property> getProperties() {
        return dataLoader.all();
    }

    /**
     * The cached market snapshot. Returned object is immutable and safe to share.
     */
    @Cacheable("marketStats")
    public MarketStats getStats() {
        List<Property> props = dataLoader.all();
        if (props.isEmpty()) {
            return new MarketStats(0, null, null, 0,
                    List.of(), List.of(), List.of(), Instant.now());
        }

        SummaryStat priceStats = summarise("price", props, Property::price);
        SummaryStat sqftStats = summarise("square_footage", props, Property::squareFootage);

        double avgPricePerSqft = props.stream()
                .mapToDouble(Property::pricePerSqft)
                .average()
                .orElse(0);

        List<SummaryStat> featureSummaries = List.of(
                summarise("square_footage", props, Property::squareFootage),
                summarise("bedrooms", props, p -> p.bedrooms()),
                summarise("bathrooms", props, Property::bathrooms),
                summarise("year_built", props, p -> p.yearBuilt()),
                summarise("lot_size", props, Property::lotSize),
                summarise("distance_to_city_center", props, Property::distanceToCityCenter),
                summarise("school_rating", props, Property::schoolRating),
                priceStats);

        return new MarketStats(
                props.size(),
                priceStats,
                sqftStats,
                round(avgPricePerSqft, 2),
                featureSummaries,
                bedroomSegments(props),
                priceHistogram(props, priceStats),
                Instant.now());
    }

    /**
     * Runs a hypothetical property through the model and contextualises the
     * result against the current market.
     */
    public WhatIfResponse whatIf(WhatIfRequest req) {
        double predicted = mlClient.predictPrice(req);

        List<Property> props = dataLoader.all();
        double marketAvg = props.stream().mapToDouble(Property::price).average().orElse(0);
        double delta = predicted - marketAvg;
        double percentOfAvg = marketAvg > 0 ? (predicted / marketAvg) * 100 : 0;

        long below = props.stream().filter(p -> p.price() < predicted).count();
        double percentile = props.isEmpty() ? 0 : (below * 100.0) / props.size();

        double pricePerSqft = req.squareFootage() > 0 ? predicted / req.squareFootage() : 0;

        return new WhatIfResponse(
                round(predicted, 2),
                round(marketAvg, 2),
                round(delta, 2),
                round(percentOfAvg, 1),
                round(percentile, 1),
                round(pricePerSqft, 2));
    }

    // ------------------------------------------------------------------
    // Aggregation helpers
    // ------------------------------------------------------------------

    private SummaryStat summarise(String name, List<Property> props, ToDoubleFunction<Property> f) {
        double[] values = props.stream().mapToDouble(f).sorted().toArray();
        double min = values[0];
        double max = values[values.length - 1];
        double mean = 0;
        for (double v : values) {
            mean += v;
        }
        mean /= values.length;
        double median = median(values);
        return new SummaryStat(name, values.length,
                round(min, 2), round(max, 2), round(mean, 2), round(median, 2));
    }

    private double median(double[] sorted) {
        int n = sorted.length;
        if (n == 0) {
            return 0;
        }
        return (n % 2 == 1)
                ? sorted[n / 2]
                : (sorted[n / 2 - 1] + sorted[n / 2]) / 2.0;
    }

    private List<SegmentStat> bedroomSegments(List<Property> props) {
        Map<Integer, List<Property>> byBeds = props.stream()
                .collect(Collectors.groupingBy(Property::bedrooms, TreeMap::new, Collectors.toList()));

        List<SegmentStat> segments = new ArrayList<>();
        byBeds.forEach((beds, group) -> {
            double avgPrice = group.stream().mapToDouble(Property::price).average().orElse(0);
            double avgSqft = group.stream().mapToDouble(Property::squareFootage).average().orElse(0);
            double avgPpsf = group.stream().mapToDouble(Property::pricePerSqft).average().orElse(0);
            String label = beds + (beds == 1 ? " bedroom" : " bedrooms");
            segments.add(new SegmentStat(label, group.size(),
                    round(avgPrice, 2), round(avgSqft, 2), round(avgPpsf, 2)));
        });
        return segments;
    }

    private List<HistogramBin> priceHistogram(List<Property> props, SummaryStat priceStats) {
        int binCount = 6;
        double min = priceStats.min();
        double max = priceStats.max();
        double width = (max - min) / binCount;
        if (width <= 0) {
            return List.of(new HistogramBin(formatBucket(min, max), min, max, props.size()));
        }

        long[] counts = new long[binCount];
        for (Property p : props) {
            int idx = (int) ((p.price() - min) / width);
            if (idx >= binCount) {
                idx = binCount - 1; // include the maximum in the last bin
            }
            counts[idx]++;
        }

        List<HistogramBin> bins = new ArrayList<>(binCount);
        for (int i = 0; i < binCount; i++) {
            double low = min + i * width;
            double high = low + width;
            bins.add(new HistogramBin(formatBucket(low, high), round(low, 0), round(high, 0), counts[i]));
        }
        return bins;
    }

    private String formatBucket(double low, double high) {
        return "$" + Math.round(low / 1000) + "k–$" + Math.round(high / 1000) + "k";
    }

    private double round(double value, int places) {
        double factor = Math.pow(10, places);
        return Math.round(value * factor) / factor;
    }
}
