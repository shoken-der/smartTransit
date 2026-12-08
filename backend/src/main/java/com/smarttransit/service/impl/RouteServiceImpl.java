package com.smarttransit.service.impl;

import com.smarttransit.dto.route.RouteRequest;
import com.smarttransit.dto.route.RouteResponse;
import com.smarttransit.dto.stop.StopRequest;
import com.smarttransit.entity.Route;
import com.smarttransit.entity.Stop;
import com.smarttransit.exception.BadRequestException;
import com.smarttransit.exception.ResourceNotFoundException;
import com.smarttransit.repository.RouteRepository;
import com.smarttransit.service.RouteService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RouteServiceImpl implements RouteService {

    private final RouteRepository routeRepository;

    public RouteServiceImpl(RouteRepository routeRepository) {
        this.routeRepository = routeRepository;
    }

    @Override
    @Transactional
    public RouteResponse createRoute(RouteRequest request) {
        if (routeRepository.existsByRouteNumber(request.getRouteNumber().trim())) {
            throw new BadRequestException("Route with number " + request.getRouteNumber() + " already exists");
        }

        Route route = new Route();
        route.setRouteNumber(request.getRouteNumber().trim());
        route.setSource(request.getSource().trim());
        route.setDestination(request.getDestination().trim());
        route.setTotalDistanceKm(request.getTotalDistanceKm());
        route.setEstimatedDurationMinutes(request.getEstimatedDurationMinutes());
        route.setActive(request.isActive());

        if (request.getStops() != null && !request.getStops().isEmpty()) {
            for (StopRequest stopReq : request.getStops()) {
                Stop stop = new Stop(
                        stopReq.getName().trim(),
                        stopReq.getLatitude(),
                        stopReq.getLongitude(),
                        stopReq.getSequenceOrder(),
                        route
                );
                route.addStop(stop);
            }
        }

        Route saved = routeRepository.save(route);
        return RouteResponse.fromEntity(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<RouteResponse> getAllRoutes() {
        return routeRepository.findAll().stream()
                .map(RouteResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<RouteResponse> getActiveRoutes() {
        return routeRepository.findByActiveTrue().stream()
                .map(RouteResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public RouteResponse getRouteById(Long id) {
        Route route = routeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Route not found with ID: " + id));
        return RouteResponse.fromEntity(route);
    }

    @Override
    @Transactional
    public RouteResponse updateRoute(Long id, RouteRequest request) {
        Route route = routeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Route not found with ID: " + id));

        if (!route.getRouteNumber().equalsIgnoreCase(request.getRouteNumber().trim())
                && routeRepository.existsByRouteNumber(request.getRouteNumber().trim())) {
            throw new BadRequestException("Route with number " + request.getRouteNumber() + " already exists");
        }

        route.setRouteNumber(request.getRouteNumber().trim());
        route.setSource(request.getSource().trim());
        route.setDestination(request.getDestination().trim());
        route.setTotalDistanceKm(request.getTotalDistanceKm());
        route.setEstimatedDurationMinutes(request.getEstimatedDurationMinutes());
        route.setActive(request.isActive());

        Route updated = routeRepository.save(route);
        return RouteResponse.fromEntity(updated);
    }

    @Override
    @Transactional
    public void deleteRoute(Long id) {
        if (!routeRepository.existsById(id)) {
            throw new ResourceNotFoundException("Route not found with ID: " + id);
        }
        routeRepository.deleteById(id);
    }
}
