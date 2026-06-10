package com.portal.market.controller;

import com.portal.market.service.MlClient;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Translates internal exceptions into RFC-7807 problem responses so the
 * frontend gets predictable, machine-readable error payloads.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    /** Bean-validation failures on request bodies -> 400 with field details. */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail handleValidation(MethodArgumentNotValidException ex) {
        ProblemDetail problem = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
        problem.setTitle("Validation failed");
        Map<String, String> fields = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors()
                .forEach(fe -> fields.put(fe.getField(), fe.getDefaultMessage()));
        problem.setProperty("fields", fields);
        return problem;
    }

    /** Downstream ML service problems -> 502 Bad Gateway. */
    @ExceptionHandler(MlClient.MlClientException.class)
    public ProblemDetail handleMlError(MlClient.MlClientException ex) {
        ProblemDetail problem = ProblemDetail.forStatus(HttpStatus.BAD_GATEWAY);
        problem.setTitle("Model service unavailable");
        problem.setDetail(ex.getMessage());
        return problem;
    }
}
