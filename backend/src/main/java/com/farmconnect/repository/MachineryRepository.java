package com.farmconnect.repository;

import com.farmconnect.entity.Machinery;
import com.farmconnect.entity.Provider;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface MachineryRepository extends JpaRepository<Machinery, String> {

    // Public listings — explicit JPQL to avoid boolean field naming issues
    @Query("SELECT m FROM Machinery m JOIN m.provider p WHERE m.isAvailable = true AND p.status = 'APPROVED'")
    List<Machinery> findAllAvailable();

    @Query("SELECT m FROM Machinery m JOIN m.provider p WHERE m.isAvailable = true AND p.status = 'APPROVED' AND m.type = :type")
    List<Machinery> findAvailableByType(@Param("type") Machinery.Type type);

    // Provider's own listings
    List<Machinery> findByProviderAndIsAvailableTrue(Provider provider);

    // Location-based search
    @Query("""
        SELECT m FROM Machinery m
        JOIN m.provider p
        WHERE m.isAvailable = true
        AND p.status = 'APPROVED'
        AND (6371 * acos(
            cos(radians(:lat)) * cos(radians(p.latitude)) *
            cos(radians(p.longitude) - radians(:lng)) +
            sin(radians(:lat)) * sin(radians(p.latitude))
        )) < :radiusKm
        """)
    List<Machinery> findNearby(
        @Param("lat") double lat,
        @Param("lng") double lng,
        @Param("radiusKm") double radiusKm
    );
}
