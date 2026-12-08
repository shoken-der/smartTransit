package com.smarttransit.controller;

import com.smarttransit.dto.ApiResponse;
import com.smarttransit.dto.tracking.BusLocationResponse;
import com.smarttransit.dto.tracking.LocationUpdateRequest;
import com.smarttransit.service.TrackingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tracking")
public class TrackingController {

    private final TrackingService trackingService;

    public TrackingController(TrackingService trackingService) {
        this.trackingService = trackingService;
    }

    @PostMapping("/location")
    @PreAuthorize("hasAnyRole('DRIVER', 'ADMIN')")
    public ResponseEntity<ApiResponse<BusLocationResponse>> recordLocation(
            @Valid @RequestBody LocationUpdateRequest request,
            Authentication authentication
    ) {
        BusLocationResponse response = trackingService.recordLocation(request, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Location recorded successfully", response));
    }

    @GetMapping("/bus/{busId}")
    public ResponseEntity<ApiResponse<BusLocationResponse>> getLatestBusLocation(@PathVariable Long busId) {
        BusLocationResponse response = trackingService.getLatestBusLocation(busId);
        if (response == null) {
            return ResponseEntity.ok(ApiResponse.success("No location data found for bus ID: " + busId, null));
        }
        return ResponseEntity.ok(ApiResponse.success("Latest bus location fetched successfully", response));
    }

    @GetMapping("/trip/{tripId}")
    public ResponseEntity<ApiResponse<BusLocationResponse>> getLatestTripLocation(@PathVariable Long tripId) {
        BusLocationResponse response = trackingService.getLatestTripLocation(tripId);
        if (response == null) {
            return ResponseEntity.ok(ApiResponse.success("No location data found for trip ID: " + tripId, null));
        }
        return ResponseEntity.ok(ApiResponse.success("Latest trip location fetched successfully", response));
    }

    @GetMapping("/trip/{tripId}/history")
    public ResponseEntity<ApiResponse<List<BusLocationResponse>>> getTripHistory(@PathVariable Long tripId) {
        List<BusLocationResponse> history = trackingService.getTripLocationHistory(tripId);
        return ResponseEntity.ok(ApiResponse.success("Trip location trail fetched successfully", history));
    }
}
