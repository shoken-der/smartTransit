package com.smarttransit.repository;

import com.smarttransit.entity.Bus;
import com.smarttransit.enums.BusStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BusRepository extends JpaRepository<Bus, Long> {

    Optional<Bus> findByBusNumber(String busNumber);

    boolean existsByBusNumber(String busNumber);

    List<Bus> findByStatus(BusStatus status);

    List<Bus> findByAssignedRouteId(Long routeId);

    Optional<Bus> findByAssignedDriverId(Long driverId);
}
