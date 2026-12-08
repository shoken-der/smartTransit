package com.smarttransit.dto.admin;

public class AdminStatsResponse {

    private long totalBuses;
    private long activeBuses;
    private long totalRoutes;
    private long totalStops;
    private long totalDrivers;
    private long totalPassengers;
    private long activeTrips;

    public AdminStatsResponse() {
    }

    public AdminStatsResponse(long totalBuses, long activeBuses, long totalRoutes, long totalStops, long totalDrivers, long totalPassengers, long activeTrips) {
        this.totalBuses = totalBuses;
        this.activeBuses = activeBuses;
        this.totalRoutes = totalRoutes;
        this.totalStops = totalStops;
        this.totalDrivers = totalDrivers;
        this.totalPassengers = totalPassengers;
        this.activeTrips = activeTrips;
    }

    public long getTotalBuses() {
        return totalBuses;
    }

    public void setTotalBuses(long totalBuses) {
        this.totalBuses = totalBuses;
    }

    public long getActiveBuses() {
        return activeBuses;
    }

    public void setActiveBuses(long activeBuses) {
        this.activeBuses = activeBuses;
    }

    public long getTotalRoutes() {
        return totalRoutes;
    }

    public void setTotalRoutes(long totalRoutes) {
        this.totalRoutes = totalRoutes;
    }

    public long getTotalStops() {
        return totalStops;
    }

    public void setTotalStops(long totalStops) {
        this.totalStops = totalStops;
    }

    public long getTotalDrivers() {
        return totalDrivers;
    }

    public void setTotalDrivers(long totalDrivers) {
        this.totalDrivers = totalDrivers;
    }

    public long getTotalPassengers() {
        return totalPassengers;
    }

    public void setTotalPassengers(long totalPassengers) {
        this.totalPassengers = totalPassengers;
    }

    public long getActiveTrips() {
        return activeTrips;
    }

    public void setActiveTrips(long activeTrips) {
        this.activeTrips = activeTrips;
    }
}
