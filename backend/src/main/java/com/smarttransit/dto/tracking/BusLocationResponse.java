package com.smarttransit.dto.tracking;

import com.smarttransit.entity.BusLocation;
import java.time.LocalDateTime;

public class BusLocationResponse {

    private Long id;
    private Long tripId;
    private Long busId;
    private String busNumber;
    private Double latitude;
    private Double longitude;
    private Double speed;
    private Double heading;
    private Double accuracy;
    private LocalDateTime timestamp;
    private String driverName;

    public BusLocationResponse() {
    }

    public static BusLocationResponse fromEntity(BusLocation loc) {
        BusLocationResponse response = new BusLocationResponse();
        response.setId(loc.getId());
        response.setLatitude(loc.getLatitude());
        response.setLongitude(loc.getLongitude());
        response.setSpeed(loc.getSpeed());
        response.setHeading(loc.getHeading());
        response.setAccuracy(loc.getAccuracy());
        response.setTimestamp(loc.getTimestamp());

        if (loc.getTrip() != null) {
            response.setTripId(loc.getTrip().getId());
            if (loc.getTrip().getDriver() != null) {
                response.setDriverName(loc.getTrip().getDriver().getName());
            }
        }

        if (loc.getBus() != null) {
            response.setBusId(loc.getBus().getId());
            response.setBusNumber(loc.getBus().getBusNumber());
        }

        return response;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public Double getSpeed() {
        return speed;
    }

    public void setSpeed(Double speed) {
        this.speed = speed;
    }

    public Double getHeading() {
        return heading;
    }

    public void setHeading(Double heading) {
        this.heading = heading;
    }

    public Double getAccuracy() {
        return accuracy;
    }

    public void setAccuracy(Double accuracy) {
        this.accuracy = accuracy;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }

    public String getDriverName() {
        return driverName;
    }

    public void setDriverName(String driverName) {
        this.driverName = driverName;
    }
}
