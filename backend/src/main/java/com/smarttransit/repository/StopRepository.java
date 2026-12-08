package com.smarttransit.repository;

import com.smarttransit.entity.Stop;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StopRepository extends JpaRepository<Stop, Long> {

    List<Stop> findByRouteIdOrderBySequenceOrderAsc(Long routeId);

    void deleteByRouteId(Long routeId);
}
