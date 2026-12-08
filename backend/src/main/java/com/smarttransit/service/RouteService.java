package com.smarttransit.service;

import com.smarttransit.dto.route.RouteRequest;
import com.smarttransit.dto.route.RouteResponse;

import java.util.List;

public interface RouteService {

    RouteResponse createRoute(RouteRequest request);

    List<RouteResponse> getAllRoutes();

    List<RouteResponse> getActiveRoutes();

    RouteResponse getRouteById(Long id);

    RouteResponse updateRoute(Long id, RouteRequest request);

    void deleteRoute(Long id);
}
