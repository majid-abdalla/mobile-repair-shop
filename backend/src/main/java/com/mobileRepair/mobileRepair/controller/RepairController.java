package com.mobileRepair.mobileRepair.controller;

import com.mobileRepair.mobileRepair.entity.Customer;
import com.mobileRepair.mobileRepair.entity.DeviceModel;
import com.mobileRepair.mobileRepair.entity.Repair;
import com.mobileRepair.mobileRepair.repository.CustomerRepository;
import com.mobileRepair.mobileRepair.repository.DeviceModelRepository;
import com.mobileRepair.mobileRepair.repository.UserRepository;
import com.mobileRepair.mobileRepair.service.RepairService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/repair")
public class RepairController {

    private final RepairService repairService;
    private final CustomerRepository customerRepository;
    private final DeviceModelRepository deviceModelRepository;
    private final UserRepository userRepository;

    public RepairController(RepairService repairService,
                            CustomerRepository customerRepository,
                            DeviceModelRepository deviceModelRepository,
                            UserRepository userRepository) {
        this.repairService = repairService;
        this.customerRepository = customerRepository;
        this.deviceModelRepository = deviceModelRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<Repair>> getAllRepairs() {
        return ResponseEntity.ok(repairService.getAllRepairs());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Repair> getRepairById(@PathVariable Long id) {
        return ResponseEntity.ok(repairService.getRepairById(id));
    }

    @PostMapping
    public ResponseEntity<?> createRepair(@RequestBody Map<String, Object> request) {
        String issueDescription = (String) request.get("issueDescription");

        Long customerId = Long.valueOf(request.get("customerId").toString());
        Long modelId = Long.valueOf(request.get("modelId").toString());

        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        DeviceModel deviceModel = deviceModelRepository.findById(modelId)
                .orElseThrow(() -> new RuntimeException("Model not found"));

        Repair repair = new Repair();
        repair.setIssueDescription(issueDescription);
        repair.setCustomer(customer);
        repair.setDeviceModel(deviceModel);
        repair.setStatus("Pending");

        if (request.get("totalCost") != null) {
            repair.setTotalCost(new BigDecimal(
                    request.get("totalCost").toString()));
        }

        if (request.get("estimatedCost") != null) {
            repair.setTotalCost(new BigDecimal(
                    request.get("estimatedCost").toString()));
        }

        return ResponseEntity.ok(repairService.createRepair(repair));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Repair> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(
                repairService.updateStatus(id, body.get("status")));
    }
}