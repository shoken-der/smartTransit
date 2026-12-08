package com.smarttransit.service;

import com.smarttransit.dto.bus.BusResponse;
import com.smarttransit.dto.trip.TripRequest;
import com.smarttransit.dto.trip.TripResponse;

import java.util.List;

public interface TripService {

    TripResponse createTrip(TripRequest request);

    TripResponse startTrip(Long tripId, String userEmail);

    TripResponse endTrip(Long tripId, String userEmail);

    List<TripResponse> getActiveTrips();

    TripResponse getTripById(Long id);

    List<TripResponse> getAllTrips();

    List<TripResponse> getDriverTrips(String driverEmail);

    TripResponse getDriverActiveTrip(String driverEmail);

    BusResponse getDriverAssignedBus(String driverEmail);
}
