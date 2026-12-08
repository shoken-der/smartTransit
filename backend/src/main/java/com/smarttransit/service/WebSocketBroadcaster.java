package com.smarttransit.service;

import com.smarttransit.dto.tracking.BusLocationResponse;
import com.smarttransit.dto.trip.TripResponse;

public interface WebSocketBroadcaster {

    void broadcastLocation(BusLocationResponse location);

    void broadcastTripUpdate(TripResponse trip);
}
