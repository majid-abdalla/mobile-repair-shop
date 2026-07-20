package groupd.backend.Repositories;

import groupd.backend.Entities.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByRepairId(Long repairId);

    boolean existsByRepairId(Long repairId);
}