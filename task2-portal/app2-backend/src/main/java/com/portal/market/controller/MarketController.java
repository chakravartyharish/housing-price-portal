package com.portal.market.controller;

import com.portal.market.model.MarketStats;
import com.portal.market.model.Property;
import com.portal.market.model.WhatIfRequest;
import com.portal.market.model.WhatIfResponse;
import com.portal.market.service.MarketService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Comparator;
import java.util.List;

/**
 * Public market-analysis API consumed by the Next.js "Property Market Analysis"
 * app. Read endpoints serve the cached aggregate stats and the (optionally
 * filtered/sorted) property table; the what-if endpoint proxies the ML model.
 */
@RestController
@RequestMapping("/api/market")
public class MarketController {

    private final MarketService marketService;

    public MarketController(MarketService marketService) {
        this.marketService = marketService;
    }

    /** Aggregate market statistics (cached). */
    @GetMapping("/stats")
    public MarketStats stats() {
        return marketService.getStats();
    }

    /**
     * Property listing with optional server-side filtering and sorting so the
     * table can scale without shipping the full dataset every time.
     *
     * @param minPrice  inclusive lower price bound
     * @param maxPrice  inclusive upper price bound
     * @param bedrooms  exact bedroom count filter
     * @param sortBy    one of price|squareFootage|bedrooms|yearBuilt|pricePerSqft
     * @param order     asc|desc (default asc)
     */
    @GetMapping("/properties")
    public List<Property> properties(
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) Integer bedrooms,
            @RequestParam(required = false) String sortBy,
            @RequestParam(required = false, defaultValue = "asc") String order) {

        List<Property> result = marketService.getProperties().stream()
                .filter(p -> minPrice == null || p.price() >= minPrice)
                .filter(p -> maxPrice == null || p.price() <= maxPrice)
                .filter(p -> bedrooms == null || p.bedrooms() == bedrooms)
                .collect(java.util.stream.Collectors.toList());

        Comparator<Property> comparator = comparatorFor(sortBy);
        if (comparator != null) {
            if ("desc".equalsIgnoreCase(order)) {
                comparator = comparator.reversed();
            }
            result.sort(comparator);
        }
        return result;
    }

    /** What-if pricing: runs a hypothetical property through the ML model. */
    @PostMapping("/what-if")
    public WhatIfResponse whatIf(@Valid @RequestBody WhatIfRequest request) {
        return marketService.whatIf(request);
    }

    /** CSV export of the (optionally filtered) property table. */
    @GetMapping("/export")
    public ResponseEntity<String> export(
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) Integer bedrooms) {

        List<Property> rows = properties(minPrice, maxPrice, bedrooms, null, "asc");

        StringBuilder csv = new StringBuilder();
        csv.append("id,square_footage,bedrooms,bathrooms,year_built,lot_size,")
                .append("distance_to_city_center,school_rating,price,price_per_sqft\n");
        for (Property p : rows) {
            csv.append(p.id()).append(',')
                    .append(p.squareFootage()).append(',')
                    .append(p.bedrooms()).append(',')
                    .append(p.bathrooms()).append(',')
                    .append(p.yearBuilt()).append(',')
                    .append(p.lotSize()).append(',')
                    .append(p.distanceToCityCenter()).append(',')
                    .append(p.schoolRating()).append(',')
                    .append(p.price()).append(',')
                    .append(String.format("%.2f", p.pricePerSqft()))
                    .append('\n');
        }

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"market-properties.csv\"")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csv.toString());
    }

    private Comparator<Property> comparatorFor(String sortBy) {
        if (sortBy == null) {
            return null;
        }
        return switch (sortBy) {
            case "price" -> Comparator.comparingDouble(Property::price);
            case "squareFootage" -> Comparator.comparingDouble(Property::squareFootage);
            case "bedrooms" -> Comparator.comparingInt(Property::bedrooms);
            case "yearBuilt" -> Comparator.comparingInt(Property::yearBuilt);
            case "schoolRating" -> Comparator.comparingDouble(Property::schoolRating);
            case "pricePerSqft" -> Comparator.comparingDouble(Property::pricePerSqft);
            default -> null;
        };
    }
}
