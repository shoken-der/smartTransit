package com.smarttransit.dto.trip;

import jakarta.validation.constraints.NotNull;

public class TripRequest {

    @NotNull(message = "busId is required")
    private Long busId;

    private Long driverId;

    private Long routeId;

    public TripRequest() {
    }

    public TripRequest(Long busId, Long driverId, Long routeId) {
        this.busId = busId;
        this.driverId = driverId;
        this.routeId = routeId;
    }

    public Long getBusId() {
        return busId;
    }

    public void setBusId(Long busId) {
        this.busId = busId;
    }

    public Long getDriverId() {
        return driverId;
    }

    public void setDriverId(Long driverId) {
        this.driverId = driverId;
    }

    public Long getRouteId() {
        return routeId;
    }

    public void setRouteId(Long routeId) {
        this.routeId = routeId;
    }
}
