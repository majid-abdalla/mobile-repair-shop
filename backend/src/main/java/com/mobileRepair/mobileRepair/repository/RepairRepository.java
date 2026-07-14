package com.mobileRepair.mobileRepair.repository;

import com.mobileRepair.mobileRepair.entity.Repair;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RepairRepository extends JpaRepository<Repair, Long> {
    List<Repair> findByCustomerId(Long customerId);
    List<Repair> findByTechnicianId(Long technicianId);
    List<Repair> findByStatus(String status);
}