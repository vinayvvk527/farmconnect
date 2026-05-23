package com.farmconnect.repository;

import com.farmconnect.entity.Provider;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ProviderRepository extends JpaRepository<Provider, String> {
    Optional<Provider> findByPhone(String phone);
    boolean existsByPhone(String phone);
    List<Provider> findByStatus(Provider.Status status);
}
