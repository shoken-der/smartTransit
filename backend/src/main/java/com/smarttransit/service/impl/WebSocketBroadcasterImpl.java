package com.smarttransit.service.impl;

import com.smarttransit.dto.tracking.BusLocationResponse;
import com.smarttransit.dto.trip.TripResponse;
import com.smarttransit.service.WebSocketBroadcaster;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class WebSocketBroadcasterImpl implements WebSocketBroadcaster {

    private static final Logger log = LoggerFactory.getLogger(WebSocketBroadcasterImpl.class);

    private final SimpMessagingTemplate messagingTemplate;

    public WebSocketBroadcasterImpl(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @Override
    public void broadcastLocation(BusLocationResponse location) {
        if (location == null) return;

        // 1. Broadcast to specific bus channel (e.g. /topic/bus/1)
        if (location.getBusId() != null) {
            String busTopic = "/topic/bus/" + location.getBusId();
            messagingTemplate.convertAndSend(busTopic, location);
            log.debug("Broadcasted location to {}", busTopic);
        }

        // 2. Broadcast to specific trip channel (e.g. /topic/trip/1)
        if (location.getTripId() != null) {
            String tripTopic = "/topic/trip/" + location.getTripId();
            messagingTemplate.convertAndSend(tripTopic, location);
            log.debug("Broadcasted location to {}", tripTopic);
        }

        // 3. Broadcast to global live tracking channel for Admin & Passenger Map overview
        messagingTemplate.convertAndSend("/topic/buses/live", location);
    }

    @Override
    public void broadcastTripUpdate(TripResponse trip) {
        if (trip == null) return;

        // Broadcast to general trips topic
        messagingTemplate.convertAndSend("/topic/trips", trip);

        // Also broadcast to bus specific topic so passengers tracking this bus are notified of status changes
        if (trip.getBusId() != null) {
            messagingTemplate.convertAndSend("/topic/bus/" + trip.getBusId() + "/status", trip);
        }
    }
}
