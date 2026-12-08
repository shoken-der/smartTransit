package com.smarttransit.service;

import com.smarttransit.dto.eta.TripEtaResponse;

public interface EtaService {

    TripEtaResponse calculateTripEta(Long tripId);

    TripEtaResponse calculateBusEta(Long busId);
}
