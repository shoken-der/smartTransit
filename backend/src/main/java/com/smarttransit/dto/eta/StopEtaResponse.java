package com.smarttransit.dto.eta;

import java.time.LocalDateTime;

public class StopEtaResponse {

    private Long stopId;
    private String stopName;
    private Integer sequenceOrder;
    private Double latitude;
    private Double longitude;
    private Double distanceKm;
    private Integer estimatedMinutes;
    private LocalDateTime estimatedArrivalTime;
    private String status; // PASSED, APPROACHING, EN_ROUTE, UNKNOWN

    public StopEtaResponse() {
    }

    public StopEtaResponse(Long stopId, String stopName, Integer sequenceOrder, Double latitude, Double longitude, Double distanceKm, Integer estimatedMinutes, LocalDateTime estimatedArrivalTime, String status) {
        this.stopId = stopId;
        this.stopName = stopName;
        this.sequenceOrder = sequenceOrder;
        this.latitude = latitude;
        this.longitude = longitude;
        this.distanceKm = distanceKm;
        this.estimatedMinutes = estimatedMinutes;
        this.estimatedArrivalTime = estimatedArrivalTime;
        this.status = status;
    }

    public Long getStopId() {
        return stopId;
    }

    public void setStopId(Long stopId) {
        this.stopId = stopId;
    }

    public String getStopName() {
        return stopName;
    }

    public void setStopName(String stopName) {
        this.stopName = stopName;
    }

    public Integer getSequenceOrder() {
        return sequenceOrder;
    }

    public void setSequenceOrder(Integer sequenceOrder) {
        this.sequenceOrder = sequenceOrder;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public Double getDistanceKm() {
        return distanceKm;
    }

    public void setDistanceKm(Double distanceKm) {
        this.distanceKm = distanceKm;
    }

    public Integer getEstimatedMinutes() {
        return estimatedMinutes;
    }

    public void setEstimatedMinutes(Integer estimatedMinutes) {
        this.estimatedMinutes = estimatedMinutes;
    }

    public LocalDateTime getEstimatedArrivalTime() {
        return estimatedArrivalTime;
    }

    public void setEstimatedArrivalTime(LocalDateTime estimatedArrivalTime) {
        this.estimatedArrivalTime = estimatedArrivalTime;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
