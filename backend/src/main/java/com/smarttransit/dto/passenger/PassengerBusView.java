package com.smarttransit.dto.passenger;

import com.smarttransit.enums.BusStatus;
import com.smarttransit.enums.TripStatus;
import java.time.LocalDateTime;

public class PassengerBusView {

    private Long busId;
    private String busNumber;
    private String model;
    private Integer capacity;
    private BusStatus status;

    private Long activeTripId;
    private TripStatus tripStatus;
    private Long routeId;
    private String routeNumber;
    private String routeSource;
    private String routeDestination;

    private Double currentLatitude;
    private Double currentLongitude;
    private Double currentSpeed;
    private Double currentHeading;
    private LocalDateTime lastGpsTimestamp;

    private String driverName;

    public PassengerBusView() {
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

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }

    public BusStatus getStatus() {
        return status;
    }

    public void setStatus(BusStatus status) {
        this.status = status;
    }

    public Long getActiveTripId() {
        return activeTripId;
    }

    public void setActiveTripId(Long activeTripId) {
        this.activeTripId = activeTripId;
    }

    public TripStatus getTripStatus() {
        return tripStatus;
    }

    public void setTripStatus(TripStatus tripStatus) {
        this.tripStatus = tripStatus;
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

    public Double getCurrentLatitude() {
        return currentLatitude;
    }

    public void setCurrentLatitude(Double currentLatitude) {
        this.currentLatitude = currentLatitude;
    }

    public Double getCurrentLongitude() {
        return currentLongitude;
    }

    public void setCurrentLongitude(Double currentLongitude) {
        this.currentLongitude = currentLongitude;
    }

    public Double getCurrentSpeed() {
        return currentSpeed;
    }

    public void setCurrentSpeed(Double currentSpeed) {
        this.currentSpeed = currentSpeed;
    }

    public Double getCurrentHeading() {
        return currentHeading;
    }

    public void setCurrentHeading(Double currentHeading) {
        this.currentHeading = currentHeading;
    }

    public LocalDateTime getLastGpsTimestamp() {
        return lastGpsTimestamp;
    }

    public void setLastGpsTimestamp(LocalDateTime lastGpsTimestamp) {
        this.lastGpsTimestamp = lastGpsTimestamp;
    }

    public String getDriverName() {
        return driverName;
    }

    public void setDriverName(String driverName) {
        this.driverName = driverName;
    }
}
