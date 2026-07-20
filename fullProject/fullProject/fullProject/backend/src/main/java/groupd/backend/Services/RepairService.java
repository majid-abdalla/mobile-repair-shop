package groupd.backend.Services;

import groupd.backend.Entities.*;
import groupd.backend.Exceptions.ResourceNotFoundException;
import groupd.backend.Repositories.CustomerRepository;
import groupd.backend.Repositories.DeviceModelRepository;
import groupd.backend.Repositories.RepairRepository;
import groupd.backend.Repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RepairService {

    private final RepairRepository repairRepository;
    private final CustomerRepository customerRepository;
    private final DeviceModelRepository deviceModelRepository;
    private final UserRepository userRepository;

    public List<Repair> findAllRepairs() {
        return repairRepository.findAll();
    }

    public Repair findRepairById(Long id) {
        return repairRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Repair not found"));
    }

    public List<Repair> findRepairsByCustomer(Long customerId) {

        customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        return repairRepository.findByCustomerId(customerId);
    }

    public Repair createRepair(Repair repair) {

        Customer customer = customerRepository.findById(repair.getCustomer().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        DeviceModel deviceModel = deviceModelRepository.findById(repair.getDeviceModel().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Device Model not found"));

        User technician = userRepository.findById(repair.getTechnician().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Technician not found"));

        repair.setCustomer(customer);
        repair.setDeviceModel(deviceModel);
        repair.setTechnician(technician);

        return repairRepository.save(repair);
    }

    public Repair updateRepair(Long id, Repair updatedRepair) {

        Repair repair = repairRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Repair not found"));

        Customer customer = customerRepository.findById(updatedRepair.getCustomer().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        DeviceModel deviceModel = deviceModelRepository.findById(updatedRepair.getDeviceModel().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Device Model not found"));

        User technician = userRepository.findById(updatedRepair.getTechnician().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Technician not found"));

        repair.setIssueDescription(updatedRepair.getIssueDescription());
        repair.setRepairStatus(updatedRepair.getRepairStatus());
        repair.setReceivedDate(updatedRepair.getReceivedDate());
        repair.setExpectedDate(updatedRepair.getExpectedDate());
        repair.setCompletedDate(updatedRepair.getCompletedDate());
        repair.setEstimatedCost(updatedRepair.getEstimatedCost());

        repair.setCustomer(customer);
        repair.setDeviceModel(deviceModel);
        repair.setTechnician(technician);

        return repairRepository.save(repair);
    }

    public void deleteRepair(Long id) {

        Repair repair = repairRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Repair not found"));

        repairRepository.delete(repair);
    }
}