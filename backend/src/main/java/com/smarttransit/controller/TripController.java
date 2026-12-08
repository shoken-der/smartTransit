package com.smarttransit.controller;

import com.smarttransit.dto.ApiResponse;
import com.smarttransit.dto.trip.TripRequest;
import com.smarttransit.dto.trip.TripResponse;
import com.smarttransit.service.TripService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trips")
public class TripController {

    private final TripService tripService;

    public TripController(TripService tripService) {
        this.tripService = tripService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'DRIVER')")
    public ResponseEntity<ApiResponse<TripResponse>> createTrip(@Valid @RequestBody TripRequest request) {
        TripResponse response = tripService.createTrip(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Trip created successfully", response));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<TripResponse>>> getAllTrips() {
        List<TripResponse> trips = tripService.getAllTrips();
        return ResponseEntity.ok(ApiResponse.success("Trips fetched successfully", trips));
    }

    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<TripResponse>>> getActiveTrips() {
        List<TripResponse> trips = tripService.getActiveTrips();
        return ResponseEntity.ok(ApiResponse.success("Active trips fetched successfully", trips));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<TripResponse>> getTripById(@PathVariable Long id) {
        TripResponse response = tripService.getTripById(id);
        return ResponseEntity.ok(ApiResponse.success("Trip details fetched successfully", response));
    }

    @PostMapping("/{id}/start")
    @PreAuthorize("hasAnyRole('DRIVER', 'ADMIN')")
    public ResponseEntity<ApiResponse<TripResponse>> startTrip(
            @PathVariable Long id,
            Authentication authentication
    ) {
        TripResponse response = tripService.startTrip(id, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Trip started successfully", response));
    }

    @PostMapping("/{id}/end")
    @PreAuthorize("hasAnyRole('DRIVER', 'ADMIN')")
    public ResponseEntity<ApiResponse<TripResponse>> endTrip(
            @PathVariable Long id,
            Authentication authentication
    ) {
        TripResponse response = tripService.endTrip(id, authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Trip ended successfully", response));
    }
}
