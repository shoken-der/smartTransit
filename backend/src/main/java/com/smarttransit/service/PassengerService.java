package com.smarttransit.service;

import com.smarttransit.dto.passenger.PassengerBusView;
import com.smarttransit.dto.route.RouteResponse;

import java.util.List;

public interface PassengerService {

    List<RouteResponse> searchRoutes(String source, String destination, String query);

    List<PassengerBusView> getBusesForRoute(Long routeId);

    PassengerBusView getBusLiveView(Long busId);
}
