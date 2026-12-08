package com.smarttransit.service;

import com.smarttransit.dto.admin.AdminStatsResponse;
import com.smarttransit.dto.driver.DriverCreateRequest;
import com.smarttransit.dto.user.UserResponse;

import java.util.List;

public interface AdminService {

    UserResponse createDriver(DriverCreateRequest request);

    List<UserResponse> getAllDrivers();

    UserResponse getDriverById(Long id);

    UserResponse updateDriver(Long id, DriverCreateRequest request);

    void deleteDriver(Long id);

    AdminStatsResponse getStats();
}
