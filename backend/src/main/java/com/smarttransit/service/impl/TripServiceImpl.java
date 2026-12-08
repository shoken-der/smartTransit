package com.smarttransit.service.impl;

import com.smarttransit.dto.bus.BusResponse;
import com.smarttransit.dto.trip.TripRequest;
import com.smarttransit.dto.trip.TripResponse;
import com.smarttransit.entity.Bus;
import com.smarttransit.entity.Route;
import com.smarttransit.entity.Trip;
import com.smarttransit.entity.User;
import com.smarttransit.enums.BusStatus;
import com.smarttransit.enums.TripStatus;
import com.smarttransit.enums.UserRole;
import com.smarttransit.exception.BadRequestException;
import com.smarttransit.exception.ResourceNotFoundException;
import com.smarttransit.repository.BusRepository;
import com.smarttransit.repository.RouteRepository;
import com.smarttransit.repository.TripRepository;
import com.smarttransit.repository.UserRepository;
import com.smarttransit.service.TripService;
import com.smarttransit.service.WebSocketBroadcaster;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class TripServiceImpl implements TripService {

    private final TripRepository tripRepository;
    private final BusRepository busRepository;
    private final UserRepository userRepository;
    private final RouteRepository routeRepository;
    private final WebSocketBroadcaster webSocketBroadcaster;

    public TripServiceImpl(
            TripRepository tripRepository,
            BusRepository busRepository,
            UserRepository userRepository,
            RouteRepository routeRepository,
            WebSocketBroadcaster webSocketBroadcaster
    ) {
        this.tripRepository = tripRepository;
        this.busRepository = busRepository;
        this.userRepository = userRepository;
        this.routeRepository = routeRepository;
        this.webSocketBroadcaster = webSocketBroadcaster;
    }

    @Override
    @Transactional
    public TripResponse createTrip(TripRequest request) {
        Bus bus = busRepository.findById(request.getBusId())
                .orElseThrow(() -> new ResourceNotFoundException("Bus not found with ID: " + request.getBusId()));

        User driver;
        if (request.getDriverId() != null) {
            driver = userRepository.findById(request.getDriverId())
                    .orElseThrow(() -> new ResourceNotFoundException("Driver not found with ID: " + request.getDriverId()));
            if (driver.getRole() != UserRole.DRIVER) {
                throw new BadRequestException("User must have DRIVER role");
            }
        } else if (bus.getAssignedDriver() != null) {
            driver = bus.getAssignedDriver();
        } else {
            throw new BadRequestException("No driver specified and no driver assigned to bus " + bus.getBusNumber());
        }

        Route route;
        if (request.getRouteId() != null) {
            route = routeRepository.findById(request.getRouteId())
                    .orElseThrow(() -> new ResourceNotFoundException("Route not found with ID: " + request.getRouteId()));
        } else if (bus.getAssignedRoute() != null) {
            route = bus.getAssignedRoute();
        } else {
            throw new BadRequestException("No route specified and no route assigned to bus " + bus.getBusNumber());
        }

        // Check if there is already an active trip for this bus or driver
        if (tripRepository.findByBusIdAndStatus(bus.getId(), TripStatus.ACTIVE).isPresent()) {
            throw new BadRequestException("Bus " + bus.getBusNumber() + " already has an active trip in progress");
        }
        if (tripRepository.findByDriverIdAndStatus(driver.getId(), TripStatus.ACTIVE).isPresent()) {
            throw new BadRequestException("Driver " + driver.getName() + " already has an active trip in progress");
        }

        Trip trip = new Trip(bus, driver, route, TripStatus.PLANNED);
        Trip saved = tripRepository.save(trip);
        return TripResponse.fromEntity(saved);
    }

    @Override
    @Transactional
    public TripResponse startTrip(Long tripId, String userEmail) {
        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new ResourceNotFoundException("Trip not found with ID: " + tripId));

        User caller = userRepository.findByEmail(userEmail.toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        // If caller is a driver, verify they are the assigned driver for this trip
        if (caller.getRole() == UserRole.DRIVER && !trip.getDriver().getId().equals(caller.getId())) {
            throw new BadRequestException("You are not authorized to start another driver's trip");
        }

        if (trip.getStatus() == TripStatus.ACTIVE) {
            throw new BadRequestException("Trip is already active");
        }
        if (trip.getStatus() == TripStatus.COMPLETED) {
            throw new BadRequestException("Cannot restart a completed trip");
        }

        // Verify no other trip is currently active for this bus
        Optional<Trip> activeBusTrip = tripRepository.findByBusIdAndStatus(trip.getBus().getId(), TripStatus.ACTIVE);
        if (activeBusTrip.isPresent() && !activeBusTrip.get().getId().equals(trip.getId())) {
            throw new BadRequestException("Bus " + trip.getBus().getBusNumber() + " is currently in another active trip");
        }

        trip.setStatus(TripStatus.ACTIVE);
        trip.setStartTime(LocalDateTime.now());

        // Update bus status to IN_TRANSIT
        Bus bus = trip.getBus();
        bus.setStatus(BusStatus.IN_TRANSIT);
        busRepository.save(bus);

        Trip saved = tripRepository.save(trip);
        TripResponse response = TripResponse.fromEntity(saved);
        webSocketBroadcaster.broadcastTripUpdate(response);
        return response;
    }

    @Override
    @Transactional
    public TripResponse endTrip(Long tripId, String userEmail) {
        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new ResourceNotFoundException("Trip not found with ID: " + tripId));

        User caller = userRepository.findByEmail(userEmail.toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        if (caller.getRole() == UserRole.DRIVER && !trip.getDriver().getId().equals(caller.getId())) {
            throw new BadRequestException("You are not authorized to end another driver's trip");
        }

        if (trip.getStatus() != TripStatus.ACTIVE) {
            throw new BadRequestException("Cannot end a trip that is not active (current status: " + trip.getStatus() + ")");
        }

        trip.setStatus(TripStatus.COMPLETED);
        trip.setEndTime(LocalDateTime.now());

        // Update bus status back to ASSIGNED (or AVAILABLE if no driver assigned)
        Bus bus = trip.getBus();
        bus.setStatus(bus.getAssignedDriver() != null ? BusStatus.ASSIGNED : BusStatus.AVAILABLE);
        busRepository.save(bus);

        Trip saved = tripRepository.save(trip);
        TripResponse response = TripResponse.fromEntity(saved);
        webSocketBroadcaster.broadcastTripUpdate(response);
        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public List<TripResponse> getActiveTrips() {
        return tripRepository.findByStatus(TripStatus.ACTIVE).stream()
                .map(TripResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public TripResponse getTripById(Long id) {
        Trip trip = tripRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Trip not found with ID: " + id));
        return TripResponse.fromEntity(trip);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TripResponse> getAllTrips() {
        return tripRepository.findAll().stream()
                .map(TripResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<TripResponse> getDriverTrips(String driverEmail) {
        User driver = userRepository.findByEmail(driverEmail.toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with email: " + driverEmail));
        return tripRepository.findByDriverIdOrderByCreatedAtDesc(driver.getId()).stream()
                .map(TripResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public TripResponse getDriverActiveTrip(String driverEmail) {
        User driver = userRepository.findByEmail(driverEmail.toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with email: " + driverEmail));
        return tripRepository.findByDriverIdAndStatus(driver.getId(), TripStatus.ACTIVE)
                .map(TripResponse::fromEntity)
                .orElse(null);
    }

    @Override
    @Transactional(readOnly = true)
    public BusResponse getDriverAssignedBus(String driverEmail) {
        User driver = userRepository.findByEmail(driverEmail.toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found with email: " + driverEmail));
        return busRepository.findByAssignedDriverId(driver.getId())
                .map(BusResponse::fromEntity)
                .orElse(null);
    }
}
