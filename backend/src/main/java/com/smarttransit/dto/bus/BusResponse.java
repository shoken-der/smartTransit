package com.smarttransit.dto.bus;

import com.smarttransit.entity.Bus;
import com.smarttransit.enums.BusStatus;

import java.time.LocalDateTime;

public class BusResponse {

    private Long id;
    private String busNumber;
    private Integer capacity;
    private String model;
    private String licensePlate;
    private BusStatus status;
    private Long routeId;
    private String routeNumber;
    private String routeSource;
    private String routeDestination;
    private Long driverId;
    private String driverName;
    private String driverEmail;
    private String driverPhone;
    private LocalDateTime createdAt;

    public BusResponse() {
    }

    public static BusResponse fromEntity(Bus bus) {
        BusResponse response = new BusResponse();
        response.setId(bus.getId());
        response.setBusNumber(bus.getBusNumber());
        response.setCapacity(bus.getCapacity());
        response.setModel(bus.getModel());
        response.setLicensePlate(bus.getLicensePlate());
        response.setStatus(bus.getStatus());
        response.setCreatedAt(bus.getCreatedAt());

        if (bus.getAssignedRoute() != null) {
            response.setRouteId(bus.getAssignedRoute().getId());
            response.setRouteNumber(bus.getAssignedRoute().getRouteNumber());
            response.setRouteSource(bus.getAssignedRoute().getSource());
            response.setRouteDestination(bus.getAssignedRoute().getDestination());
        }

        if (bus.getAssignedDriver() != null) {
            response.setDriverId(bus.getAssignedDriver().getId());
            response.setDriverName(bus.getAssignedDriver().getName());
            response.setDriverEmail(bus.getAssignedDriver().getEmail());
            response.setDriverPhone(bus.getAssignedDriver().getPhone());
        }

        return response;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getBusNumber() {
        return busNumber;
    }

    public void setBusNumber(String busNumber) {
        this.busNumber = busNumber;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public String getLicensePlate() {
        return licensePlate;
    }

    public void setLicensePlate(String licensePlate) {
        this.licensePlate = licensePlate;
    }

    public BusStatus getStatus() {
        return status;
    }

    public void setStatus(BusStatus status) {
        this.status = status;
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

    public String getDriverEmail() {
        return driverEmail;
    }

    public void setDriverEmail(String driverEmail) {
        this.driverEmail = driverEmail;
    }

    public String getDriverPhone() {
        return driverPhone;
    }

    public void setDriverPhone(String driverPhone) {
        this.driverPhone = driverPhone;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
