package com.portal.market.controller;

import com.portal.market.service.MarketService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Lightweight liveness/readiness probe. Confirms the dataset loaded so the
 * service only reports healthy once it can actually answer queries.
 */
@RestController
public class HealthController {

    private final MarketService marketService;

    public HealthController(MarketService marketService) {
        this.marketService = marketService;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        int loaded = marketService.getProperties().size();
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", loaded > 0 ? "ok" : "degraded");
        body.put("propertiesLoaded", loaded);
        body.put("service", "market-analysis");
        return body;
    }
}
