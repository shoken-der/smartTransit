package com.smarttransit.dto.route;

import com.smarttransit.dto.stop.StopRequest;
import jakarta.validation.constraints.NotBlank;
import java.util.ArrayList;
import java.util.List;

public class RouteRequest {

    @NotBlank(message = "Route number is required")
    private String routeNumber;

    @NotBlank(message = "Source location is required")
    private String source;

    @NotBlank(message = "Destination location is required")
    private String destination;

    private Double totalDistanceKm;

    private Integer estimatedDurationMinutes;

    private boolean active = true;

    private List<StopRequest> stops = new ArrayList<>();

    public RouteRequest() {
    }

    public RouteRequest(String routeNumber, String source, String destination, Double totalDistanceKm, Integer estimatedDurationMinutes) {
        this.routeNumber = routeNumber;
        this.source = source;
        this.destination = destination;
        this.totalDistanceKm = totalDistanceKm;
        this.estimatedDurationMinutes = estimatedDurationMinutes;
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

    public List<StopRequest> getStops() {
        return stops;
    }

    public void setStops(List<StopRequest> stops) {
        this.stops = stops;
    }
}
