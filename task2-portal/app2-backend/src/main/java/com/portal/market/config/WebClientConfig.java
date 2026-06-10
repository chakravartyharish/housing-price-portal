package com.portal.market.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;

/**
 * Builds a {@link WebClient} pre-pointed at the Task 1 ML API. The base URL is
 * injected from {@code ml.api.url} (env var {@code ML_API_URL}).
 */
@Configuration
public class WebClientConfig {

    @Bean
    public WebClient mlWebClient(@Value("${ml.api.url}") String mlApiUrl) {
        return WebClient.builder()
                .baseUrl(mlApiUrl)
                .build();
    }
}
