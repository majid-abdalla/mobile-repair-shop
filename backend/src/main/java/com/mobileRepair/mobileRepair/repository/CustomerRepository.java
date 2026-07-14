package com.mobileRepair.mobileRepair.repository;

import com.mobileRepair.mobileRepair.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    List<Customer> findByIsActive(Boolean isActive);
    boolean existsByPhone(String phone);
    boolean existsByEmail(String email);
}