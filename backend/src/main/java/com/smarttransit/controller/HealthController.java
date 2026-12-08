package com.smarttransit.controller;

import com.smarttransit.dto.ApiResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HealthController {

    @Value("${spring.application.name:smarttransit-backend}")
    private String applicationName;

    @Value("${spring.profiles.active:mysql}")
    private String activeProfile;

    @GetMapping("/health")
    public ResponseEntity<ApiResponse<Map<String, Object>>> healthCheck() {
        Map<String, Object> details = new LinkedHashMap<>();
        details.put("status", "UP");
        details.put("application", applicationName);
        details.put("activeProfile", activeProfile);
        details.put("systemTime", LocalDateTime.now());
        details.put("message", "SmartTransit Real-Time Public Transport Tracking API is running smoothly.");

        return ResponseEntity.ok(ApiResponse.success("SmartTransit Backend is healthy", details));
    }
}
