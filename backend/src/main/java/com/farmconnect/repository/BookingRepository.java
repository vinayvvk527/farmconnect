package com.farmconnect.repository;

import com.farmconnect.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, String> {
    List<Booking> findByUserIdOrderByCreatedAtDesc(String userId);
    List<Booking> findByProviderIdOrderByCreatedAtDesc(String providerId);
    boolean existsByMachineryIdAndScheduledDate(String machineryId, java.time.LocalDate date);
}
