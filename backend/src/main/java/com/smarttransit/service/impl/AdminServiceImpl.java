package com.smarttransit.service.impl;

import com.smarttransit.dto.admin.AdminStatsResponse;
import com.smarttransit.dto.driver.DriverCreateRequest;
import com.smarttransit.dto.user.UserResponse;
import com.smarttransit.entity.Bus;
import com.smarttransit.entity.User;
import com.smarttransit.enums.BusStatus;
import com.smarttransit.enums.UserRole;
import com.smarttransit.exception.BadRequestException;
import com.smarttransit.exception.ResourceNotFoundException;
import com.smarttransit.repository.BusRepository;
import com.smarttransit.repository.RouteRepository;
import com.smarttransit.repository.StopRepository;
import com.smarttransit.repository.TripRepository;
import com.smarttransit.repository.UserRepository;
import com.smarttransit.enums.TripStatus;
import com.smarttransit.service.AdminService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final BusRepository busRepository;
    private final RouteRepository routeRepository;
    private final StopRepository stopRepository;
    private final TripRepository tripRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminServiceImpl(
            UserRepository userRepository,
            BusRepository busRepository,
            RouteRepository routeRepository,
            StopRepository stopRepository,
            TripRepository tripRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.busRepository = busRepository;
        this.routeRepository = routeRepository;
        this.stopRepository = stopRepository;
        this.tripRepository = tripRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public UserResponse createDriver(DriverCreateRequest request) {
        String email = request.getEmail().toLowerCase().trim();
        if (userRepository.existsByEmail(email)) {
            throw new BadRequestException("An account with email " + request.getEmail() + " already exists");
        }

        User driver = new User();
        driver.setName(request.getName().trim());
        driver.setEmail(email);
        driver.setPassword(passwordEncoder.encode(request.getPassword()));
        driver.setPhone(request.getPhone());
        driver.setRole(UserRole.DRIVER);

        User saved = userRepository.save(driver);
        return UserResponse.fromEntity(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserResponse> getAllDrivers() {
        return userRepository.findByRole(UserRole.DRIVER).stream()
                .map(UserResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getDriverById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with ID: " + id));
        if (user.getRole() != UserRole.DRIVER) {
            throw new BadRequestException("User with ID " + id + " is not a driver");
        }
        return UserResponse.fromEntity(user);
    }

    @Override
    @Transactional
    public UserResponse updateDriver(Long id, DriverCreateRequest request) {
        User driver = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with ID: " + id));

        if (driver.getRole() != UserRole.DRIVER) {
            throw new BadRequestException("User with ID " + id + " is not a driver");
        }

        String email = request.getEmail().toLowerCase().trim();
        if (!driver.getEmail().equalsIgnoreCase(email) && userRepository.existsByEmail(email)) {
            throw new BadRequestException("An account with email " + request.getEmail() + " already exists");
        }

        driver.setName(request.getName().trim());
        driver.setEmail(email);
        driver.setPhone(request.getPhone());
        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            driver.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        User updated = userRepository.save(driver);
        return UserResponse.fromEntity(updated);
    }

    @Override
    @Transactional
    public void deleteDriver(Long id) {
        User driver = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with ID: " + id));

        if (driver.getRole() != UserRole.DRIVER) {
            throw new BadRequestException("User with ID " + id + " is not a driver");
        }

        // Unassign driver from any assigned bus
        Optional<Bus> assignedBus = busRepository.findByAssignedDriverId(id);
        assignedBus.ifPresent(bus -> {
            bus.setAssignedDriver(null);
            bus.setStatus(BusStatus.AVAILABLE);
            busRepository.save(bus);
        });

        userRepository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public AdminStatsResponse getStats() {
        long totalBuses = busRepository.count();
        long activeBuses = busRepository.findByStatus(BusStatus.IN_TRANSIT).size()
                + busRepository.findByStatus(BusStatus.ASSIGNED).size();
        long totalRoutes = routeRepository.count();
        long totalStops = stopRepository.count();
        long totalDrivers = userRepository.findByRole(UserRole.DRIVER).size();
        long totalPassengers = userRepository.findByRole(UserRole.PASSENGER).size();
        long activeTrips = tripRepository.countByStatus(TripStatus.ACTIVE);

        return new AdminStatsResponse(
                totalBuses,
                activeBuses,
                totalRoutes,
                totalStops,
                totalDrivers,
                totalPassengers,
                activeTrips
        );
    }
}
