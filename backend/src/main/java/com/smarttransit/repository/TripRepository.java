package com.smarttransit.repository;

import com.smarttransit.entity.Trip;
import com.smarttransit.enums.TripStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TripRepository extends JpaRepository<Trip, Long> {

    List<Trip> findByStatus(TripStatus status);

    Optional<Trip> findByDriverIdAndStatus(Long driverId, TripStatus status);

    Optional<Trip> findByBusIdAndStatus(Long busId, TripStatus status);

    List<Trip> findByDriverIdOrderByCreatedAtDesc(Long driverId);

    List<Trip> findByRouteId(Long routeId);

    long countByStatus(TripStatus status);
}
