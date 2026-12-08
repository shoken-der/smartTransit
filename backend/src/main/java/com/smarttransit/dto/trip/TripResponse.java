package com.smarttransit.dto.trip;

import com.smarttransit.dto.stop.StopResponse;
import com.smarttransit.entity.Trip;
import com.smarttransit.enums.TripStatus;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

public class TripResponse {

    private Long id;
    private Long busId;
    private String busNumber;
    private String busModel;
    private String licensePlate;
    private Long driverId;
    private String driverName;
    private String driverPhone;
    private Long routeId;
    private String routeNumber;
    private String routeSource;
    private String routeDestination;
    private Double totalDistanceKm;
    private Integer estimatedDurationMinutes;
    private TripStatus status;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private LocalDateTime createdAt;
    private List<StopResponse> stops = new ArrayList<>();

    public TripResponse() {
    }

    public static TripResponse fromEntity(Trip trip) {
        TripResponse response = new TripResponse();
        response.setId(trip.getId());
        response.setStatus(trip.getStatus());
        response.setStartTime(trip.getStartTime());
        response.setEndTime(trip.getEndTime());
        response.setCreatedAt(trip.getCreatedAt());

        if (trip.getBus() != null) {
            response.setBusId(trip.getBus().getId());
            response.setBusNumber(trip.getBus().getBusNumber());
            response.setBusModel(trip.getBus().getModel());
            response.setLicensePlate(trip.getBus().getLicensePlate());
        }

        if (trip.getDriver() != null) {
            response.setDriverId(trip.getDriver().getId());
            response.setDriverName(trip.getDriver().getName());
            response.setDriverPhone(trip.getDriver().getPhone());
        }

        if (trip.getRoute() != null) {
            response.setRouteId(trip.getRoute().getId());
            response.setRouteNumber(trip.getRoute().getRouteNumber());
            response.setRouteSource(trip.getRoute().getSource());
            response.setRouteDestination(trip.getRoute().getDestination());
            response.setTotalDistanceKm(trip.getRoute().getTotalDistanceKm());
            response.setEstimatedDurationMinutes(trip.getRoute().getEstimatedDurationMinutes());

            if (trip.getRoute().getStops() != null) {
                response.setStops(
                        trip.getRoute().getStops().stream()
                                .map(StopResponse::fromEntity)
                                .collect(Collectors.toList())
                );
            }
        }

        return response;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getBusId() {
        return busId;
    }

    public void setBusId(Long busId) {
        this.busId = busId;
    }

    public String getBusNumber() {
        return busNumber;
    }

    public void setBusNumber(String busNumber) {
        this.busNumber = busNumber;
    }

    public String getBusModel() {
        return busModel;
    }

    public void setBusModel(String busModel) {
        this.busModel = busModel;
    }

    public String getLicensePlate() {
        return licensePlate;
    }

    public void setLicensePlate(String licensePlate) {
        this.licensePlate = licensePlate;
    }

    public Long getDriverId() {
        return driverId;
    }

    public void setDriverId(Long driverId) {
        this.driverId = driverId;
    }

    public String getDriverName() {
        return driverName;
    }

    public void setDriverName(String driverName) {
        this.driverName = driverName;
    }

    public String getDriverPhone() {
        return driverPhone;
    }

    public void setDriverPhone(String driverPhone) {
        this.driverPhone = driverPhone;
    }

    public Long getRouteId() {
        return routeId;
    }

    public void setRouteId(Long routeId) {
        this.routeId = routeId;
    }

    public String getRouteNumber() {
        return routeNumber;
    }

    public void setRouteNumber(String routeNumber) {
        this.routeNumber = routeNumber;
    }

    public String getRouteSource() {
        return routeSource;
    }

    public void setRouteSource(String routeSource) {
        this.routeSource = routeSource;
    }

    public String getRouteDestination() {
        return routeDestination;
    }

    public void setRouteDestination(String routeDestination) {
        this.routeDestination = routeDestination;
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

    public TripStatus getStatus() {
        return status;
    }

    public void setStatus(TripStatus status) {
        this.status = status;
    }

    public LocalDateTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalDateTime startTime) {
        this.startTime = startTime;
    }

    public LocalDateTime getEndTime() {
        return endTime;
    }

    public void setEndTime(LocalDateTime endTime) {
        this.endTime = endTime;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public List<StopResponse> getStops() {
        return stops;
    }

    public void setStops(List<StopResponse> stops) {
        this.stops = stops;
    }
}
