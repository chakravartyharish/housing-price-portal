package com.portal.market.controller;

import com.portal.market.model.Property;
import com.portal.market.model.WhatIfResponse;
import com.portal.market.service.MarketService;
import com.portal.market.service.MlClient;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Web-layer tests: routing, request validation, and CSV export headers. The
 * service is mocked, so these run without the dataset or the ML API.
 */
@WebMvcTest(MarketController.class)
class MarketControllerTest {

    @Autowired
    MockMvc mvc;

    @MockBean
    MarketService marketService;

    @Test
    void propertiesEndpointReturnsJson() throws Exception {
        when(marketService.getProperties()).thenReturn(List.of(
                new Property(1, 1500, 3, 2, 2000, 6000, 4.0, 8.0, 250000)));

        mvc.perform(get("/api/market/properties"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].price").value(250000.0));
    }

    @Test
    void whatIfRejectsOutOfBoundsInput() throws Exception {
        // square_footage below the 100 minimum -> 400 with field details
        String body = """
                {"squareFootage":10,"bedrooms":3,"bathrooms":2,"yearBuilt":2000,
                 "lotSize":6000,"distanceToCityCenter":4,"schoolRating":8}
                """;
        mvc.perform(post("/api/market/what-if")
                        .contentType("application/json")
                        .content(body))
                .andExpect(status().isBadRequest());
    }

    @Test
    void whatIfReturnsPredictionForValidInput() throws Exception {
        when(marketService.whatIf(any())).thenReturn(
                new WhatIfResponse(280000, 250000, 30000, 112.0, 60.0, 140.0));

        String body = """
                {"squareFootage":2000,"bedrooms":3,"bathrooms":2,"yearBuilt":2005,
                 "lotSize":7000,"distanceToCityCenter":4,"schoolRating":8}
                """;
        mvc.perform(post("/api/market/what-if")
                        .contentType("application/json")
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.predictedPrice").value(280000.0));
    }

    @Test
    void exportReturnsCsvAttachment() throws Exception {
        when(marketService.getProperties()).thenReturn(List.of(
                new Property(1, 1500, 3, 2, 2000, 6000, 4.0, 8.0, 250000)));

        mvc.perform(get("/api/market/export"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Disposition",
                        org.hamcrest.Matchers.containsString("market-properties.csv")))
                .andExpect(content().contentTypeCompatibleWith("text/csv"));
    }
}
