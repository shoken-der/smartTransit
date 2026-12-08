package com.smarttransit.util;

public final class GeoUtils {

    private static final double EARTH_RADIUS_KM = 6371.0;

    private GeoUtils() {
    }

    /**
     * Calculates the great-circle distance between two GPS coordinates using the Haversine formula.
     *
     * @return distance in kilometers rounded to two decimal places
     */
    public static double haversineDistanceKm(double lat1, double lon1, double lat2, double lon2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);

        double originLatRad = Math.toRadians(lat1);
        double destLatRad = Math.toRadians(lat2);

        double a = Math.sin(dLat / 2.0) * Math.sin(dLat / 2.0) +
                Math.cos(originLatRad) * Math.cos(destLatRad) *
                        Math.sin(dLon / 2.0) * Math.sin(dLon / 2.0);

        double c = 2.0 * Math.atan2(Math.sqrt(a), Math.sqrt(1.0 - a));

        double distance = EARTH_RADIUS_KM * c;
        return Math.round(distance * 100.0) / 100.0;
    }

    /**
     * Estimates travel duration in minutes based on distance and speed.
     * Uses nominal default city speed of 25.0 km/h if current speed is <= 5.0 km/h (e.g. stopped at a light).
     */
    public static int estimateDurationMinutes(double distanceKm, Double currentSpeedKmH) {
        double effectiveSpeed = (currentSpeedKmH != null && currentSpeedKmH > 5.0) ? currentSpeedKmH : 25.0;
        // Cap maximum assumed city speed at 70 km/h for realistic public transit ETAs
        effectiveSpeed = Math.min(effectiveSpeed, 70.0);

        double hours = distanceKm / effectiveSpeed;
        int minutes = (int) Math.round(hours * 60.0);
        return Math.max(minutes, 1);
    }
}
