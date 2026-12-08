package com.smarttransit.service.impl;

import com.smarttransit.dto.eta.StopEtaResponse;
import com.smarttransit.dto.eta.TripEtaResponse;
import com.smarttransit.entity.Bus;
import com.smarttransit.entity.BusLocation;
import com.smarttransit.entity.Route;
import com.smarttransit.entity.Stop;
import com.smarttransit.entity.Trip;
import com.smarttransit.enums.TripStatus;
import com.smarttransit.exception.ResourceNotFoundException;
import com.smarttransit.repository.BusLocationRepository;
import com.smarttransit.repository.TripRepository;
import com.smarttransit.service.EtaService;
import com.smarttransit.util.GeoUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

@Service
public class EtaServiceImpl implements EtaService {

    private final TripRepository tripRepository;
    private final BusLocationRepository busLocationRepository;

    public EtaServiceImpl(TripRepository tripRepository, BusLocationRepository busLocationRepository) {
        this.tripRepository = tripRepository;
        this.busLocationRepository = busLocationRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public TripEtaResponse calculateTripEta(Long tripId) {
        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new ResourceNotFoundException("Trip not found with ID: " + tripId));
        return buildEtaResponse(trip);
    }

    @Override
    @Transactional(readOnly = true)
    public TripEtaResponse calculateBusEta(Long busId) {
        Trip activeTrip = tripRepository.findByBusIdAndStatus(busId, TripStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("No active trip found for bus ID: " + busId));
        return buildEtaResponse(activeTrip);
    }

    private TripEtaResponse buildEtaResponse(Trip trip) {
        TripEtaResponse response = new TripEtaResponse();
        response.setTripId(trip.getId());

        Bus bus = trip.getBus();
        if (bus != null) {
            response.setBusId(bus.getId());
            response.setBusNumber(bus.getBusNumber());
        }

        Route route = trip.getRoute();
        if (route != null) {
            response.setRouteId(route.getId());
            response.setRouteNumber(route.getRouteNumber());
            response.setRouteSource(route.getSource());
            response.setRouteDestination(route.getDestination());
        }

        Optional<BusLocation> latestLocOpt = busLocationRepository.findTopByTripIdOrderByTimestampDesc(trip.getId());

        // Graceful handling of unavailable GPS data
        if (latestLocOpt.isEmpty()) {
            response.setEtaAvailable(false);
            response.setMessage("GPS data unavailable: Driver has not transmitted coordinates yet for this trip.");

            if (route != null && route.getStops() != null) {
                List<StopEtaResponse> stopsList = new ArrayList<>();
                for (Stop s : route.getStops()) {
                    stopsList.add(new StopEtaResponse(
                            s.getId(),
                            s.getName(),
                            s.getSequenceOrder(),
                            s.getLatitude(),
                            s.getLongitude(),
                            null,
                            null,
                            null,
                            "SCHEDULED"
                    ));
                }
                response.setStops(stopsList);
            }
            return response;
        }

        BusLocation loc = latestLocOpt.get();
        response.setCurrentLatitude(loc.getLatitude());
        response.setCurrentLongitude(loc.getLongitude());
        response.setCurrentSpeed(loc.getSpeed());
        response.setCurrentHeading(loc.getHeading());
        response.setLastGpsTimestamp(loc.getTimestamp());
        response.setEtaAvailable(true);
        response.setMessage("ETA calculated from real-time GPS coordinates");

        if (route == null || route.getStops() == null || route.getStops().isEmpty()) {
            return response;
        }

        List<Stop> stops = new ArrayList<>(route.getStops());
        stops.sort(Comparator.comparing(Stop::getSequenceOrder));

        // Find the closest stop to determine general position
        int closestStopIndex = 0;
        double minDistance = Double.MAX_VALUE;
        for (int i = 0; i < stops.size(); i++) {
            Stop s = stops.get(i);
            double dist = GeoUtils.haversineDistanceKm(loc.getLatitude(), loc.getLongitude(), s.getLatitude(), s.getLongitude());
            if (dist < minDistance) {
                minDistance = dist;
                closestStopIndex = i;
            }
        }

        // Determine next stop: if distance to closest stop is > 0.15 km (150m) and we haven't reached it, it is next;
        // if within 150m, it's approaching; if past, next is closestStopIndex + 1
        int nextStopIndex = closestStopIndex;
        if (minDistance < 0.15 && closestStopIndex + 1 < stops.size()) {
            nextStopIndex = closestStopIndex + 1;
        }

        List<StopEtaResponse> stopsEtaList = new ArrayList<>();
        double cumulativeDistance = 0.0;
        int cumulativeMinutes = 0;

        for (int i = 0; i < stops.size(); i++) {
            Stop s = stops.get(i);
            double distFromBus = GeoUtils.haversineDistanceKm(loc.getLatitude(), loc.getLongitude(), s.getLatitude(), s.getLongitude());

            if (i < nextStopIndex) {
                // Passed stop
                stopsEtaList.add(new StopEtaResponse(
                        s.getId(),
                        s.getName(),
                        s.getSequenceOrder(),
                        s.getLatitude(),
                        s.getLongitude(),
                        distFromBus,
                        0,
                        null,
                        "PASSED"
                ));
            } else if (i == nextStopIndex) {
                // Immediate next stop
                int etaMinutes = GeoUtils.estimateDurationMinutes(distFromBus, loc.getSpeed());
                LocalDateTime arrivalTime = LocalDateTime.now().plusMinutes(etaMinutes);
                String status = distFromBus <= 0.5 ? "APPROACHING" : "EN_ROUTE";

                stopsEtaList.add(new StopEtaResponse(
                        s.getId(),
                        s.getName(),
                        s.getSequenceOrder(),
                        s.getLatitude(),
                        s.getLongitude(),
                        distFromBus,
                        etaMinutes,
                        arrivalTime,
                        status
                ));

                response.setNextStopId(s.getId());
                response.setNextStopName(s.getName());
                response.setNextStopDistanceKm(distFromBus);
                response.setNextStopEtaMinutes(etaMinutes);

                cumulativeDistance = distFromBus;
                cumulativeMinutes = etaMinutes;
            } else {
                // Subsequent stops along the route
                Stop prev = stops.get(i - 1);
                double legDist = GeoUtils.haversineDistanceKm(prev.getLatitude(), prev.getLongitude(), s.getLatitude(), s.getLongitude());
                cumulativeDistance += legDist;
                // Add 1.5 minutes dwell time at intermediate stop
                int legMinutes = GeoUtils.estimateDurationMinutes(legDist, loc.getSpeed()) + 1;
                cumulativeMinutes += legMinutes;
                LocalDateTime arrivalTime = LocalDateTime.now().plusMinutes(cumulativeMinutes);

                stopsEtaList.add(new StopEtaResponse(
                        s.getId(),
                        s.getName(),
                        s.getSequenceOrder(),
                        s.getLatitude(),
                        s.getLongitude(),
                        Math.round(cumulativeDistance * 100.0) / 100.0,
                        cumulativeMinutes,
                        arrivalTime,
                        "EN_ROUTE"
                ));
            }
        }

        response.setStops(stopsEtaList);
        return response;
    }
}
