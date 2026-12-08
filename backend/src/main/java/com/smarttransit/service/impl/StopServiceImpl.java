package com.smarttransit.service.impl;

import com.smarttransit.dto.stop.StopRequest;
import com.smarttransit.dto.stop.StopResponse;
import com.smarttransit.entity.Route;
import com.smarttransit.entity.Stop;
import com.smarttransit.exception.BadRequestException;
import com.smarttransit.exception.ResourceNotFoundException;
import com.smarttransit.repository.RouteRepository;
import com.smarttransit.repository.StopRepository;
import com.smarttransit.service.StopService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class StopServiceImpl implements StopService {

    private final StopRepository stopRepository;
    private final RouteRepository routeRepository;

    public StopServiceImpl(StopRepository stopRepository, RouteRepository routeRepository) {
        this.stopRepository = stopRepository;
        this.routeRepository = routeRepository;
    }

    @Override
    @Transactional
    public StopResponse addStop(StopRequest request) {
        if (request.getRouteId() == null) {
            throw new BadRequestException("routeId is required when adding a stop");
        }

        Route route = routeRepository.findById(request.getRouteId())
                .orElseThrow(() -> new ResourceNotFoundException("Route not found with ID: " + request.getRouteId()));

        Stop stop = new Stop(
                request.getName().trim(),
                request.getLatitude(),
                request.getLongitude(),
                request.getSequenceOrder(),
                route
        );

        Stop saved = stopRepository.save(stop);
        return StopResponse.fromEntity(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<StopResponse> getAllStops() {
        return stopRepository.findAll().stream()
                .map(StopResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<StopResponse> getStopsByRoute(Long routeId) {
        return stopRepository.findByRouteIdOrderBySequenceOrderAsc(routeId).stream()
                .map(StopResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public StopResponse getStopById(Long id) {
        Stop stop = stopRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Stop not found with ID: " + id));
        return StopResponse.fromEntity(stop);
    }

    @Override
    @Transactional
    public StopResponse updateStop(Long id, StopRequest request) {
        Stop stop = stopRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Stop not found with ID: " + id));

        stop.setName(request.getName().trim());
        stop.setLatitude(request.getLatitude());
        stop.setLongitude(request.getLongitude());
        stop.setSequenceOrder(request.getSequenceOrder());

        if (request.getRouteId() != null && (stop.getRoute() == null || !stop.getRoute().getId().equals(request.getRouteId()))) {
            Route route = routeRepository.findById(request.getRouteId())
                    .orElseThrow(() -> new ResourceNotFoundException("Route not found with ID: " + request.getRouteId()));
            stop.setRoute(route);
        }

        Stop updated = stopRepository.save(stop);
        return StopResponse.fromEntity(updated);
    }

    @Override
    @Transactional
    public void deleteStop(Long id) {
        Stop stop = stopRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Stop not found with ID: " + id));
        if (stop.getRoute() != null) {
            stop.getRoute().removeStop(stop);
        }
        stopRepository.delete(stop);
    }
}
