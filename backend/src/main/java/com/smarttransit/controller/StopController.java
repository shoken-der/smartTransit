package com.smarttransit.controller;

import com.smarttransit.dto.ApiResponse;
import com.smarttransit.dto.stop.StopRequest;
import com.smarttransit.dto.stop.StopResponse;
import com.smarttransit.service.StopService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stops")
public class StopController {

    private final StopService stopService;

    public StopController(StopService stopService) {
        this.stopService = stopService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<StopResponse>> addStop(@Valid @RequestBody StopRequest request) {
        StopResponse response = stopService.addStop(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Stop added successfully", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<StopResponse>>> getAllStops() {
        List<StopResponse> stops = stopService.getAllStops();
        return ResponseEntity.ok(ApiResponse.success("Stops fetched successfully", stops));
    }

    @GetMapping("/route/{routeId}")
    public ResponseEntity<ApiResponse<List<StopResponse>>> getStopsByRoute(@PathVariable Long routeId) {
        List<StopResponse> stops = stopService.getStopsByRoute(routeId);
        return ResponseEntity.ok(ApiResponse.success("Route stops fetched successfully", stops));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<StopResponse>> getStopById(@PathVariable Long id) {
        StopResponse response = stopService.getStopById(id);
        return ResponseEntity.ok(ApiResponse.success("Stop details fetched successfully", response));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<StopResponse>> updateStop(
            @PathVariable Long id,
            @Valid @RequestBody StopRequest request
    ) {
        StopResponse response = stopService.updateStop(id, request);
        return ResponseEntity.ok(ApiResponse.success("Stop updated successfully", response));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteStop(@PathVariable Long id) {
        stopService.deleteStop(id);
        return ResponseEntity.ok(ApiResponse.success("Stop deleted successfully"));
    }
}
