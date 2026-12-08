package com.smarttransit.dto.eta;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class TripEtaResponse {

    private Long tripId;
    private Long busId;
    private String busNumber;
    private Long routeId;
    private String routeNumber;
    private String routeSource;
    private String routeDestination;

    private Double currentLatitude;
    private Double currentLongitude;
    private Double currentSpeed;
    private Double currentHeading;
    private LocalDateTime lastGpsTimestamp;

    private boolean etaAvailable;
    private String message;

    private Long nextStopId;
    private String nextStopName;
    private Double nextStopDistanceKm;
    private Integer nextStopEtaMinutes;

    private List<StopEtaResponse> stops = new ArrayList<>();

    public TripEtaResponse() {
    }

    public Long getTripId() {
        return tripId;
    }

    public void setTripId(Long tripId) {
        this.tripId = tripId;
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

    public boolean isEtaAvailable() {
        return etaAvailable;
    }

    public void setEtaAvailable(boolean etaAvailable) {
        this.etaAvailable = etaAvailable;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public Long getNextStopId() {
        return nextStopId;
    }

    public void setNextStopId(Long nextStopId) {
        this.nextStopId = nextStopId;
    }

    public String getNextStopName() {
        return nextStopName;
    }

    public void setNextStopName(String nextStopName) {
        this.nextStopName = nextStopName;
    }

    public Double getNextStopDistanceKm() {
        return nextStopDistanceKm;
    }

    public void setNextStopDistanceKm(Double nextStopDistanceKm) {
        this.nextStopDistanceKm = nextStopDistanceKm;
    }

    public Integer getNextStopEtaMinutes() {
        return nextStopEtaMinutes;
    }

    public void setNextStopEtaMinutes(Integer nextStopEtaMinutes) {
        this.nextStopEtaMinutes = nextStopEtaMinutes;
    }

    public List<StopEtaResponse> getStops() {
        return stops;
    }

    public void setStops(List<StopEtaResponse> stops) {
        this.stops = stops;
    }
}
