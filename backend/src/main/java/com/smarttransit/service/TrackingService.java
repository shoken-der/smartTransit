package com.smarttransit.service;

import com.smarttransit.dto.tracking.BusLocationResponse;
import com.smarttransit.dto.tracking.LocationUpdateRequest;

import java.util.List;

public interface TrackingService {

    BusLocationResponse recordLocation(LocationUpdateRequest request, String userEmail);

    BusLocationResponse getLatestBusLocation(Long busId);

    BusLocationResponse getLatestTripLocation(Long tripId);

    List<BusLocationResponse> getTripLocationHistory(Long tripId);
}
