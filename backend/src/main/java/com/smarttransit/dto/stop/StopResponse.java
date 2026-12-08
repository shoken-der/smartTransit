package com.smarttransit.dto.stop;

import com.smarttransit.entity.Stop;

public class StopResponse {

    private Long id;
    private String name;
    private Double latitude;
    private Double longitude;
    private Integer sequenceOrder;
    private Long routeId;

    public StopResponse() {
    }

    public StopResponse(Long id, String name, Double latitude, Double longitude, Integer sequenceOrder, Long routeId) {
        this.id = id;
        this.name = name;
        this.latitude = latitude;
        this.longitude = longitude;
        this.sequenceOrder = sequenceOrder;
        this.routeId = routeId;
    }

    public static StopResponse fromEntity(Stop stop) {
        Long rId = (stop.getRoute() != null) ? stop.getRoute().getId() : null;
        return new StopResponse(
                stop.getId(),
                stop.getName(),
                stop.getLatitude(),
                stop.getLongitude(),
                stop.getSequenceOrder(),
                rId
        );
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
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

    public Integer getSequenceOrder() {
        return sequenceOrder;
    }

    public void setSequenceOrder(Integer sequenceOrder) {
        this.sequenceOrder = sequenceOrder;
    }

    public Long getRouteId() {
        return routeId;
    }

    public void setRouteId(Long routeId) {
        this.routeId = routeId;
    }
}
