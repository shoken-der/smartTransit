package com.smarttransit.config;

import com.smarttransit.entity.Bus;
import com.smarttransit.entity.Route;
import com.smarttransit.entity.Stop;
import com.smarttransit.entity.User;
import com.smarttransit.enums.BusStatus;
import com.smarttransit.enums.UserRole;
import com.smarttransit.repository.BusRepository;
import com.smarttransit.repository.RouteRepository;
import com.smarttransit.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.ArrayList;
import java.util.List;

@Configuration
public class DataInitializer {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    @Bean
    public CommandLineRunner initDatabase(
            UserRepository userRepository,
            RouteRepository routeRepository,
            BusRepository busRepository,
            PasswordEncoder passwordEncoder) {
        return args -> {
            // 1. Seed default admin
            if (userRepository.findByEmail("admin@smarttransit.com").isEmpty()) {
                User admin = new User();
                admin.setName("System Administrator");
                admin.setEmail("admin@smarttransit.com");
                admin.setPassword(passwordEncoder.encode("Admin@123"));
                admin.setPhone("+91 98765 00001");
                admin.setRole(UserRole.ADMIN);
                userRepository.save(admin);
                log.info(">>> Seeded default admin user: admin@smarttransit.com / Admin@123");
            }

            // 2. Seed default driver
            User driver = userRepository.findByEmail("driver1@smarttransit.com").orElse(null);
            if (driver == null) {
                driver = new User();
                driver.setName("Harpreet Singh");
                driver.setEmail("driver1@smarttransit.com");
                driver.setPassword(passwordEncoder.encode("Driver@123"));
                driver.setPhone("+91 98765 43210");
                driver.setRole(UserRole.DRIVER);
                driver = userRepository.save(driver);
                log.info(">>> Seeded default driver user: driver1@smarttransit.com / Driver@123");
            }

            // 3. Seed default passenger
            if (userRepository.findByEmail("passenger@smarttransit.com").isEmpty()) {
                User passenger = new User();
                passenger.setName("Rahul Sharma");
                passenger.setEmail("passenger@smarttransit.com");
                passenger.setPassword(passwordEncoder.encode("Pass@123"));
                passenger.setPhone("+91 98765 12345");
                passenger.setRole(UserRole.PASSENGER);
                userRepository.save(passenger);
                log.info(">>> Seeded default passenger user: passenger@smarttransit.com / Pass@123");
            }

            // 4. Seed default route R-335E if not present
            Route route = routeRepository.findByRouteNumber("R-335E").orElse(null);
            if (route == null) {
                route = new Route("R-335E", "Majestic Central", "ITPB Whitefield", 18.5, 55);
                List<Stop> stops = new ArrayList<>();

                Stop s1 = new Stop("Majestic Central", 12.9770, 77.5720, 1, route);
                Stop s2 = new Stop("MG Road Station", 12.9750, 77.6090, 2, route);
                Stop s3 = new Stop("Indiranagar", 12.9780, 77.6400, 3, route);
                Stop s4 = new Stop("ITPB Whitefield", 12.9860, 77.7300, 4, route);

                stops.add(s1);
                stops.add(s2);
                stops.add(s3);
                stops.add(s4);
                route.setStops(stops);
                route = routeRepository.save(route);
                log.info(">>> Seeded default route: R-335E with 4 stops");
            }

            // 5. Seed default bus KA-01-F-2026 if not present
            if (busRepository.findByBusNumber("KA-01-F-2026").isEmpty()) {
                Bus bus = new Bus("KA-01-F-2026", 45, "Cyber Cityliner", "KA-01-F-2026");
                bus.setStatus(BusStatus.ASSIGNED);
                bus.setAssignedRoute(route);
                bus.setAssignedDriver(driver);
                busRepository.save(bus);
                log.info(">>> Seeded default bus: KA-01-F-2026 assigned to Suresh Kumar and R-335E");
            }
        };
    }
}
