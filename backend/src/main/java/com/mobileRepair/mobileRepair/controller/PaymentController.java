package com.mobileRepair.mobileRepair.controller;

import com.mobileRepair.mobileRepair.entity.Payment;
import com.mobileRepair.mobileRepair.entity.Repair;
import com.mobileRepair.mobileRepair.repository.RepairRepository;
import com.mobileRepair.mobileRepair.service.PaymentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payment")
public class PaymentController {

    private final PaymentService paymentService;
    private final RepairRepository repairRepository;

    public PaymentController(PaymentService paymentService,
                             RepairRepository repairRepository) {
        this.paymentService = paymentService;
        this.repairRepository = repairRepository;
    }

    @GetMapping
    public ResponseEntity<List<Payment>> getAllPayments() {
        return ResponseEntity.ok(paymentService.getAllPayments());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Payment> getPaymentById(@PathVariable Long id) {
        return ResponseEntity.ok(paymentService.getPaymentById(id));
    }

    @GetMapping("/repair/{repairId}")
    public ResponseEntity<List<Payment>> getPaymentsByRepair(
            @PathVariable Long repairId) {
        return ResponseEntity.ok(
                paymentService.getPaymentsByRepair(repairId));
    }

    @GetMapping("/repair/{repairId}/balance")
    public ResponseEntity<Map<String, BigDecimal>> getRepairBalance(
            @PathVariable Long repairId) {
        BigDecimal balance = paymentService.getRepairBalance(repairId);
        return ResponseEntity.ok(Map.of("balance", balance));
    }

    @PostMapping
    public ResponseEntity<?> createPayment(
            @RequestBody Map<String, Object> request) {

        Long repairId = null;

        if (request.get("repair") != null) {
            Map<String, Object> repairObj =
                    (Map<String, Object>) request.get("repair");
            repairId = Long.valueOf(repairObj.get("id").toString());
        }

        else if (request.get("repairId") != null) {
            repairId = Long.valueOf(request.get("repairId").toString());
        } else {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Repair ID is required"));
        }

        Repair repair = repairRepository.findById(repairId)
                .orElseThrow(() -> new RuntimeException("Repair not found"));

        Payment payment = new Payment();
        payment.setRepair(repair);
        payment.setAmount(new BigDecimal(
                request.get("amount").toString()));
        payment.setPaymentMethod(
                (String) request.get("paymentMethod"));
        payment.setPaymentStatus("Completed");

        return ResponseEntity.ok(paymentService.createPayment(payment));
    }
}