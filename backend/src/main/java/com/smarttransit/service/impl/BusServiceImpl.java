package com.smarttransit.service.impl;

import com.smarttransit.dto.bus.BusRequest;
import com.smarttransit.dto.bus.BusResponse;
import com.smarttransit.entity.Bus;
import com.smarttransit.entity.Route;
import com.smarttransit.entity.User;
import com.smarttransit.enums.BusStatus;
import com.smarttransit.enums.UserRole;
import com.smarttransit.exception.BadRequestException;
import com.smarttransit.exception.ResourceNotFoundException;
import com.smarttransit.repository.BusRepository;
import com.smarttransit.repository.RouteRepository;
import com.smarttransit.repository.UserRepository;
import com.smarttransit.service.BusService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class BusServiceImpl implements BusService {

    private final BusRepository busRepository;
    private final RouteRepository routeRepository;
    private final UserRepository userRepository;

    public BusServiceImpl(
            BusRepository busRepository,
            RouteRepository routeRepository,
            UserRepository userRepository
    ) {
        this.busRepository = busRepository;
        this.routeRepository = routeRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional
    public BusResponse createBus(BusRequest request) {
        if (busRepository.existsByBusNumber(request.getBusNumber().trim())) {
            throw new BadRequestException("Bus with number " + request.getBusNumber() + " already exists");
        }

        Bus bus = new Bus();
        bus.setBusNumber(request.getBusNumber().trim());
        bus.setCapacity(request.getCapacity());
        bus.setModel(request.getModel());
        bus.setLicensePlate(request.getLicensePlate());
        bus.setStatus(request.getStatus() != null ? request.getStatus() : BusStatus.AVAILABLE);

        if (request.getRouteId() != null) {
            Route route = routeRepository.findById(request.getRouteId())
                    .orElseThrow(() -> new ResourceNotFoundException("Route not found with ID: " + request.getRouteId()));
            bus.setAssignedRoute(route);
        }

        if (request.getDriverId() != null) {
            User driver = userRepository.findById(request.getDriverId())
                    .orElseThrow(() -> new ResourceNotFoundException("Driver not found with ID: " + request.getDriverId()));
            if (driver.getRole() != UserRole.DRIVER) {
                throw new BadRequestException("Assigned user must have the DRIVER role");
            }
            bus.setAssignedDriver(driver);
            bus.setStatus(BusStatus.ASSIGNED);
        }

        Bus saved = busRepository.save(bus);
        return BusResponse.fromEntity(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BusResponse> getAllBuses() {
        return busRepository.findAll().stream()
                .map(BusResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<BusResponse> getBusesByStatus(BusStatus status) {
        return busRepository.findByStatus(status).stream()
                .map(BusResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<BusResponse> getBusesByRoute(Long routeId) {
        return busRepository.findByAssignedRouteId(routeId).stream()
                .map(BusResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public BusResponse getBusById(Long id) {
        Bus bus = busRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bus not found with ID: " + id));
        return BusResponse.fromEntity(bus);
    }

    @Override
    @Transactional
    public BusResponse updateBus(Long id, BusRequest request) {
        Bus bus = busRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bus not found with ID: " + id));

        if (!bus.getBusNumber().equalsIgnoreCase(request.getBusNumber().trim())
                && busRepository.existsByBusNumber(request.getBusNumber().trim())) {
            throw new BadRequestException("Bus with number " + request.getBusNumber() + " already exists");
        }

        bus.setBusNumber(request.getBusNumber().trim());
        bus.setCapacity(request.getCapacity());
        bus.setModel(request.getModel());
        bus.setLicensePlate(request.getLicensePlate());
        if (request.getStatus() != null) {
            bus.setStatus(request.getStatus());
        }

        if (request.getRouteId() != null) {
            Route route = routeRepository.findById(request.getRouteId())
                    .orElseThrow(() -> new ResourceNotFoundException("Route not found with ID: " + request.getRouteId()));
            bus.setAssignedRoute(route);
        } else {
            bus.setAssignedRoute(null);
        }

        if (request.getDriverId() != null) {
            User driver = userRepository.findById(request.getDriverId())
                    .orElseThrow(() -> new ResourceNotFoundException("Driver not found with ID: " + request.getDriverId()));
            if (driver.getRole() != UserRole.DRIVER) {
                throw new BadRequestException("User must have DRIVER role");
            }
            bus.setAssignedDriver(driver);
        } else {
            bus.setAssignedDriver(null);
        }

        Bus updated = busRepository.save(bus);
        return BusResponse.fromEntity(updated);
    }

    @Override
    @Transactional
    public void deleteBus(Long id) {
        if (!busRepository.existsById(id)) {
            throw new ResourceNotFoundException("Bus not found with ID: " + id);
        }
        busRepository.deleteById(id);
    }

    @Override
    @Transactional
    public BusResponse assignRoute(Long busId, Long routeId) {
        Bus bus = busRepository.findById(busId)
                .orElseThrow(() -> new ResourceNotFoundException("Bus not found with ID: " + busId));

        Route route = routeRepository.findById(routeId)
                .orElseThrow(() -> new ResourceNotFoundException("Route not found with ID: " + routeId));

        bus.setAssignedRoute(route);
        Bus saved = busRepository.save(bus);
        return BusResponse.fromEntity(saved);
    }

    @Override
    @Transactional
    public BusResponse assignDriver(Long busId, Long driverId) {
        Bus bus = busRepository.findById(busId)
                .orElseThrow(() -> new ResourceNotFoundException("Bus not found with ID: " + busId));

        User driver = userRepository.findById(driverId)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with ID: " + driverId));

        if (driver.getRole() != UserRole.DRIVER) {
            throw new BadRequestException("User must have DRIVER role to be assigned to a bus");
        }

        // Check if driver is already assigned to another bus
        Optional<Bus> existing = busRepository.findByAssignedDriverId(driverId);
        if (existing.isPresent() && !existing.get().getId().equals(busId)) {
            Bus prevBus = existing.get();
            prevBus.setAssignedDriver(null);
            prevBus.setStatus(BusStatus.AVAILABLE);
            busRepository.save(prevBus);
        }

        bus.setAssignedDriver(driver);
        bus.setStatus(BusStatus.ASSIGNED);
        Bus saved = busRepository.save(bus);
        return BusResponse.fromEntity(saved);
    }
}
