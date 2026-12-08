package com.smarttransit.service.impl;

import com.smarttransit.dto.passenger.PassengerBusView;
import com.smarttransit.dto.route.RouteResponse;
import com.smarttransit.entity.Bus;
import com.smarttransit.entity.BusLocation;
import com.smarttransit.entity.Route;
import com.smarttransit.entity.Trip;
import com.smarttransit.enums.TripStatus;
import com.smarttransit.exception.ResourceNotFoundException;
import com.smarttransit.repository.BusLocationRepository;
import com.smarttransit.repository.BusRepository;
import com.smarttransit.repository.RouteRepository;
import com.smarttransit.repository.TripRepository;
import com.smarttransit.service.PassengerService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class PassengerServiceImpl implements PassengerService {

    private final RouteRepository routeRepository;
    private final BusRepository busRepository;
    private final TripRepository tripRepository;
    private final BusLocationRepository busLocationRepository;

    public PassengerServiceImpl(
            RouteRepository routeRepository,
            BusRepository busRepository,
            TripRepository tripRepository,
            BusLocationRepository busLocationRepository
    ) {
        this.routeRepository = routeRepository;
        this.busRepository = busRepository;
        this.tripRepository = tripRepository;
        this.busLocationRepository = busLocationRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<RouteResponse> searchRoutes(String source, String destination, String query) {
        List<Route> allRoutes = routeRepository.findByActiveTrue();

        return allRoutes.stream()
                .filter(r -> {
                    if (source != null && !source.isBlank() && !r.getSource().toLowerCase().contains(source.toLowerCase().trim())) {
                        return false;
                    }
                    if (destination != null && !destination.isBlank() && !r.getDestination().toLowerCase().contains(destination.toLowerCase().trim())) {
                        return false;
                    }
                    if (query != null && !query.isBlank()) {
                        String q = query.toLowerCase().trim();
                        boolean matchesRoute = r.getRouteNumber().toLowerCase().contains(q)
                                || r.getSource().toLowerCase().contains(q)
                                || r.getDestination().toLowerCase().contains(q);
                        boolean matchesStop = r.getStops() != null && r.getStops().stream()
                                .anyMatch(s -> s.getName().toLowerCase().contains(q));
                        return matchesRoute || matchesStop;
                    }
                    return true;
                })
                .map(RouteResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<PassengerBusView> getBusesForRoute(Long routeId) {
        List<Bus> buses = busRepository.findByAssignedRouteId(routeId);
        List<PassengerBusView> views = new ArrayList<>();

        for (Bus bus : buses) {
            views.add(mapToPassengerView(bus));
        }

        return views;
    }

    @Override
    @Transactional(readOnly = true)
    public PassengerBusView getBusLiveView(Long busId) {
        Bus bus = busRepository.findById(busId)
                .orElseThrow(() -> new ResourceNotFoundException("Bus not found with ID: " + busId));
        return mapToPassengerView(bus);
    }

    private PassengerBusView mapToPassengerView(Bus bus) {
        PassengerBusView view = new PassengerBusView();
        view.setBusId(bus.getId());
        view.setBusNumber(bus.getBusNumber());
        view.setModel(bus.getModel());
        view.setCapacity(bus.getCapacity());
        view.setStatus(bus.getStatus());

        if (bus.getAssignedDriver() != null) {
            view.setDriverName(bus.getAssignedDriver().getName());
        }

        if (bus.getAssignedRoute() != null) {
            Route r = bus.getAssignedRoute();
            view.setRouteId(r.getId());
            view.setRouteNumber(r.getRouteNumber());
            view.setRouteSource(r.getSource());
            view.setRouteDestination(r.getDestination());
        }

        // Active Trip info
        Optional<Trip> activeTripOpt = tripRepository.findByBusIdAndStatus(bus.getId(), TripStatus.ACTIVE);
        if (activeTripOpt.isPresent()) {
            Trip activeTrip = activeTripOpt.get();
            view.setActiveTripId(activeTrip.getId());
            view.setTripStatus(activeTrip.getStatus());

            // Latest GPS
            Optional<BusLocation> locOpt = busLocationRepository.findTopByTripIdOrderByTimestampDesc(activeTrip.getId());
            if (locOpt.isPresent()) {
                BusLocation loc = locOpt.get();
                view.setCurrentLatitude(loc.getLatitude());
                view.setCurrentLongitude(loc.getLongitude());
                view.setCurrentSpeed(loc.getSpeed());
                view.setCurrentHeading(loc.getHeading());
                view.setLastGpsTimestamp(loc.getTimestamp());
            }
        }

        return view;
    }
}
