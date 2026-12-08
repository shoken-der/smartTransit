package com.smarttransit.controller;

import com.smarttransit.dto.ApiResponse;
import com.smarttransit.dto.eta.TripEtaResponse;
import com.smarttransit.dto.passenger.PassengerBusView;
import com.smarttransit.dto.route.RouteResponse;
import com.smarttransit.service.EtaService;
import com.smarttransit.service.PassengerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/passenger")
public class PassengerController {

    private final PassengerService passengerService;
    private final EtaService etaService;

    public PassengerController(PassengerService passengerService, EtaService etaService) {
        this.passengerService = passengerService;
        this.etaService = etaService;
    }

    /**
     * Search routes by query string, source, and/or destination
     */
    @GetMapping("/routes/search")
    public ResponseEntity<ApiResponse<List<RouteResponse>>> searchRoutes(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String source,
            @RequestParam(required = false) String destination) {
        List<RouteResponse> routes = passengerService.searchRoutes(source, destination, query);
        return ResponseEntity.ok(ApiResponse.success(routes));
    }

    /**
     * Get all active buses running on a specific route with real-time tracking data
     */
    @GetMapping("/routes/{routeId}/buses")
    public ResponseEntity<ApiResponse<List<PassengerBusView>>> getBusesOnRoute(@PathVariable Long routeId) {
        List<PassengerBusView> buses = passengerService.getBusesForRoute(routeId);
        return ResponseEntity.ok(ApiResponse.success(buses));
    }

    /**
     * Get live passenger view for a specific bus
     */
    @GetMapping("/buses/{busId}/live")
    public ResponseEntity<ApiResponse<PassengerBusView>> getBusLiveView(@PathVariable Long busId) {
        PassengerBusView busView = passengerService.getBusLiveView(busId);
        return ResponseEntity.ok(ApiResponse.success(busView));
    }

    /**
     * Get real-time ETA and stop progression for an active trip
     */
    @GetMapping("/trips/{tripId}/eta")
    public ResponseEntity<ApiResponse<TripEtaResponse>> getTripEta(@PathVariable Long tripId) {
        TripEtaResponse eta = etaService.calculateTripEta(tripId);
        return ResponseEntity.ok(ApiResponse.success(eta));
    }

    /**
     * Get real-time ETA for a bus's current active trip
     */
    @GetMapping("/buses/{busId}/eta")
    public ResponseEntity<ApiResponse<TripEtaResponse>> getBusActiveTripEta(@PathVariable Long busId) {
        TripEtaResponse eta = etaService.calculateBusEta(busId);
        return ResponseEntity.ok(ApiResponse.success(eta));
    }
}
