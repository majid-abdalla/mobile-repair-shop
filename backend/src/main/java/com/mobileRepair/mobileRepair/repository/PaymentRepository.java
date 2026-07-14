package com.mobileRepair.mobileRepair.repository;

import com.mobileRepair.mobileRepair.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.math.BigDecimal;
import java.util.List;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByRepairId(Long repairId);

    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM Payment p WHERE p.repair.id = :repairId")
    BigDecimal sumAmountByRepairId(Long repairId);
}