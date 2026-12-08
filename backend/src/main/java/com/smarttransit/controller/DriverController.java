package com.smarttransit.controller;

import com.smarttransit.dto.ApiResponse;
import com.smarttransit.dto.bus.BusResponse;
import com.smarttransit.dto.trip.TripResponse;
import com.smarttransit.service.TripService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/driver")
@PreAuthorize("hasAnyRole('DRIVER', 'ADMIN')")
public class DriverController {

    private final TripService tripService;

    public DriverController(TripService tripService) {
        this.tripService = tripService;
    }

    @GetMapping("/assigned-bus")
    public ResponseEntity<ApiResponse<BusResponse>> getAssignedBus(Authentication authentication) {
        BusResponse response = tripService.getDriverAssignedBus(authentication.getName());
        if (response == null) {
            return ResponseEntity.ok(ApiResponse.success("No bus currently assigned", null));
        }
        return ResponseEntity.ok(ApiResponse.success("Assigned bus fetched successfully", response));
    }

    @GetMapping("/active-trip")
    public ResponseEntity<ApiResponse<TripResponse>> getActiveTrip(Authentication authentication) {
        TripResponse response = tripService.getDriverActiveTrip(authentication.getName());
        if (response == null) {
            return ResponseEntity.ok(ApiResponse.success("No active trip in progress", null));
        }
        return ResponseEntity.ok(ApiResponse.success("Active trip fetched successfully", response));
    }

    @GetMapping("/trips")
    public ResponseEntity<ApiResponse<List<TripResponse>>> getDriverTrips(Authentication authentication) {
        List<TripResponse> trips = tripService.getDriverTrips(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Driver trip history fetched successfully", trips));
    }
}
