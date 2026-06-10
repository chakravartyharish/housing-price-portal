package com.portal.market.service;

import com.portal.market.model.Property;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Loads the housing dataset from {@code resources/data/house_price_dataset.csv}
 * once at startup and holds it in memory. The dataset is tiny (tens of rows),
 * so an in-memory list is the simplest correct choice.
 */
@Component
public class PropertyDataLoader {

    private static final Logger log = LoggerFactory.getLogger(PropertyDataLoader.class);
    private static final String DATASET = "data/house_price_dataset.csv";

    private List<Property> properties = Collections.emptyList();

    @PostConstruct
    void load() {
        List<Property> rows = new ArrayList<>();
        ClassPathResource resource = new ClassPathResource(DATASET);

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(resource.getInputStream(), StandardCharsets.UTF_8))) {

            String header = reader.readLine(); // skip header row
            if (header == null) {
                throw new IllegalStateException("Dataset is empty: " + DATASET);
            }

            String line;
            int lineNo = 1;
            while ((line = reader.readLine()) != null) {
                lineNo++;
                if (line.isBlank()) {
                    continue;
                }
                // Strip a possible UTF-8 BOM on the first data line.
                line = line.replace("\uFEFF", "").trim();
                String[] c = line.split(",");
                if (c.length < 9) {
                    log.warn("Skipping malformed row {} ({} columns)", lineNo, c.length);
                    continue;
                }
                try {
                    rows.add(new Property(
                            Integer.parseInt(c[0].trim()),
                            Double.parseDouble(c[1].trim()),
                            Integer.parseInt(c[2].trim()),
                            Double.parseDouble(c[3].trim()),
                            Integer.parseInt(c[4].trim()),
                            Double.parseDouble(c[5].trim()),
                            Double.parseDouble(c[6].trim()),
                            Double.parseDouble(c[7].trim()),
                            Double.parseDouble(c[8].trim())));
                } catch (NumberFormatException ex) {
                    log.warn("Skipping unparseable row {}: {}", lineNo, ex.getMessage());
                }
            }
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to read dataset " + DATASET, ex);
        }

        this.properties = Collections.unmodifiableList(rows);
        log.info("Loaded {} properties from {}", properties.size(), DATASET);
    }

    /** Immutable view of all loaded properties. */
    public List<Property> all() {
        return properties;
    }
}
