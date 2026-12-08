package com.smarttransit.controller;

import com.smarttransit.dto.ApiResponse;
import com.smarttransit.dto.bus.BusRequest;
import com.smarttransit.dto.bus.BusResponse;
import com.smarttransit.enums.BusStatus;
import com.smarttransit.service.BusService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/buses")
public class BusController {

    private final BusService busService;

    public BusController(BusService busService) {
        this.busService = busService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<BusResponse>> createBus(@Valid @RequestBody BusRequest request) {
        BusResponse response = busService.createBus(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Bus created successfully", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<BusResponse>>> getAllBuses(
            @RequestParam(required = false) BusStatus status,
            @RequestParam(required = false) Long routeId
    ) {
        List<BusResponse> buses;
        if (status != null) {
            buses = busService.getBusesByStatus(status);
        } else if (routeId != null) {
            buses = busService.getBusesByRoute(routeId);
        } else {
            buses = busService.getAllBuses();
        }
        return ResponseEntity.ok(ApiResponse.success("Buses fetched successfully", buses));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<BusResponse>> getBusById(@PathVariable Long id) {
        BusResponse response = busService.getBusById(id);
        return ResponseEntity.ok(ApiResponse.success("Bus details fetched successfully", response));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<BusResponse>> updateBus(
            @PathVariable Long id,
            @Valid @RequestBody BusRequest request
    ) {
        BusResponse response = busService.updateBus(id, request);
        return ResponseEntity.ok(ApiResponse.success("Bus updated successfully", response));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteBus(@PathVariable Long id) {
        busService.deleteBus(id);
        return ResponseEntity.ok(ApiResponse.success("Bus deleted successfully"));
    }

    @PostMapping("/{id}/assign-driver/{driverId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<BusResponse>> assignDriver(
            @PathVariable Long id,
            @PathVariable Long driverId
    ) {
        BusResponse response = busService.assignDriver(id, driverId);
        return ResponseEntity.ok(ApiResponse.success("Driver assigned to bus successfully", response));
    }

    @PostMapping("/{id}/assign-route/{routeId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<BusResponse>> assignRoute(
            @PathVariable Long id,
            @PathVariable Long routeId
    ) {
        BusResponse response = busService.assignRoute(id, routeId);
        return ResponseEntity.ok(ApiResponse.success("Route assigned to bus successfully", response));
    }
}
