package com.farmconnect.repository;

import com.farmconnect.entity.Provider;
import com.farmconnect.entity.SprayingService;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface SprayingServiceRepository extends JpaRepository<SprayingService, String> {

    // Public listings — explicit JPQL, only from APPROVED providers
    @Query("SELECT s FROM SprayingService s JOIN s.provider p WHERE s.isAvailable = true AND p.status = 'APPROVED'")
    List<SprayingService> findAllAvailable();

    @Query("SELECT s FROM SprayingService s JOIN s.provider p WHERE s.isAvailable = true AND p.status = 'APPROVED' AND LOWER(s.supportedCrops) LIKE LOWER(CONCAT('%', :crop, '%'))")
    List<SprayingService> findAvailableByCrop(@Param("crop") String crop);

    // Provider's own listings
    List<SprayingService> findByProviderAndIsAvailableTrue(Provider provider);
}
