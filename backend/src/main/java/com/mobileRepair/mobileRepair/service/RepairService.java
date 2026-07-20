package com.mobileRepair.mobileRepair.service;

import com.mobileRepair.mobileRepair.entity.Repair;
import com.mobileRepair.mobileRepair.entity.User;
import com.mobileRepair.mobileRepair.repository.RepairRepository;
import com.mobileRepair.mobileRepair.repository.UserRepository;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;

@Service
public class RepairService {

    private final RepairRepository repairRepository;
    private final UserRepository userRepository;

    public RepairService(RepairRepository repairRepository,
                         UserRepository userRepository) {
        this.repairRepository = repairRepository;
        this.userRepository = userRepository;
    }

    public List<Repair> getAllRepairs() {
        return repairRepository.findAll();
    }

    public Repair getRepairById(Long id) {
        return repairRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Repair not found"));
    }

    public Repair createRepair(Repair repair) {
        return repairRepository.save(repair);
    }

    public Repair updateIssueDescription(Long id, String issueDescription) {
        Repair repair = getRepairById(id);
        repair.setIssueDescription(issueDescription);
        return repairRepository.save(repair);
    }

    public Repair assignTechnician(Long id, Long technicianId) {
        Repair repair = getRepairById(id);
        User technician = userRepository.findById(technicianId)
                .orElseThrow(() -> new RuntimeException("Technician not found"));
        repair.setTechnician(technician);
        return repairRepository.save(repair);
    }

    public Repair updateStatus(Long id, String status) {
        Repair repair = getRepairById(id);
        repair.setStatus(status);
        return repairRepository.save(repair);
    }

    public Repair updateCosts(Long id, BigDecimal totalCost) {
        Repair repair = getRepairById(id);
        repair.setTotalCost(totalCost);
        return repairRepository.save(repair);
    }
}