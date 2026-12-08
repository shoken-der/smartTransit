package com.smarttransit.repository;

import com.smarttransit.entity.BusLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BusLocationRepository extends JpaRepository<BusLocation, Long> {

    Optional<BusLocation> findTopByBusIdOrderByTimestampDesc(Long busId);

    Optional<BusLocation> findTopByTripIdOrderByTimestampDesc(Long tripId);

    List<BusLocation> findByTripIdOrderByTimestampAsc(Long tripId);

    List<BusLocation> findTop50ByTripIdOrderByTimestampDesc(Long tripId);
}
