package com.smarttransit.dto.route;

import com.smarttransit.dto.stop.StopResponse;
import com.smarttransit.entity.Route;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

public class RouteResponse {

    private Long id;
    private String routeNumber;
    private String source;
    private String destination;
    private Double totalDistanceKm;
    private Integer estimatedDurationMinutes;
    private boolean active;
    private List<StopResponse> stops = new ArrayList<>();
    private LocalDateTime createdAt;

    public RouteResponse() {
    }

    public static RouteResponse fromEntity(Route route) {
        RouteResponse response = new RouteResponse();
        response.setId(route.getId());
        response.setRouteNumber(route.getRouteNumber());
        response.setSource(route.getSource());
        response.setDestination(route.getDestination());
        response.setTotalDistanceKm(route.getTotalDistanceKm());
        response.setEstimatedDurationMinutes(route.getEstimatedDurationMinutes());
        response.setActive(route.isActive());
        response.setCreatedAt(route.getCreatedAt());

        if (route.getStops() != null) {
            response.setStops(
                    route.getStops().stream()
                            .map(StopResponse::fromEntity)
                            .collect(Collectors.toList())
            );
        }
        return response;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getRouteNumber() {
        return routeNumber;
    }

    public void setRouteNumber(String routeNumber) {
        this.routeNumber = routeNumber;
    }

    public String getSource() {
        return source;
    }

    public void setSource(String source) {
        this.source = source;
    }

    public String getDestination() {
        return destination;
    }

    public void setDestination(String destination) {
        this.destination = destination;
    }

    public Double getTotalDistanceKm() {
        return totalDistanceKm;
    }

    public void setTotalDistanceKm(Double totalDistanceKm) {
        this.totalDistanceKm = totalDistanceKm;
    }

    public Integer getEstimatedDurationMinutes() {
        return estimatedDurationMinutes;
    }

    public void setEstimatedDurationMinutes(Integer estimatedDurationMinutes) {
        this.estimatedDurationMinutes = estimatedDurationMinutes;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public List<StopResponse> getStops() {
        return stops;
    }

    public void setStops(List<StopResponse> stops) {
        this.stops = stops;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
