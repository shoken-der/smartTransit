package com.smarttransit.controller;

import com.smarttransit.dto.ApiResponse;
import com.smarttransit.dto.admin.AdminStatsResponse;
import com.smarttransit.dto.driver.DriverCreateRequest;
import com.smarttransit.dto.user.UserResponse;
import com.smarttransit.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<AdminStatsResponse>> getStats() {
        AdminStatsResponse response = adminService.getStats();
        return ResponseEntity.ok(ApiResponse.success("Admin stats fetched successfully", response));
    }

    @PostMapping("/drivers")
    public ResponseEntity<ApiResponse<UserResponse>> createDriver(@Valid @RequestBody DriverCreateRequest request) {
        UserResponse response = adminService.createDriver(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Driver created successfully", response));
    }

    @GetMapping("/drivers")
    public ResponseEntity<ApiResponse<List<UserResponse>>> getAllDrivers() {
        List<UserResponse> drivers = adminService.getAllDrivers();
        return ResponseEntity.ok(ApiResponse.success("Drivers fetched successfully", drivers));
    }

    @GetMapping("/drivers/{id}")
    public ResponseEntity<ApiResponse<UserResponse>> getDriverById(@PathVariable Long id) {
        UserResponse response = adminService.getDriverById(id);
        return ResponseEntity.ok(ApiResponse.success("Driver details fetched successfully", response));
    }

    @PutMapping("/drivers/{id}")
    public ResponseEntity<ApiResponse<UserResponse>> updateDriver(
            @PathVariable Long id,
            @Valid @RequestBody DriverCreateRequest request
    ) {
        UserResponse response = adminService.updateDriver(id, request);
        return ResponseEntity.ok(ApiResponse.success("Driver updated successfully", response));
    }

    @DeleteMapping("/drivers/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteDriver(@PathVariable Long id) {
        adminService.deleteDriver(id);
        return ResponseEntity.ok(ApiResponse.success("Driver deleted successfully"));
    }
}
