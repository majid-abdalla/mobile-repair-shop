package com.mobileRepair.mobileRepair.service;

import com.mobileRepair.mobileRepair.entity.Payment;
import com.mobileRepair.mobileRepair.entity.Repair;
import com.mobileRepair.mobileRepair.repository.PaymentRepository;
import com.mobileRepair.mobileRepair.repository.RepairRepository;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final RepairRepository repairRepository;

    public PaymentService(PaymentRepository paymentRepository,
                          RepairRepository repairRepository) {
        this.paymentRepository = paymentRepository;
        this.repairRepository = repairRepository;
    }

    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    public Payment getPaymentById(Long id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Payment not found"));
    }

    public List<Payment> getPaymentsByRepair(Long repairId) {
        return paymentRepository.findByRepairId(repairId);
    }

    public BigDecimal getRepairBalance(Long repairId) {
        Repair repair = repairRepository.findById(repairId)
                .orElseThrow(() -> new RuntimeException("Repair not found"));
        BigDecimal totalPaid = paymentRepository.sumAmountByRepairId(repairId);
        return repair.getTotalCost().subtract(totalPaid);
    }

    public Payment createPayment(Payment payment) {
        return paymentRepository.save(payment);
    }
}