package com.smarttransit.service;

import com.smarttransit.dto.stop.StopRequest;
import com.smarttransit.dto.stop.StopResponse;

import java.util.List;

public interface StopService {

    StopResponse addStop(StopRequest request);

    List<StopResponse> getAllStops();

    List<StopResponse> getStopsByRoute(Long routeId);

    StopResponse getStopById(Long id);

    StopResponse updateStop(Long id, StopRequest request);

    void deleteStop(Long id);
}
