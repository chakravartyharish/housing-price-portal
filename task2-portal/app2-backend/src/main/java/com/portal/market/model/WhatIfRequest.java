package com.portal.market.model;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/**
 * Input for the what-if pricing tool. Bounds mirror the ML API's
 * {@code FEATURE_BOUNDS} so the request is rejected early (HTTP 400) rather
 * than failing downstream at the model service.
 */
public record WhatIfRequest(
        @NotNull @DecimalMin("100") @DecimalMax("100000") Double squareFootage,
        @NotNull @Min(0) @Max(30) Integer bedrooms,
        @NotNull @DecimalMin("0") @DecimalMax("30") Double bathrooms,
        @NotNull @Min(1800) @Max(2100) Integer yearBuilt,
        @NotNull @DecimalMin("0") @DecimalMax("1000000") Double lotSize,
        @NotNull @DecimalMin("0") @DecimalMax("500") Double distanceToCityCenter,
        @NotNull @DecimalMin("0") @DecimalMax("10") Double schoolRating) {
}
