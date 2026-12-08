package com.smarttransit.service;

import com.smarttransit.dto.bus.BusRequest;
import com.smarttransit.dto.bus.BusResponse;
import com.smarttransit.enums.BusStatus;

import java.util.List;

public interface BusService {

    BusResponse createBus(BusRequest request);

    List<BusResponse> getAllBuses();

    List<BusResponse> getBusesByStatus(BusStatus status);

    List<BusResponse> getBusesByRoute(Long routeId);

    BusResponse getBusById(Long id);

    BusResponse updateBus(Long id, BusRequest request);

    void deleteBus(Long id);

    BusResponse assignRoute(Long busId, Long routeId);

    BusResponse assignDriver(Long busId, Long driverId);
}
