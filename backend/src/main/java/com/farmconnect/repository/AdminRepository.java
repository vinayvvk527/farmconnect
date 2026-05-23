package com.farmconnect.repository;

import com.farmconnect.entity.Admin;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AdminRepository extends JpaRepository<Admin, String> {
    Optional<Admin> findByPhone(String phone);
    boolean existsByPhone(String phone);
}
