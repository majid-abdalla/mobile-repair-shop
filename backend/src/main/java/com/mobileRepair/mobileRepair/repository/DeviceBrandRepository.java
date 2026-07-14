package com.mobileRepair.mobileRepair.repository;

import com.mobileRepair.mobileRepair.entity.DeviceBrand;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DeviceBrandRepository extends JpaRepository<DeviceBrand, Long> {
    List<DeviceBrand> findByIsActive(Boolean isActive);
    boolean existsByBrandName(String brandName);
    Optional<DeviceBrand> findByBrandName(String brandName);
}