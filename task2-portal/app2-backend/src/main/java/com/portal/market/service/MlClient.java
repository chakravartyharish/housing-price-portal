package com.portal.market.service;

import com.portal.market.model.WhatIfRequest;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Thin client over the Task 1 ML API's {@code /predict} endpoint.
 *
 * <p>The ML API accepts a single feature object and replies with
 * {@code {"predictions": [{"predicted_price": ...}], ...}}. We block on the
 * reactive call because this backend exposes a classic blocking MVC API.
 */
@Service
public class MlClient {

    private final WebClient mlWebClient;

    public MlClient(WebClient mlWebClient) {
        this.mlWebClient = mlWebClient;
    }

    /**
     * Sends one property's features to the model and returns the predicted price.
     *
     * @throws MlClientException if the model service is unreachable or errors.
     */
    @SuppressWarnings("unchecked")
    public double predictPrice(WhatIfRequest req) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("square_footage", req.squareFootage());
        payload.put("bedrooms", req.bedrooms());
        payload.put("bathrooms", req.bathrooms());
        payload.put("year_built", req.yearBuilt());
        payload.put("lot_size", req.lotSize());
        payload.put("distance_to_city_center", req.distanceToCityCenter());
        payload.put("school_rating", req.schoolRating());

        try {
            Map<String, Object> response = mlWebClient.post()
                    .uri("/predict")
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(payload)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .timeout(Duration.ofSeconds(10))
                    .block();

            if (response == null) {
                throw new MlClientException("Empty response from ML API");
            }
            Object predsObj = response.get("predictions");
            if (!(predsObj instanceof List<?> preds) || preds.isEmpty()) {
                throw new MlClientException("ML API returned no predictions");
            }
            Object first = preds.get(0);
            if (!(first instanceof Map<?, ?> result)) {
                throw new MlClientException("Unexpected prediction shape from ML API");
            }
            Object price = result.get("predicted_price");
            if (!(price instanceof Number n)) {
                throw new MlClientException("Missing predicted_price in ML response");
            }
            return n.doubleValue();
        } catch (WebClientResponseException ex) {
            throw new MlClientException(
                    "ML API error " + ex.getStatusCode() + ": " + ex.getResponseBodyAsString(), ex);
        } catch (MlClientException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new MlClientException("Could not reach ML API: " + ex.getMessage(), ex);
        }
    }

    /** Raised when the downstream model service cannot fulfil a request. */
    public static class MlClientException extends RuntimeException {
        public MlClientException(String message) {
            super(message);
        }

        public MlClientException(String message, Throwable cause) {
            super(message, cause);
        }
    }
}
