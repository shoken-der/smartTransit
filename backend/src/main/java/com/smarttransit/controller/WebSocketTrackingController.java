package com.smarttransit.controller;

import com.smarttransit.dto.tracking.BusLocationResponse;
import com.smarttransit.dto.tracking.LocationUpdateRequest;
import com.smarttransit.service.TrackingService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
public class WebSocketTrackingController {

    private static final Logger log = LoggerFactory.getLogger(WebSocketTrackingController.class);

    private final TrackingService trackingService;

    public WebSocketTrackingController(TrackingService trackingService) {
        this.trackingService = trackingService;
    }

    /**
     * Handles incoming GPS location updates streamed directly over WebSocket STOMP
     * Client sends to: /app/location.update
     */
    @MessageMapping("/location.update")
    public void handleLocationUpdate(@Payload LocationUpdateRequest request, Principal principal) {
        String email = principal != null ? principal.getName() : "system@smarttransit.com";
        try {
            BusLocationResponse recorded = trackingService.recordLocation(request, email);
            log.debug("Recorded STOMP location update for trip: {}", recorded.getTripId());
        } catch (Exception e) {
            log.error("Error processing STOMP location update: {}", e.getMessage());
        }
    }
}
