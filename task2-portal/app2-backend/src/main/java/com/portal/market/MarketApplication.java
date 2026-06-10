package com.portal.market;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;

/**
 * Property Market Analysis backend (App 2).
 *
 * Loads the housing dataset, exposes aggregate market statistics with caching,
 * and integrates with the Task 1 ML model for what-if price analysis.
 */
@SpringBootApplication
@EnableCaching
public class MarketApplication {
    public static void main(String[] args) {
        SpringApplication.run(MarketApplication.class, args);
    }
}
