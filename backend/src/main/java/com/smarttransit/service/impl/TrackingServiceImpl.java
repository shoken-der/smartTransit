package com.smarttransit.service.impl;

import com.smarttransit.dto.tracking.BusLocationResponse;
import com.smarttransit.dto.tracking.LocationUpdateRequest;
import com.smarttransit.entity.BusLocation;
import com.smarttransit.entity.Trip;
import com.smarttransit.entity.User;
import com.smarttransit.enums.TripStatus;
import com.smarttransit.enums.UserRole;
import com.smarttransit.exception.BadRequestException;
import com.smarttransit.exception.ResourceNotFoundException;
import com.smarttransit.repository.BusLocationRepository;
import com.smarttransit.repository.TripRepository;
import com.smarttransit.repository.UserRepository;
import com.smarttransit.service.TrackingService;
import com.smarttransit.service.WebSocketBroadcaster;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TrackingServiceImpl implements TrackingService {

    private final BusLocationRepository busLocationRepository;
    private final TripRepository tripRepository;
    private final UserRepository userRepository;
    private final WebSocketBroadcaster webSocketBroadcaster;

    public TrackingServiceImpl(
            BusLocationRepository busLocationRepository,
            TripRepository tripRepository,
            UserRepository userRepository,
            WebSocketBroadcaster webSocketBroadcaster
    ) {
        this.busLocationRepository = busLocationRepository;
        this.tripRepository = tripRepository;
        this.userRepository = userRepository;
        this.webSocketBroadcaster = webSocketBroadcaster;
    }

    @Override
    @Transactional
    public BusLocationResponse recordLocation(LocationUpdateRequest request, String userEmail) {
        Trip trip = tripRepository.findById(request.getTripId())
                .orElseThrow(() -> new ResourceNotFoundException("Trip not found with ID: " + request.getTripId()));

        User caller = userRepository.findByEmail(userEmail.toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        // Authorization check: Only assigned driver or admin can send GPS updates for this trip
        if (caller.getRole() == UserRole.DRIVER && !trip.getDriver().getId().equals(caller.getId())) {
            throw new BadRequestException("You are not authorized to send GPS updates for this trip");
        }

        // Active Trip check: GPS updates are only accepted while a trip is actively in progress
        if (trip.getStatus() != TripStatus.ACTIVE) {
            throw new BadRequestException("Cannot record location: Trip #" + trip.getId() + " is " + trip.getStatus() + ". GPS sharing is only allowed while trip is ACTIVE.");
        }

        // Coordinate sanity checks
        if (request.getLatitude() < -90.0 || request.getLatitude() > 90.0) {
            throw new BadRequestException("Invalid latitude: " + request.getLatitude() + ". Must be between -90 and 90.");
        }
        if (request.getLongitude() < -180.0 || request.getLongitude() > 180.0) {
            throw new BadRequestException("Invalid longitude: " + request.getLongitude() + ". Must be between -180 and 180.");
        }

        LocalDateTime timestamp = request.getTimestamp() != null ? request.getTimestamp() : LocalDateTime.now();

        BusLocation location = new BusLocation(
                trip,
                trip.getBus(),
                request.getLatitude(),
                request.getLongitude(),
                request.getSpeed() != null ? request.getSpeed() : 0.0,
                request.getHeading() != null ? request.getHeading() : 0.0,
                request.getAccuracy(),
                timestamp
        );

        BusLocation saved = busLocationRepository.save(location);
        BusLocationResponse response = BusLocationResponse.fromEntity(saved);

        // Real-time WebSocket Broadcast to passengers and admin
        webSocketBroadcaster.broadcastLocation(response);

        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public BusLocationResponse getLatestBusLocation(Long busId) {
        return busLocationRepository.findTopByBusIdOrderByTimestampDesc(busId)
                .map(BusLocationResponse::fromEntity)
                .orElse(null);
    }

    @Override
    @Transactional(readOnly = true)
    public BusLocationResponse getLatestTripLocation(Long tripId) {
        return busLocationRepository.findTopByTripIdOrderByTimestampDesc(tripId)
                .map(BusLocationResponse::fromEntity)
                .orElse(null);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BusLocationResponse> getTripLocationHistory(Long tripId) {
        return busLocationRepository.findByTripIdOrderByTimestampAsc(tripId).stream()
                .map(BusLocationResponse::fromEntity)
                .collect(Collectors.toList());
    }
}
